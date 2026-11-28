import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import { clearPersonalMemory } from "./store";
import { hydrate, personalStores, snapshot, travelSchema } from "./travel-data";

type SyncState = "loading" | "ready" | "saving" | "error" | "conflict" | "loadError";
interface AuthContext {
  session: Session | null;
  loading: boolean;
  recovery: boolean;
  sync: SyncState;
  dataReady: boolean;
  retry: () => void;
  signOut: () => Promise<void>;
}
const Context = createContext<AuthContext | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [recovery, setRecovery] = useState(false);
  const [sync, setSync] = useState<SyncState>("loading");
  const [readyId, setReadyId] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const userRef = useRef<string | null>(null);
  const flushRef = useRef<() => Promise<void>>(async () => {});
  const retryRef = useRef<() => void>(() => {});
  const userId = session?.user.id;

  useEffect(() => {
    if (!supabase) return;
    let live = true;
    const apply = (next: Session | null) => {
      if (!live) return;
      const id = next?.user.id || null;
      if (userRef.current !== id) {
        // Clear synchronously on identity transitions, before another user can render.
        clearPersonalMemory();
        setReadyId(null);
        setRecovery(false);
        userRef.current = id;
      }
      setSession(next);
      setLoading(false);
    };
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      apply(next);
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
    });
    void supabase.auth.getSession().then(({ data, error }) => {
      if (error) apply(null);
      else apply(data.session);
    }).catch(() => apply(null));
    return () => { live = false; data.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!userId || !supabase) return;
    const client = supabase;
    let active = true;
    let unsub: (() => void)[] = [];
    let version = 0;
    let pending: ReturnType<typeof snapshot> | null = null;
    let running: Promise<void> | null = null;
    let blocked = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    setSync("loading");
    setReadyId(null);

    const flush = async (): Promise<void> => {
      clearTimeout(timer);
      if (running) {
        await running;
        if (pending && active) return flush();
        return;
      }
      if (blocked) throw new Error("CONFLICT");
      if (!pending || !active) return;
      running = (async () => {
        while (pending && active) {
          const current = pending;
          pending = null;
          setSync("saving");
          try {
            const { data, error } = await client.rpc("save_travel_data", {
              payload: travelSchema.parse(current), expected_version: version,
            });
            if (error) {
              if (error.message.includes("VERSION_CONFLICT")) {
                blocked = true;
                if (active) setSync("conflict");
              }
              throw error;
            }
            version = Number(data);
          } catch (error) {
            pending = pending || current;
            if (active && !blocked) setSync("error");
            throw error;
          }
        }
        if (active) setSync("ready");
      })();
      try { await running; } finally { running = null; }
    };
    flushRef.current = flush;
    retryRef.current = () => { void flush().catch(() => {}); };
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (pending || running) { event.preventDefault(); event.returnValue = ""; }
    };
    window.addEventListener("beforeunload", beforeUnload);
    const online = () => {
      if (!blocked) void flush().catch(() => {});
    };
    window.addEventListener("online", online);

    void (async () => {
      try {
        if (!navigator.onLine) throw new Error("OFFLINE");
        const [profileResult, dataResult] = await Promise.all([
          client.from("profiles").select("name,home_region").eq("id", userId).single(),
          client.from("travel_data").select("favorites,routes,draft,budgets,chat,version").eq("user_id", userId).single(),
        ]);
        if (!active) return;
        if (profileResult.error || dataResult.error) throw new Error("LOAD_FAILED");
        const row = dataResult.data;
        const data = travelSchema.parse({
          ...row,
          profile: { name: profileResult.data.name, homeRegion: profileResult.data.home_region },
        });
        version = row.version;
        hydrate(data);
        const changed = () => {
          if (!active) return;
          pending = snapshot();
          setSync(blocked ? "conflict" : "saving");
          clearTimeout(timer);
          timer = setTimeout(() => { void flush().catch(() => {}); }, 450);
        };
        unsub = personalStores.map(s => s.subscribe(changed));
        setReadyId(userId);
        setSync("ready");
      } catch {
        if (active) {
          setSync("loadError");
          // A fresh offline launch has no private-data cache. Retry loading from
          // Supabase on reconnect rather than showing an indefinitely blocked UI.
          const reloadWhenOnline = () => { if (active) setAttempt(n => n + 1); };
          window.addEventListener("online", reloadWhenOnline, { once: true });
          unsub.push(() => window.removeEventListener("online", reloadWhenOnline));
        }
      }
    })();
    return () => {
      active = false;
      clearTimeout(timer);
      unsub.forEach(fn => fn());
      window.removeEventListener("beforeunload", beforeUnload);
      window.removeEventListener("online", online);
      flushRef.current = async () => {};
    };
  }, [userId, attempt]);

  const signOut = async () => {
    // Never silently lose pending changes when logging out.
    try { await flushRef.current(); } catch {
      throw Object.assign(new Error("Pending personal changes could not be saved"), { code: "unsaved_changes" });
    }
    const result = await supabase?.auth.signOut();
    if (result?.error) throw result.error;
  };
  const retry = () => {
    if (sync === "loadError") setAttempt(n => n + 1);
    else retryRef.current();
  };
  return <Context.Provider value={{
    session, loading, recovery, sync, dataReady: Boolean(userId && readyId === userId), retry, signOut,
  }}>{children}</Context.Provider>;
}
export function useAuth() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error("AuthProvider missing");
  return ctx;
}
