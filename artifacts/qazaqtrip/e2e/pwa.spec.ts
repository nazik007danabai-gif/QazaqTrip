import { test, expect, type Page } from "@playwright/test";

test.skip(process.env.PWA_TEST !== "1", "PWA is intentionally enabled in production builds only.");

async function authenticateFixture(page: Page, network = { offline: false }) {
  // Browser-local fixtures only. Never create users, send messages, or mutate
  // the external Supabase project while checking layouts and cache isolation.
  const user = {
    id: "11111111-1111-4111-8111-111111111111", aud: "authenticated", role: "authenticated",
    email: "pwa-fixture@example.org", phone: "", created_at: "2026-01-01T00:00:00Z",
    app_metadata: { provider: "email", providers: ["email"] }, user_metadata: { name: "PWA Traveler" }, identities: [],
  };
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const session = {
    access_token: `${encode({ alg: "HS256", typ: "JWT" })}.${encode({ sub: user.id, aud: "authenticated", role: "authenticated", exp: Math.floor(Date.now() / 1000) + 3600 })}.${encode("pwa-fixture-signature")}`,
    refresh_token: "pwa-fixture-refresh", token_type: "bearer", expires_in: 3600, user,
  };
  const personal = { favorites: ["kolsai"], routes: [], draft: null, budgets: [], chat: [], version: 0 };
  await page.route("https://auth.qazaqtrip.test/**", async route => {
    if (network.offline) { await route.abort("internetdisconnected"); return; }
    const path = new URL(route.request().url()).pathname;
    let body: unknown = {};
    if (path.endsWith("/token")) body = session;
    else if (path.endsWith("/user")) body = user;
    else if (path.endsWith("/profiles")) body = { name: "PWA Traveler", home_region: "almaty" };
    else if (path.endsWith("/travel_data")) body = personal;
    else if (path.endsWith("/rpc/save_travel_data")) body = 1;
    await route.fulfill({ contentType: "application/json", headers: {
      "access-control-allow-origin": "*", "access-control-allow-headers": "*",
      "access-control-allow-methods": "*", "x-supabase-api-version": "2024-01-01",
    }, body: JSON.stringify(body) });
  });
  await page.goto("/login");
  await page.getByTestId("auth-email").fill(user.email);
  await page.getByTestId("auth-password").fill("pwa-fixture-password-123");
  await page.getByTestId("auth-submit").click();
  await expect(page.getByTestId("button-profile")).toBeVisible();
}

test("manifest, icons and iPhone installation help preserve app identity", async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/login");
  const manifestUrl = await page.locator('link[rel="manifest"]').getAttribute("href");
  expect(manifestUrl).toBeTruthy();
  const response = await request.get(manifestUrl!);
  expect(response.ok()).toBe(true);
  const manifest = await response.json();
  expect(manifest).toMatchObject({ name: "QazaqTrip", short_name: "QazaqTrip", display: "standalone", start_url: "/", scope: "/" });
  for (const size of ["192x192", "512x512"]) {
    const icon = manifest.icons.find((item: { sizes: string; purpose: string }) => item.sizes === size && item.purpose === "any");
    expect(icon).toBeTruthy();
    const image = await request.get(`/${icon.src}`);
    expect(image.headers()["content-type"]).toContain("image/png");
    const png = await image.body();
    expect(png.readUInt32BE(16)).toBe(Number(size.split("x")[0]));
  }
  await expect(page.locator('meta[name="apple-mobile-web-app-capable"]')).toHaveAttribute("content", "yes");
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute("href", "/icons/apple-touch-icon.png");
  const viewport = await page.locator('meta[name="viewport"]').getAttribute("content");
  expect(viewport).toContain("viewport-fit=cover");
  expect(viewport).not.toContain("maximum-scale");
  await page.getByTestId("pwa-install").click();
  await expect(page.getByRole("dialog")).toContainText("Safari");
  await page.getByRole("button", { name: "Закрыть", exact: true }).first().click();
  await page.getByTestId("button-lang-kk").click();
  await expect(page.getByTestId("pwa-install")).toContainText("Қолданбаны орнату");
  await page.getByTestId("button-lang-en").click();
  await expect(page.getByTestId("pwa-install")).toContainText("Install app");
});

test("static shell survives offline reload; private traffic and auth callbacks stay out of caches", async ({ page, context }) => {
  await page.goto("/login");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  // Exercise both a public image and real SDK auth requests before inspecting caches.
  await page.evaluate(async () => { await fetch("/photos/kolsai.jpg"); });
  const network = { offline: false };
  await authenticateFixture(page, network);
  await page.goto("/destinations");
  await expect(page.locator('[data-testid^="card-place-"]').first()).toBeVisible();
  const entries = await page.evaluate(async () => {
    const names = await caches.keys();
    return (await Promise.all(names.map(async name => (await (await caches.open(name)).keys()).map(req => req.url)))).flat();
  });
  expect(entries.length).toBeGreaterThan(3);
  expect(entries.every(url => new URL(url).origin === "http://127.0.0.1:4173")).toBe(true);
  expect(entries.some(url => /\/(?:auth|rest|api)\/|profiles|travel_data|callback|reset-password|access_token|refresh_token/.test(url))).toBe(false);
  const leaked = await page.evaluate(async () => {
    for (const name of await caches.keys()) {
      const cache = await caches.open(name);
      for (const req of await cache.keys()) {
        const response = await cache.match(req);
        if (response?.headers.get("content-type")?.includes("image/")) continue;
        const text = await response?.text();
        if (text?.includes("pwa-fixture@example.org") || text?.includes("pwa-fixture-refresh")) return true;
      }
    }
    return false;
  });
  expect(leaked).toBe(false);
  network.offline = true;
  await context.setOffline(true);
  await expect(page.getByTestId("pwa-network-status")).toContainText("Нет интернета");
  await page.goto("/");
  await expect(page.getByTestId("pwa-network-status")).toBeVisible();
  await expect(page.getByRole("button", { name: "Повторить", exact: true })).toBeVisible();
  await expect(page.getByTestId("button-profile")).toHaveCount(0);
  // Cached shell never impersonates an online account or a successful save.
  network.offline = false;
  await context.setOffline(false);
  await expect(page.getByTestId("pwa-network-status")).toContainText("Подключение восстановлено");
  await expect(page.getByTestId("button-profile")).toBeVisible();
});

test("all existing pages fit phone, tablet and laptop viewports", async ({ page }) => {
  test.setTimeout(120_000);
  await authenticateFixture(page);
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/destinations", "/destinations/kolsai", "/map", "/ai", "/routes", "/favorites", "/budget"]) {
      await page.goto(path);
      await expect(page.getByTestId("button-profile")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${path} at ${width}px`).toBe(true);
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByTestId("button-menu").click();
  await page.getByTestId("link-mnav-map").click();
  await expect(page).toHaveURL(/\/map$/);
});
