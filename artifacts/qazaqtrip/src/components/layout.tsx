import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Menu, UserRound, X, Trash2, Sparkles } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Logo } from "@/components/common";
import { REGIONS, type Lang, type RegionId } from "@/data/places";
import { useI18n, type DictKey } from "@/lib/i18n";
import { budgetStore, chatStore, draftStore, favStore, profileStore, routesStore, budgetPrefillStore, useStore } from "@/lib/store";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { authText, authErrorKey, type AuthKey } from "@/lib/auth-copy";
import { supabase, authRedirect } from "@/lib/supabase";
import { hydrate, mergeLegacy, readLegacy, snapshot } from "@/lib/travel-data";

const NAV: { href: string; key: DictKey }[] = [
  { href: "/", key: "nav_home" },
  { href: "/destinations", key: "nav_dest" },
  { href: "/map", key: "nav_map" },
  { href: "/ai", key: "nav_ai" },
  { href: "/routes", key: "nav_routes" },
  { href: "/favorites", key: "nav_fav" },
];

const LANGS: { id: Lang; label: string }[] = [
  { id: "ru", label: "RU" },
  { id: "kk", label: "ҚАЗ" },
  { id: "en", label: "EN" },
];

export function LangSwitch({ className }: { className?: string }) {
  const { lang, setLang } = useI18n();
  return (
    <div className={cn("relative inline-flex rounded-full bg-secondary p-1", className)} role="group">
      {LANGS.map((l) => (
        <button
          key={l.id}
          type="button"
          data-testid={`button-lang-${l.id}`}
          onClick={() => setLang(l.id)}
          className={cn(
            "relative rounded-full px-2.5 py-1 text-xs font-semibold transition-all duration-300",
            lang === l.id ? "bg-primary text-primary-foreground shadow-sm" : "text-secondary-foreground/70 hover:text-secondary-foreground",
          )}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}

const isActive = (loc: string, href: string) => (href === "/" ? loc === "/" : loc.startsWith(href));

function ProfileSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { t, tr, lang } = useI18n();
  const { session, signOut } = useAuth();
  const a = (key: Parameters<typeof authText>[1]) => authText(lang, key);
  const [, navigate] = useLocation();
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<AuthKey | null>(null);
  const [legacyAvailable, setLegacyAvailable] = useState(() => Boolean(readLegacy()));
  const hasGoogle = session?.user.identities?.some(identity => identity.provider === "google");
  const perform = async (fn: () => Promise<void>) => {
    setBusy(true);
    setActionError(null);
    try { await fn(); } catch (error) {
      setActionError(authErrorKey(error));
    } finally { setBusy(false); }
  };
  const profile = useStore(profileStore);
  const favs = useStore(favStore);
  const routes = useStore(routesStore);
  const budgets = useStore(budgetStore);
  const [name, setName] = useState(profile.name);
  const [home, setHome] = useState<RegionId>(profile.homeRegion);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    if (open) {
      setActionError(null);
      setName(profile.name);
      setHome(profile.homeRegion);
    }
  }, [open, profile.name, profile.homeRegion]);
  const initials = (profile.name || t("guest")).trim().slice(0, 2).toUpperCase();
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto border-l-border bg-background sm:max-w-md">
        <SheetHeader className="text-left">
          <div className="mb-3 grid h-16 w-16 place-items-center rounded-2xl bg-primary font-display text-2xl text-primary-foreground">{initials}</div>
          <SheetTitle className="font-display text-2xl">{profile.name || t("profile_title")}</SheetTitle>
          <SheetDescription>{t("profile_sub")}</SheetDescription>
        </SheetHeader>
        {actionError && <p role="alert" className="mt-4 rounded-xl border border-destructive/30 p-3 text-sm text-destructive">{a(actionError)}</p>}
        <div className="mt-4 space-y-2 break-all text-sm text-muted-foreground">
          {session?.user.email && <p>{session.user.email}</p>}
          {session?.user.phone && <p>+{session.user.phone}</p>}
          {session?.user.created_at && <p>{t("created")}: {new Date(session.user.created_at).toLocaleDateString(lang === "en" ? "en-GB" : lang === "kk" ? "kk-KZ" : "ru-RU")}</p>}
        </div>
        {hasGoogle ? <p className="mt-4 text-sm text-primary">{a("linked")}</p> : <button disabled={busy} onClick={() => void perform(async () => {
          const { error } = await supabase!.auth.linkIdentity({ provider: "google", options: { redirectTo: authRedirect("/callback") } });
          if (error) throw error;
        })} className="mt-4 w-full rounded-full border border-border px-4 py-3 text-sm disabled:opacity-50">{a("linkGoogle")}</button>}
        <button data-testid="button-logout" disabled={busy} onClick={() => void perform(async () => {
          await signOut(); onOpenChange(false); navigate("/login", { replace: true });
        })} className="mt-3 w-full rounded-full bg-primary px-4 py-3 text-sm text-primary-foreground disabled:opacity-50">{a("logout")}</button>
        <div className="mt-6 grid grid-cols-3 gap-2">
          {[
            [favs.length, t("stats_saved")],
            [routes.length, t("stats_routes")],
            [budgets.length, t("stats_budgets")],
          ].map(([n, l]) => (
            <div key={String(l)} className="rounded-2xl bg-secondary/70 p-3 text-center">
              <div className="font-mono text-2xl text-primary" data-testid={`text-stat-${l}`}>{n}</div>
              <div className="text-[11px] text-muted-foreground">{l}</div>
            </div>
          ))}
        </div>
        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            profileStore.set({ name: name.trim().slice(0, 40), homeRegion: home });
            toast({ title: a("syncing") });
          }}
        >
          <label className="block text-sm font-medium">
            {t("your_name")}
            <input data-testid="input-profile-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={t("guest")} className="mt-1.5 w-full rounded-xl border border-input bg-card px-3 py-2.5 outline-none focus:ring-2 focus:ring-ring/40" />
          </label>
          <label className="block text-sm font-medium">
            {t("home_region")}
            <select data-testid="select-home-region" value={home} onChange={(e) => setHome(e.target.value as RegionId)} className="mt-1.5 w-full rounded-xl border border-input bg-card px-3 py-2.5 outline-none focus:ring-2 focus:ring-ring/40">
              {REGIONS.map((r) => (
                <option key={r.id} value={r.id}>{tr(r.name)}</option>
              ))}
            </select>
          </label>
          <div className="text-sm font-medium">
            {t("language")}
            <div className="mt-1.5"><LangSwitch /></div>
          </div>
          <button data-testid="button-save-profile" className="w-full rounded-full bg-primary py-2.5 text-sm font-medium text-primary-foreground transition active:scale-[0.98]">{t("save")}</button>
        </form>
        {legacyAvailable && <button type="button" className="mt-5 text-left text-sm text-primary underline" onClick={() => {
          if (!window.confirm(a("legacyConfirm"))) return;
          const legacy = readLegacy();
          if (!legacy) return;
          hydrate(mergeLegacy(snapshot(), legacy));
          setLegacyAvailable(false);
          toast({ title: a("syncing") });
        }}>{a("legacy")}</button>}
        <div className="mt-6 rounded-2xl border border-border bg-card p-4 text-xs text-muted-foreground">
          <Sparkles className="mb-1 h-4 w-4 text-accent" />
          {t("ai_demo")}
        </div>
        <button data-testid="button-clear-data" onClick={() => setConfirm(true)} className="mt-4 inline-flex items-center gap-2 text-sm text-destructive hover:underline">
          <Trash2 className="h-4 w-4" /> {t("clear_all")}
        </button>
        <AlertDialog open={confirm} onOpenChange={setConfirm}>
          <AlertDialogContent className="rounded-3xl">
            <AlertDialogHeader>
              <AlertDialogTitle>{t("clear_all")}?</AlertDialogTitle>
              <AlertDialogDescription>{t("confirm_delete_sub")}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-full">{t("cancel")}</AlertDialogCancel>
              <AlertDialogAction
                data-testid="button-confirm-clear"
                className="rounded-full bg-destructive text-destructive-foreground"
                onClick={() => {
                  [favStore, routesStore, draftStore, budgetStore, profileStore, budgetPrefillStore, chatStore].forEach((s) => s.reset());
                  toast({ title: t("cleared") });
                  onOpenChange(false);
                }}
              >
                {t("delete")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </SheetContent>
    </Sheet>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const [loc] = useLocation();
  const { t, tr, lang } = useI18n();
  const { sync, retry } = useAuth();
  const [mobile, setMobile] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const profile = useStore(profileStore);
  const favs = useStore(favStore);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    window.scrollTo({ top: 0 });
    setMobile(false);
  }, [loc]);

  return (
    <div className="grain flex min-h-[100dvh] flex-col">
      <header className={cn("sticky top-0 z-50 transition-all duration-300", scrolled ? "border-b border-border/70 bg-background/85 backdrop-blur-xl" : "bg-background/0")}>
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 md:px-6">
          <Link href="/" data-testid="link-logo" className="flex items-center gap-2">
            <Logo className="h-8 w-8" />
            <span className="font-display text-xl font-semibold tracking-tight">Qazaq<span className="text-accent">Trip</span></span>
          </Link>
          <nav className="ml-6 hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                data-testid={`link-nav-${n.href.replace("/", "") || "home"}`}
                className={cn(
                  "relative rounded-full px-3 py-2 text-sm transition-colors",
                  isActive(loc, n.href) ? "bg-primary text-primary-foreground" : "text-foreground/75 hover:bg-secondary hover:text-foreground",
                )}
              >
                {t(n.key)}
                {n.href === "/favorites" && favs.length > 0 && (
                  <span className="ml-1.5 rounded-full bg-accent px-1.5 font-mono text-[10px] text-accent-foreground">{favs.length}</span>
                )}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <LangSwitch className="hidden sm:inline-flex" />
            <button
              data-testid="button-profile"
              onClick={() => setProfileOpen(true)}
              aria-label={t("profile")}
              className="grid h-10 w-10 place-items-center rounded-full border border-border bg-card text-sm font-semibold transition hover:border-primary active:scale-95"
            >
              {profile.name ? profile.name.slice(0, 1).toUpperCase() : <UserRound className="h-[18px] w-[18px]" />}
            </button>
            <button data-testid="button-menu" onClick={() => setMobile((m) => !m)} aria-label={t("menu")} className="grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground lg:hidden">
              {mobile ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {mobile && (
          <div className="rise border-t border-border bg-background px-4 pb-5 pt-3 lg:hidden">
            <nav className="grid gap-1">
              {[...NAV, { href: "/budget", key: "nav_budget" as DictKey }].map((n) => (
                <Link key={n.href} href={n.href} data-testid={`link-mnav-${n.href.replace("/", "") || "home"}`} className={cn("rounded-2xl px-4 py-3 font-display text-lg", isActive(loc, n.href) ? "bg-primary text-primary-foreground" : "hover:bg-secondary")}>
                  {t(n.key)}
                </Link>
              ))}
            </nav>
            <LangSwitch className="mt-4 sm:hidden" />
          </div>
        )}
      </header>

      {sync !== "ready" && <div role={sync === "saving" ? "status" : "alert"} className={cn("sticky top-16 z-40 border-y px-4 py-3 text-center text-sm", sync === "saving" ? "border-border bg-secondary" : "border-destructive/30 bg-background text-destructive")}>
        {authText(lang, sync === "saving" ? "syncing" : sync === "conflict" ? "conflict" : "syncError")}
        {sync === "error" && <button onClick={retry} className="ml-3 underline">{authText(lang, "retry")}</button>}
      </div>}
      <main className="flex-1">{children}</main>

      <footer className="mt-24 bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr_1fr] md:px-6">
          <div>
            <div className="flex items-center gap-2">
              <Logo className="h-9 w-9" />
              <span className="font-display text-2xl">QazaqTrip</span>
            </div>
            <p className="mt-4 max-w-sm text-sm text-primary-foreground/70">{t("footer_about")}</p>
            <p className="mt-3 max-w-sm text-xs text-primary-foreground/50">{t("footer_credits")}</p>
          </div>
          <div>
            <div className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent">{t("explore")}</div>
            <ul className="space-y-2 text-sm">
              {["almaty", "astana", "mangistau", "turkestan"].map((id) => {
                const r = REGIONS.find((x) => x.id === id)!;
                return (
                  <li key={id}>
                    <Link href={`/destinations?region=${id}`} data-testid={`link-footer-${id}`} className="text-primary-foreground/80 hover:text-accent">{tr(r.name)}</Link>
                  </li>
                );
              })}
              <li><Link href="/map" className="text-primary-foreground/80 hover:text-accent">{t("nav_map")}</Link></li>
            </ul>
          </div>
          <div>
            <div className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent">{t("plan")}</div>
            <ul className="space-y-2 text-sm">
              <li><Link href="/routes" data-testid="link-footer-routes" className="text-primary-foreground/80 hover:text-accent">{t("nav_routes")}</Link></li>
              <li><Link href="/budget" data-testid="link-footer-budget" className="text-primary-foreground/80 hover:text-accent">{t("budget_title")}</Link></li>
              <li><Link href="/ai" className="text-primary-foreground/80 hover:text-accent">{t("nav_ai")}</Link></li>
              <li><Link href="/favorites" className="text-primary-foreground/80 hover:text-accent">{t("nav_fav")}</Link></li>
              <li><button data-testid="button-footer-profile" onClick={() => setProfileOpen(true)} className="text-primary-foreground/80 hover:text-accent">{t("profile_title")}</button></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-primary-foreground/10 py-5 text-center text-xs text-primary-foreground/50">QazaqTrip · {new Date().getFullYear()}</div>
      </footer>
      <ProfileSheet open={profileOpen} onOpenChange={setProfileOpen} />
    </div>
  );
}
