import { beforeEach, describe, expect, it } from "vitest";
import { clearPersonalMemory, favStore, langStore, profileStore, routesStore } from "../src/lib/store";
import { hydrate, mergeLegacy, phoneE164, readLegacy, snapshot, travelSchema, validEmail } from "../src/lib/travel-data";

const values = new Map<string, string>();
Object.defineProperty(globalThis, "localStorage", {
  value: { getItem: (k: string) => values.get(k) || null, setItem: (k: string, v: string) => values.set(k, v), removeItem: (k: string) => values.delete(k) },
  configurable: true,
});

beforeEach(() => { values.clear(); clearPersonalMemory(); });
describe("validation and private stores", () => {
  it("normalizes Kazakhstan and international numbers to E.164", () => {
    expect(phoneE164("+7", "(701) 123-45-67")).toBe("+77011234567");
    expect(phoneE164("+7", "87011234567")).toBe("+77011234567");
    expect(phoneE164("+7", "123")).toBeNull();
    expect(phoneE164("+44", "7700900123")).toBe("+447700900123");
    expect(phoneE164("+7", "abc1234567")).toBeNull();
  });
  it("validates email", () => {
    expect(validEmail(" person@example.org ")).toBe(true);
    expect(validEmail("not-an-email")).toBe(false);
  });
  it("keeps personal data out of persistent guest keys", () => {
    favStore.set(["kolsai"]);
    profileStore.set({ name: "A", homeRegion: "astana" });
    expect(values.size).toBe(0);
    clearPersonalMemory();
    expect(favStore.get()).toEqual([]);
    expect(profileStore.get().name).toBe("");
  });
  it("persists language independently", () => {
    langStore.set("kk");
    expect(values.get("qt.lang")).toBe('"kk"');
  });
  it("does not import or delete legacy guest data automatically", () => {
    values.set("qt.favorites", '["kolsai"]');
    expect(favStore.get()).toEqual([]);
    expect(readLegacy()?.favorites).toEqual(["kolsai"]);
    clearPersonalMemory();
    expect(values.get("qt.favorites")).toBe('["kolsai"]');
  });
  it("merges guest data without overwriting the cloud profile", () => {
    const cloud = snapshot();
    cloud.favorites = ["kolsai"];
    cloud.profile.name = "Cloud";
    const old = { ...snapshot(), favorites: ["kolsai", "charyn"], profile: { name: "Guest", homeRegion: "almaty" as const } };
    hydrate(mergeLegacy(cloud, old));
    expect(snapshot().favorites).toEqual(["kolsai", "charyn"]);
    expect(snapshot().profile.name).toBe("Cloud");
  });
  it("rejects malformed or unsafe data", () => {
    values.set("qt.routes", '{"unexpected":true}');
    expect(readLegacy()).toBeNull();
    expect(travelSchema.safeParse({ ...snapshot(), profile: { name: "A", homeRegion: "invalid" } }).success).toBe(false);
    expect(routesStore.get()).toEqual([]);
  });
});
