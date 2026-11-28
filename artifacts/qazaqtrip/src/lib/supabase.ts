import { createClient } from "@supabase/supabase-js";
import { authRedirectUrl, canonicalAuthEntry, type AuthUrlContext } from "./auth-redirect";
import { createAuthDiagnosticFetch } from "./auth-diagnostics";

declare const __SUPABASE_CONFIG__: { url: string; key: string; authOrigin: string };
const config = __SUPABASE_CONFIG__;
const authUrlContext: AuthUrlContext = {
  production: import.meta.env.PROD,
  browserOrigin: window.location.origin,
  basePath: import.meta.env.BASE_URL,
  productionOrigin: config.authOrigin,
};
const canonicalEntry = canonicalAuthEntry(authUrlContext, window.location.pathname);
if (canonicalEntry) window.location.replace(canonicalEntry);

// Only the public project URL and publishable (or legacy anon) key belong in a browser.
// Never pass service_role or sb_secret keys through Vite.
export const supabase = !canonicalEntry && config.url && config.key ? createClient(config.url, config.key, {
  global: { fetch: createAuthDiagnosticFetch(config.url) },
  auth: {
    flowType: "pkce",
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storageKey: "qazaqtrip.auth",
  },
}) : null;

export function authRedirect(path: string) {
  return authRedirectUrl(path, authUrlContext);
}
