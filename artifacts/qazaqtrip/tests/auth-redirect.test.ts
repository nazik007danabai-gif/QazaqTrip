import { describe, expect, it } from "vitest";
import { authRedirectUrl, canonicalAuthEntry, PRODUCTION_AUTH_ORIGIN, type AuthUrlContext } from "../src/lib/auth-redirect";

const production: AuthUrlContext = {
  production: true,
  browserOrigin: PRODUCTION_AUTH_ORIGIN,
  basePath: "/",
};
const oldPreview = "https://old-preview.pike.replit.dev";

describe("canonical production auth redirects", () => {
  it("pins OAuth, linking, email confirmation and recovery callbacks to production", () => {
    for (const browserOrigin of [PRODUCTION_AUTH_ORIGIN, oldPreview, "https://another.example"]) {
      expect(authRedirectUrl("/callback", { ...production, browserOrigin }))
        .toBe("https://qazaq-trip.replit.app/callback");
      expect(authRedirectUrl("/reset-password", { ...production, browserOrigin }))
        .toBe("https://qazaq-trip.replit.app/reset-password");
    }
  });
  it("keeps Preview and local development authentication on their own origin", () => {
    expect(authRedirectUrl("/callback", { ...production, production: false, browserOrigin: oldPreview }))
      .toBe(`${oldPreview}/callback`);
    expect(canonicalAuthEntry({ ...production, production: false, browserOrigin: oldPreview }, "/login")).toBeNull();
  });
  it("does not redirect or interrupt callback processing on the published origin", () => {
    expect(canonicalAuthEntry(production, "/callback")).toBeNull();
    expect(canonicalAuthEntry(production, "/reset-password")).toBeNull();
  });
  it("starts a fresh canonical login before SDK initialization on another origin", () => {
    const context = { ...production, browserOrigin: oldPreview };
    expect(canonicalAuthEntry(context, "/login")).toBe(`${PRODUCTION_AUTH_ORIGIN}/login`);
    expect(canonicalAuthEntry(context, "/callback")).toBe(`${PRODUCTION_AUTH_ORIGIN}/login`);
    expect(canonicalAuthEntry(context, "/reset-password")).toBe(`${PRODUCTION_AUTH_ORIGIN}/login`);
    expect(canonicalAuthEntry(context, "/signup")).toBe(`${PRODUCTION_AUTH_ORIGIN}/signup`);
    expect(canonicalAuthEntry(context, "/forgot-password")).toBe(`${PRODUCTION_AUTH_ORIGIN}/forgot-password`);
  });
  it("honors an artifact base path and rejects arbitrary callback destinations", () => {
    expect(authRedirectUrl("/callback", { ...production, basePath: "/travel/" }))
      .toBe(`${PRODUCTION_AUTH_ORIGIN}/travel/callback`);
    expect(() => authRedirectUrl("//evil.example/callback", production)).toThrow();
    expect(() => authRedirectUrl("/callback?next=https://evil.example", production)).toThrow();
  });
});
