import { createClient } from "@supabase/supabase-js";

declare const __SUPABASE_CONFIG__: { url: string; key: string };
const config = __SUPABASE_CONFIG__;

// Only the public project URL and publishable (or legacy anon) key belong in a browser.
// Never pass service_role or sb_secret keys through Vite.
export const supabase = config.url && config.key ? createClient(config.url, config.key, {
  auth: {
    flowType: "pkce",
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storageKey: "qazaqtrip.auth",
  },
}) : null;

export function authRedirect(path: string) {
  return new URL(`${import.meta.env.BASE_URL.replace(/\/$/, "")}${path}`, window.location.origin).href;
}
