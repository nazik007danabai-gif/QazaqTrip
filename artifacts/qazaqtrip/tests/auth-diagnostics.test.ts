import { afterEach, describe, expect, it, vi } from "vitest";
import { createAuthDiagnosticFetch, safeAuthDiagnostic, subscribeAuthDiagnostics } from "../src/lib/auth-diagnostics";
import { authErrorKey, authText } from "../src/lib/auth-copy";
import { phoneE164 } from "../src/lib/travel-data";

afterEach(() => vi.restoreAllMocks());
const requestId = "01a221bc-146d-72fd-80c3-ec3ee23cbb65";

describe("safe real Auth error diagnostics", () => {
  it("recognizes the real email 429 and disabled phone 400, including legacy responses", () => {
    const email = safeAuthDiagnostic("/auth/v1/signup", new Response("", {
      status: 429, headers: { "sb-request-id": requestId },
    }), { code: "over_email_send_rate_limit", message: "email rate limit exceeded" });
    expect(email).toMatchObject({ httpStatus: 429, code: "over_email_send_rate_limit", requestId });
    const phone = safeAuthDiagnostic("/auth/v1/otp", new Response("", { status: 400 }),
      { code: 400, msg: "Unsupported phone provider" });
    expect(phone.code).toBe("phone_provider_disabled");
    expect(authErrorKey({ status: 429, code: email.code })).toBe("emailRate");
    expect(authErrorKey({ status: 400, code: phone.code })).toBe("phoneProvider");
    expect(authErrorKey({ status: 429 })).toBe("rate");
    expect(authErrorKey({ message: "email rate limit exceeded" })).toBe("emailRate");
    expect(authErrorKey({ code: "email_address_not_authorized" })).toBe("emailDelivery");
    expect(authErrorKey({ message: "Error sending confirmation email" })).toBe("emailDelivery");
    expect(authErrorKey({ code: "sms_send_failed" })).toBe("smsDelivery");
    for (const lang of ["ru", "kk", "en"] as const) {
      expect(authText(lang, "emailRate")).not.toMatch(/подожд|wait|күтің/i);
    }
  });
  it("drops all unknown raw data, including error messages masquerading as codes or headers", () => {
    const payload = {
      code: "sb_secret_do_not_log",
      message: "password=pw123 token=private email=private@example.com phone=+77015550123",
      user: { email: "private@example.com" }, access_token: "access-do-not-log",
    };
    const record = safeAuthDiagnostic("https://example.com?token=private", new Response("", {
      status: 500, headers: { "sb-request-id": "password=pw123", "retry-after": "access_token=private" },
    }), payload);
    expect(record.code).toBe("unclassified_auth_error");
    const output = JSON.stringify(record);
    for (const secret of ["pw123", "private", "sb_secret", "+77015550123", "access-do-not-log", "example.com"]) {
      expect(output).not.toContain(secret);
    }
    expect(record).not.toHaveProperty("requestId");
    expect(record).not.toHaveProperty("retryAfterSeconds");
    expect(safeAuthDiagnostic("/auth/v1/otp", new Response("", { status: 400 }), { message: "__proto__" }).code)
      .toBe("unclassified_auth_error");
  });
  it("forwards requests only once, logs safe metadata and leaves the original response for the SDK", async () => {
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
    const response = new Response(JSON.stringify({ code: "over_email_send_rate_limit", message: "email rate limit exceeded" }),
      { status: 429, headers: { "sb-request-id": requestId, "retry-after": "60" } });
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(response);
    const listener = vi.fn();
    const unsubscribe = subscribeAuthDiagnostics(listener);
    const wrapped = createAuthDiagnosticFetch("https://auth.example.test", fetcher);
    const input = "https://auth.example.test/auth/v1/signup?redirect_to=https://site.example?code=secret-code";
    const init = { method: "POST", headers: { apikey: "sb_publishable_private" },
      body: JSON.stringify({ email: "private@example.com", password: "secret-password", phone: "+77015550123", token: "secret-token" }) };
    const result = await wrapped(input, init);
    unsubscribe();
    expect(fetcher).toHaveBeenCalledExactlyOnceWith(input, init);
    expect(result).toBe(response);
    expect((await result.json()).code).toBe("over_email_send_rate_limit");
    expect(listener).toHaveBeenCalledOnce();
    expect(listener.mock.calls[0][0]).toMatchObject({ endpoint: "/auth/v1/signup", requestId, retryAfterSeconds: 60 });
    const logged = JSON.stringify(warning.mock.calls);
    for (const secret of ["private@example", "secret-code", "secret-password", "sb_publishable_private", "+77015550123", "secret-token"]) {
      expect(logged).not.toContain(secret);
    }
  });
  it("does not inspect successful sessions, Google OAuth, data requests or third-party responses", async () => {
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => new Response(
      JSON.stringify({ access_token: "session-secret", user: { email: "private@example.com" } }), { status: 200 }));
    const wrapped = createAuthDiagnosticFetch("https://auth.example.test", fetcher);
    await wrapped("https://auth.example.test/auth/v1/token");
    await wrapped("https://auth.example.test/auth/v1/authorize?provider=google");
    await wrapped("https://auth.example.test/rest/v1/profiles");
    await wrapped("https://another.example/auth/v1/signup");
    expect(warning).not.toHaveBeenCalled();
    expect(fetcher).toHaveBeenCalledTimes(4);
  });
  it("records network/non-JSON errors safely without hiding the original failure", async () => {
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
    const failure = new Error("Network failure URL?token=private-token");
    const fetcher = vi.fn<typeof fetch>().mockRejectedValue(failure);
    const wrapped = createAuthDiagnosticFetch("https://auth.example.test", fetcher);
    await expect(wrapped("https://auth.example.test/auth/v1/signup")).rejects.toBe(failure);
    expect(JSON.stringify(warning.mock.calls)).not.toContain("private-token");
    expect(warning.mock.calls[0][1]).toMatchObject({ code: "network_error", httpStatus: null });
    fetcher.mockResolvedValue(new Response("<html>private-token</html>", { status: 502 }));
    await wrapped("https://auth.example.test/auth/v1/signup");
    expect(warning.mock.calls[1][1]).toMatchObject({ code: "unclassified_auth_error", httpStatus: 502 });
    expect(JSON.stringify(warning.mock.calls)).not.toContain("private-token");
  });
});

describe("+7 phone normalization without duplicate country codes", () => {
  it.each(["7015550123", "+7 (701) 555-01-23", "7 701 555 01 23", "8 (701) 555-01-23"])(
    "normalizes %s", value => expect(phoneE164("+7", value)).toBe("+77015550123"),
  );
  it.each(["+1 202 555 0100", "701555012", "770155501234", "701letters", "+7+77015550123"])(
    "rejects %s", value => expect(phoneE164("+7", value)).toBeNull(),
  );
});
