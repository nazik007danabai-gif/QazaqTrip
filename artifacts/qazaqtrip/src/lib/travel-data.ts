import { z } from "zod";
import { budgetStore, chatStore, draftStore, favStore, profileStore, routesStore } from "./store";

const region = z.enum(["almaty", "astana", "shymkent", "turkestan", "mangistau", "burabay"]);
const money = z.number().finite().nonnegative();
const id = z.string().min(1).max(200);
const route = z.object({
  name: z.string().max(500), region, days: z.number().int().positive(),
  budget: money, travelers: z.number().int().positive(),
  interests: z.array(z.enum(["nature", "history", "architecture", "active", "culture"])),
  plan: z.array(z.object({ stops: z.array(id) })),
});
export const travelSchema = z.object({
  favorites: z.array(id),
  routes: z.array(route.extend({ id, createdAt: money })),
  draft: route.extend({ editingId: id.optional() }).nullable(),
  budgets: z.array(z.object({
    id, name: z.string().max(500), createdAt: money, travelers: z.number().int().positive(),
    transport: money, lodging: money, food: money, tickets: money, extras: money,
  })),
  profile: z.object({ name: z.string().max(100), homeRegion: region }),
  chat: z.array(z.object({
    id, role: z.enum(["user", "assistant"]), text: z.string().max(20000),
    places: z.array(id).optional(),
    plan: z.object({
      input: route.omit({ name: true, plan: true }),
      days: z.array(z.object({ stops: z.array(id) })),
    }).optional(),
  })).max(40).default([]),
});
export type TravelData = z.infer<typeof travelSchema>;
export const personalStores = [favStore, routesStore, draftStore, budgetStore, profileStore, chatStore];
export const snapshot = (): TravelData => ({
  favorites: favStore.get(), routes: routesStore.get(), draft: draftStore.get(),
  budgets: budgetStore.get(), profile: profileStore.get(), chat: chatStore.get(),
});
export function hydrate(data: TravelData) {
  favStore.set(data.favorites);
  routesStore.set(data.routes);
  draftStore.set(data.draft);
  budgetStore.set(data.budgets);
  profileStore.set(data.profile);
  chatStore.set(data.chat);
}

export function readLegacy(): TravelData | null {
  try {
    if (!["qt.favorites", "qt.routes", "qt.draft", "qt.budgets", "qt.profile", "qt.chat"].some(k => localStorage.getItem(k))) return null;
    const get = (key: string, fallback: unknown) => JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
    return travelSchema.parse({
      favorites: get("qt.favorites", []), routes: get("qt.routes", []),
      draft: get("qt.draft", null), budgets: get("qt.budgets", []),
      profile: get("qt.profile", { name: "", homeRegion: "almaty" }),
      chat: get("qt.chat", []),
    });
  } catch { return null; }
}

export function mergeLegacy(current: TravelData, old: TravelData): TravelData {
  const unique = <T extends { id: string }>(a: T[], b: T[]) =>
    [...a, ...b.filter(x => !a.some(y => y.id === x.id))];
  return {
    ...current,
    favorites: [...new Set([...current.favorites, ...old.favorites])],
    routes: unique(current.routes, old.routes),
    budgets: unique(current.budgets, old.budgets),
    draft: current.draft || old.draft,
    chat: current.chat.length ? current.chat : old.chat,
  };
}

export const validEmail = (value: string) => z.email().safeParse(value.trim()).success;
export const phoneE164 = (country: string, number: string) => {
  if (!/^\+[1-9]\d{0,3}$/.test(country)) return null;
  let national = number.replace(/[\s()-]/g, "");
  if (national.startsWith("+")) {
    if (!national.startsWith(country)) return null;
    national = national.slice(country.length);
  } else if (country === "+7" && /^[78]\d{10}$/.test(national)) {
    // Accept a pasted +7/7 international number or domestic trunk prefix 8
    // without adding the selected country code twice.
    national = national.slice(1);
  }
  const normalized = `${country}${national}`;
  return /^\+[1-9]\d{7,14}$/.test(normalized) && (country !== "+7" || /^\+7\d{10}$/.test(normalized)) ? normalized : null;
};
