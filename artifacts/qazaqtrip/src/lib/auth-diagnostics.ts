// Allowlisted metadata only. Never read request bodies/headers, session data,
// arbitrary provider messages, URLs with queries, email addresses or numbers.
const endpoints = new Set(["/auth/v1/signup", "/auth/v1/otp", "/auth/v1/recover",
  "/auth/v1/verify", "/auth/v1/token", "/auth/v1/user", "/auth/v1/resend"]);

const messages: Record<string, string> = {
  over_email_send_rate_limit: "email rate limit exceeded",
  over_sms_send_rate_limit: "SMS send rate limit exceeded",
  over_request_rate_limit: "Authentication request rate limit exceeded",
  phone_provider_disabled: "Unsupported phone provider",
  email_provider_disabled: "Email provider disabled",
  email_address_not_authorized: "Email address not authorized",
  email_address_invalid: "Invalid email address",
  sms_send_failed: "SMS provider could not send the message",
  unexpected_failure: "Authentication service failed; inspect Auth logs using requestId",
  validation_failed: "Authentication input validation failed",
  signup_disabled: "Signups are disabled",
  phone_exists: "Phone account already exists",
  user_already_exists: "Account already exists",
  invalid_credentials: "Invalid login credentials",
  email_not_confirmed: "Email not confirmed",
  phone_not_confirmed: "Phone not confirmed",
  otp_expired: "OTP invalid or expired",
  otp_disabled: "OTP disabled",
  weak_password: "Password does not meet server policy",
  captcha_failed: "CAPTCHA verification failed",
  request_timeout: "Authentication request timed out",
  network_error: "No authentication HTTP response received",
  unclassified_auth_error: "Unclassified authentication error; inspect Auth logs using requestId",
};
const legacyMessages: Record<string, string> = {
  "email rate limit exceeded": "over_email_send_rate_limit",
  "sms rate limit exceeded": "over_sms_send_rate_limit",
  "unsupported phone provider": "phone_provider_disabled",
  "email address not authorized": "email_address_not_authorized",
  "error sending confirmation email": "unexpected_failure",
};

export interface AuthDiagnostic {
  timestamp: string;
  endpoint: string;
  httpStatus: number | null;
  code: string;
  message: string;
  requestId?: string;
  retryAfterSeconds?: number;
}

type Listener = (diagnostic: AuthDiagnostic) => void;
const listeners = new Set<Listener>();
export function subscribeAuthDiagnostics(listener: Listener) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function emit(diagnostic: AuthDiagnostic) {
  console.warn("[QazaqTrip Auth]", diagnostic);
  for (const listener of listeners) listener({ ...diagnostic });
}

export function safeAuthDiagnostic(
  endpoint: string,
  response: Response | null,
  payload: unknown,
): AuthDiagnostic {
  const data = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
  const rawCode = data.error_code ?? data.code;
  const rawMessage = data.msg ?? data.message ?? data.error_description;
  const legacyKey = typeof rawMessage === "string" ? rawMessage.toLowerCase() : "";
  const legacyCode = Object.hasOwn(legacyMessages, legacyKey) ? legacyMessages[legacyKey] : undefined;
  const code = !response ? "network_error"
    : typeof rawCode === "string" && Object.hasOwn(messages, rawCode) ? rawCode
    : legacyCode ?? (response.status === 429 ? "over_request_rate_limit" : "unclassified_auth_error");
  const requestId = response?.headers.get("sb-request-id") ?? response?.headers.get("x-request-id");
  const retryAfter = response?.headers.get("retry-after");
  return {
    timestamp: new Date().toISOString(),
    endpoint: endpoints.has(endpoint) ? endpoint : "auth",
    httpStatus: response?.status ?? null,
    code,
    // This message comes from our dictionary, NEVER from the raw payload.
    message: messages[code],
    ...(requestId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(requestId)
      ? { requestId } : {}),
    ...(retryAfter && /^\d{1,6}$/.test(retryAfter) ? { retryAfterSeconds: Number(retryAfter) } : {}),
  };
}

export function createAuthDiagnosticFetch(projectUrl: string, fetcher: typeof fetch = globalThis.fetch): typeof fetch {
  const origin = new URL(projectUrl).origin;
  return async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    if (url.origin !== origin || !endpoints.has(url.pathname)) return fetcher(input, init);
    let response: Response;
    try {
      // Forward exactly once, unchanged. No retries or rate-limit workarounds.
      response = await fetcher(input, init);
    } catch (error) {
      emit(safeAuthDiagnostic(url.pathname, null, null));
      throw error;
    }
    if (!response.ok) {
      let payload: unknown = null;
      try { payload = await response.clone().json(); } catch { /* Non-JSON failure: status and requestId still available. */ }
      emit(safeAuthDiagnostic(url.pathname, response, payload));
    }
    // Keep the SDK's original response body and error handling intact.
    return response;
  };
}
