import { test, expect, type Page } from "@playwright/test";

const user = {
  id: "11111111-1111-4111-8111-111111111111", aud: "authenticated", role: "authenticated",
  email: "traveler@example.org", phone: "", email_confirmed_at: new Date().toISOString(),
  created_at: "2026-01-01T00:00:00Z", app_metadata: { provider: "email", providers: ["email"] },
  user_metadata: { name: "Traveler" }, identities: [],
};
function fakeSession() {
  const enc = (x: unknown) => Buffer.from(JSON.stringify(x)).toString("base64url");
  return {
    access_token: `${enc({ alg: "HS256", typ: "JWT" })}.${enc({ sub: user.id, aud: "authenticated", role: "authenticated", exp: Math.floor(Date.now() / 1000) + 3600 })}.${enc("test-signature")}`,
    refresh_token: "local-test-session", token_type: "bearer", expires_in: 3600, user,
  };
}
async function mockSupabase(page: Page) {
  let state = { favorites: [] as string[], routes: [], draft: null, budgets: [], version: 0 };
  let profile = { name: "Traveler", home_region: "almaty" };
  let failSave = false;
  let conflict = false;
  let failLoad = false;
  const calls: { path: string; body: any }[] = [];
  await page.route("https://auth.qazaqtrip.test/**", async route => {
    const request = route.request();
    const url = new URL(request.url());
    const body = request.postDataJSON();
    if (request.method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" } });
      return;
    }
    calls.push({ path: url.pathname + url.search, body });
    let result: unknown = {};
    let status = 200;
    if (url.pathname.endsWith("/token")) {
      if (body?.password === "incorrect-password") { status = 400; result = { code: "invalid_credentials", msg: "Invalid login credentials" }; }
      else result = fakeSession();
    } else if (url.pathname.endsWith("/user")) result = user;
    else if (url.pathname.endsWith("/signup")) result = { user, session: null };
    else if (url.pathname.endsWith("/verify")) {
      if (body.token === "000000") { status = 403; result = { code: "otp_expired", msg: "Expired" }; }
      else result = fakeSession();
    } else if (url.pathname.endsWith("/user/identities/authorize")) result = { url: "https://auth.qazaqtrip.test/linked-provider" };
    else if (url.pathname.endsWith("/profiles")) {
      if (failLoad) { status = 400; result = { message: "Table not configured" }; }
      else result = profile;
    }
    else if (url.pathname.endsWith("/travel_data")) result = state;
    else if (url.pathname.endsWith("/rpc/save_travel_data")) {
      if (failSave) { status = 503; result = { message: "Unavailable" }; }
      else if (conflict || body.expected_version !== state.version) { status = 400; result = { message: "VERSION_CONFLICT" }; }
      else {
        state = { ...body.payload, version: state.version + 1 };
        profile = { name: body.payload.profile.name, home_region: body.payload.profile.homeRegion };
        result = state.version;
      }
    }
    await route.fulfill({ status, contentType: "application/json", headers: {
      "access-control-allow-origin": "*", "x-supabase-api-version": "2024-01-01",
      "access-control-expose-headers": "x-supabase-api-version",
    }, body: JSON.stringify(result) });
  });
  return { calls, state: () => state, failSave: (v: boolean) => { failSave = v; }, conflict: () => { conflict = true; }, failLoad: (v: boolean) => { failLoad = v; } };
}
async function login(page: Page) {
  await page.goto("/login");
  await page.getByTestId("auth-email").fill(user.email);
  await page.getByTestId("auth-password").fill("separate-password-123");
  await page.getByTestId("auth-submit").click();
  await expect(page.getByTestId("button-profile")).toBeVisible();
}

test("protects direct links and translates responsive auth pages", async ({ page }) => {
  await mockSupabase(page);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/favorites");
  await expect(page).toHaveURL(/\/login$/);
  await page.getByTestId("button-lang-kk").click();
  await expect(page.getByRole("heading", { name: "Кіру", exact: true })).toBeVisible();
  await page.getByTestId("button-lang-en").click();
  await expect(page.getByRole("heading", { name: "Log in", exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole("link", { name: "Create account", exact: true }).click();
  await expect(page.getByTestId("auth-confirm")).toBeVisible();
});

test("validates signup confirmation, sends email signup, toggles password", async ({ page }) => {
  const mock = await mockSupabase(page);
  await page.goto("/signup");
  await page.getByTestId("auth-name").fill("Traveler");
  await page.getByTestId("auth-email").fill(user.email);
  await page.getByTestId("auth-password").fill("separate-password-123");
  await page.getByTestId("auth-confirm").fill("different-password");
  await page.getByTestId("auth-submit").click();
  await expect(page.getByRole("alert")).toBeVisible();
  expect(mock.calls.some(x => x.path.includes("/signup"))).toBe(false);
  await page.getByRole("button", { name: "Показать пароль", exact: true }).click();
  await expect(page.getByTestId("auth-password")).toHaveAttribute("type", "text");
  await page.getByTestId("auth-confirm").fill("separate-password-123");
  await page.getByTestId("auth-submit").click();
  await expect(page.getByRole("status")).toContainText("Проверьте почту");
  expect(mock.calls.some(x => x.path.includes("/signup"))).toBe(true);
});

test("rejects bad login, persists account data across reload and clears on logout", async ({ page }) => {
  const mock = await mockSupabase(page);
  await page.goto("/login");
  await page.getByTestId("auth-email").fill(user.email);
  await page.getByTestId("auth-password").fill("incorrect-password");
  await page.getByTestId("auth-submit").click();
  await expect(page.getByRole("alert")).toContainText("Неверные");
  await page.getByTestId("auth-password").fill("separate-password-123");
  await page.getByTestId("auth-submit").click();
  await expect(page.getByTestId("button-profile")).toBeVisible();
  await page.goto("/destinations");
  await page.locator('[data-testid^="button-fav-"]').first().click();
  await expect.poll(() => mock.state().favorites.length).toBe(1);
  await expect(page.getByText("Сохраняем в облако", { exact: false })).toBeHidden();
  await page.reload();
  await page.getByTestId("link-nav-favorites").click();
  await expect(page.locator('[data-testid^="card-place-"]')).toHaveCount(1);
  await page.getByTestId("button-profile").click();
  await page.getByTestId("button-logout").click();
  await expect(page).toHaveURL(/\/login$/);
  await page.goto("/routes");
  await expect(page).toHaveURL(/\/login$/);
});

test("phone OTP is real SDK flow with +7, cooldown, invalid code and verification", async ({ page }) => {
  const mock = await mockSupabase(page);
  await page.goto("/signup");
  await page.getByRole("button", { name: "По телефону", exact: true }).click();
  await page.getByTestId("auth-name").fill("Traveler");
  await page.getByTestId("auth-phone").fill("7011234567");
  await page.getByTestId("auth-submit").click();
  await expect(page.getByTestId("auth-otp")).toBeVisible();
  const otpCall = mock.calls.find(x => x.path.includes("/otp"));
  expect(otpCall?.body.phone).toBe("+77011234567");
  expect(otpCall?.body.create_user).toBe(true);
  await expect(page.getByRole("button", { name: /Отправить код ещё раз/ })).toBeDisabled();
  await page.getByTestId("auth-otp").fill("000000");
  await page.getByTestId("auth-submit").click();
  await expect(page.getByRole("alert")).toContainText("Код неверен");
  await page.getByTestId("auth-otp").fill("123456");
  await page.getByTestId("auth-submit").click();
  await expect(page.getByTestId("button-profile")).toBeVisible();
});

test("password recovery email and PKCE callback allow changing password", async ({ page }) => {
  const mock = await mockSupabase(page);
  await page.goto("/forgot-password");
  await page.getByTestId("auth-email").fill(user.email);
  await page.getByTestId("auth-submit").click();
  await expect(page.getByRole("status")).toContainText("Если аккаунт существует");
  expect(mock.calls.some(x => x.path.includes("/recover"))).toBe(true);
  await page.goto("/reset-password?code=local-recovery-code");
  await expect(page.getByTestId("auth-password")).toBeVisible();
  await page.getByTestId("auth-password").fill("brand-new-password-123");
  await page.getByTestId("auth-confirm").fill("brand-new-password-123");
  await page.getByTestId("auth-submit").click();
  await expect(page.getByRole("status")).toContainText("Пароль изменён");
  expect(mock.calls.some(x => x.path.endsWith("/user") && x.body?.password)).toBe(true);
});

test("shows failed saves and retries without losing edits", async ({ page }) => {
  const mock = await mockSupabase(page);
  await login(page);
  mock.failSave(true);
  await page.goto("/destinations");
  await page.locator('[data-testid^="button-fav-"]').first().click();
  await expect(page.getByRole("alert")).toContainText("Не удалось сохранить");
  mock.failSave(false);
  await page.getByRole("button", { name: "Повторить", exact: true }).click();
  await expect.poll(() => mock.state().favorites.length).toBe(1);
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("does not silently overwrite concurrent edits", async ({ page }) => {
  const mock = await mockSupabase(page);
  await login(page);
  await page.goto("/destinations");
  mock.conflict();
  await page.locator('[data-testid^="button-fav-"]').first().click();
  await expect(page.getByRole("alert")).toContainText("другом устройстве");
  expect(mock.state().favorites).toEqual([]);
  page.on("dialog", dialog => dialog.accept());
});

test("Google sign-in uses OAuth PKCE", async ({ page }) => {
  await mockSupabase(page);
  await page.route("https://auth.qazaqtrip.test/auth/v1/authorize**", route => route.fulfill({ contentType: "text/html", body: "Local OAuth redirect fixture" }));
  await page.goto("/login");
  await page.getByTestId("auth-google").click();
  await expect(page).toHaveURL(/\/authorize\?/);
  const url = new URL(page.url());
  expect(url.searchParams.get("provider")).toBe("google");
  expect(url.searchParams.get("code_challenge_method")).toBe("s256");
  expect(url.searchParams.get("redirect_to")).toBe("http://127.0.0.1:4173/callback");
});

test("production moves a wrong-origin auth page before creating a PKCE session", async ({ page }) => {
  test.skip(process.env.PWA_TEST !== "1", "Canonical-origin guard applies to production builds only.");
  const mock = await mockSupabase(page);
  await page.route("https://old-preview.pike.replit.dev/**", async route => {
    const source = new URL(route.request().url());
    const response = await page.request.get(`http://127.0.0.1:4173${source.pathname}${source.search}`);
    await route.fulfill({ response });
  });
  await page.goto("https://old-preview.pike.replit.dev/callback?code=old-flow-must-not-be-forwarded");
  await expect(page).toHaveURL("http://127.0.0.1:4173/login");
  await expect(page.getByTestId("auth-google")).toBeVisible();
  expect(mock.calls.some(call => call.path.includes("grant_type=pkce"))).toBe(false);
});

test("manual Google linking uses the authenticated identity endpoint", async ({ page }) => {
  const mock = await mockSupabase(page);
  await page.route("https://auth.qazaqtrip.test/linked-provider", route => route.fulfill({ contentType: "text/html", body: "Local identity provider fixture" }));
  await login(page);
  await page.getByTestId("button-profile").click();
  await page.getByRole("button", { name: "Привязать Google к этому аккаунту", exact: true }).click();
  await expect(page).toHaveURL(/linked-provider$/);
  const call = mock.calls.find(x => x.path.includes("/user/identities/authorize"));
  expect(call).toBeTruthy();
  expect(new URL(`https://auth.qazaqtrip.test${call!.path}`).searchParams.get("code_challenge_method")).toBe("s256");
});

test("phone login does not create a new account", async ({ page }) => {
  const mock = await mockSupabase(page);
  await page.goto("/login");
  await page.getByRole("button", { name: "По телефону", exact: true }).click();
  await page.getByTestId("auth-phone").fill("7011234567");
  await page.getByTestId("auth-submit").click();
  await expect(page.getByTestId("auth-otp")).toBeVisible();
  expect(mock.calls.find(x => x.path.includes("/otp"))?.body.create_user).toBe(false);
});

test("load failure does not expose editable empty personal data", async ({ page }) => {
  const mock = await mockSupabase(page);
  mock.failLoad(true);
  await page.goto("/login");
  await page.getByTestId("auth-email").fill(user.email);
  await page.getByTestId("auth-password").fill("separate-password-123");
  await page.getByTestId("auth-submit").click();
  await expect(page.getByRole("status")).toContainText("Не удалось загрузить");
  await expect(page.getByTestId("button-profile")).toHaveCount(0);
  mock.failLoad(false);
  await page.getByRole("button", { name: "Повторить", exact: true }).click();
  await expect(page.getByTestId("button-profile")).toBeVisible();
});

test("blocks logout rather than dropping unsaved edits", async ({ page }) => {
  const mock = await mockSupabase(page);
  await login(page);
  await page.goto("/destinations");
  mock.failSave(true);
  await page.locator('[data-testid^="button-fav-"]').first().click();
  await page.getByTestId("button-profile").click();
  await page.getByTestId("button-logout").click();
  await expect(page.getByRole("alert").first()).toContainText("Не удалось сохранить");
  await expect(page.getByTestId("button-logout")).toBeVisible();
  expect(mock.calls.some(x => x.path.includes("/logout"))).toBe(false);
  mock.failSave(false);
  await page.getByTestId("button-logout").click();
  await expect(page).toHaveURL(/\/login$/);
  expect(mock.state().favorites.length).toBe(1);
});

test("email confirmation PKCE callback creates a persistent authenticated session", async ({ page }) => {
  const mock = await mockSupabase(page);
  await page.goto("/signup");
  await page.getByTestId("auth-name").fill("Traveler");
  await page.getByTestId("auth-email").fill(user.email);
  await page.getByTestId("auth-password").fill("separate-password-123");
  await page.getByTestId("auth-confirm").fill("separate-password-123");
  await page.getByTestId("auth-submit").click();
  await expect(page.getByRole("status")).toContainText("Проверьте почту");
  await page.goto("/callback?code=local-confirmation-code");
  await expect(page.getByTestId("button-profile")).toBeVisible();
  expect(mock.calls.some(x => x.path.includes("grant_type=pkce"))).toBe(true);
  await page.reload();
  await expect(page.getByTestId("button-profile")).toBeVisible();
});

test("retains route builder and budget features with cloud persistence", async ({ page }) => {
  const mock = await mockSupabase(page);
  await login(page);
  await page.goto("/routes");
  await page.getByTestId("button-generate").click();
  await page.getByTestId("input-route-name").fill("Almaty weekend");
  await page.getByTestId("button-save-route").click();
  await expect.poll(() => mock.state().routes.length).toBe(1);
  await expect(page.getByText("Сохраняем в облако", { exact: false })).toBeHidden();
  await page.goto("/budget");
  await page.getByTestId("input-trip-name").fill("Weekend estimate");
  await page.getByTestId("button-save-trip").click();
  await expect.poll(() => mock.state().budgets.length).toBe(1);
  await expect(page.getByText("Сохраняем в облако", { exact: false })).toBeHidden();
  await page.reload();
  await expect(page.locator('[data-testid^="card-trip-"]')).toHaveCount(1);
  await page.goto("/routes?tab=saved");
  await expect(page.locator('[data-testid^="card-route-"]')).toHaveCount(1);
  await expect(page.locator('[data-testid^="card-route-"]')).toContainText("Almaty weekend");
});

test("preserves AI chat history in the signed-in account", async ({ page }) => {
  await mockSupabase(page);
  await login(page);
  await page.goto("/ai");
  await page.getByTestId("input-chat").fill("Покажи красивые места Алматы");
  await page.getByTestId("button-send").click();
  await expect(page.locator('[data-testid^="text-ai-"]')).toHaveCount(1);
  await expect(page.getByText("Сохраняем в облако", { exact: false })).toBeHidden();
  await page.reload();
  await expect(page.getByTestId("chat-log")).toContainText("Покажи красивые места Алматы");
  await expect(page.locator('[data-testid^="text-ai-"]')).toHaveCount(1);
});
