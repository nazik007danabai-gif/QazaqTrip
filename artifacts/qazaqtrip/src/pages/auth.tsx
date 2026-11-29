import { useEffect, useState, type FormEvent } from "react";
import { Link, Redirect, useLocation } from "wouter";
import { Eye, EyeOff, Mountain, ArrowRight } from "lucide-react";
import { Logo, useSeo } from "@/components/common";
import { LangSwitch } from "@/components/layout";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { supabase, authRedirect } from "@/lib/supabase";
import { authText, authErrorKey, type AuthKey } from "@/lib/auth-copy";
import { validEmail } from "@/lib/travel-data";
import { subscribeAuthDiagnostics, type AuthDiagnostic } from "@/lib/auth-diagnostics";

const inputClass = "mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 text-base outline-none focus:ring-2 focus:ring-ring/40";
const buttonClass = "flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50";
type Mode = "login" | "signup" | "forgot-password" | "reset-password" | "callback";

export default function AuthPage() {
  const [location, navigate] = useLocation();
  const mode = location.slice(1) as Mode;
  const { lang } = useI18n();
  const a = (key: AuthKey) => authText(lang, key);
  const { session, loading, recovery, signOut } = useAuth();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState<AuthKey | null>(null);
  const [diagnostic, setDiagnostic] = useState<AuthDiagnostic | null>(null);
  const [error, setError] = useState<AuthKey | null>(() => new URLSearchParams(window.location.search).has("error") || window.location.hash.includes("error=") ? "error" : null);
  const signup = mode === "signup";
  const reset = mode === "reset-password";
  const forgot = mode === "forgot-password";
  const callback = mode === "callback";
  useSeo(a(signup ? "signup" : reset || forgot ? "reset" : "login"), a("subtitle"));

  useEffect(() => {
    if (callback && !loading && session) navigate("/", { replace: true });
  }, [callback, loading, session, navigate]);
  useEffect(() => subscribeAuthDiagnostics(setDiagnostic), []);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setError(null); setSuccess(null); setDiagnostic(null);
    try { await fn(); } catch (e) { setError(authErrorKey(e)); } finally { setBusy(false); }
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!supabase || busy) return;
    setDiagnostic(null);
    if ((!reset && !validEmail(email)) ||
      ((signup || reset) && (password.length < 12 || password !== confirmation)) ||
      (signup && !name.trim())) { setError("invalid"); return; }
    await run(async () => {
      if (forgot) {
        const { error } = await supabase!.auth.resetPasswordForEmail(email.trim(), { redirectTo: authRedirect("/reset-password") });
        if (error) throw error;
        setSuccess("resetSent");
      } else if (reset) {
        if (!recovery || !session) { setError("recoveryRequired"); return; }
        const { error } = await supabase!.auth.updateUser({ password });
        if (error) throw error;
        await signOut();
        setPassword(""); setConfirmation(""); setSuccess("passwordUpdated");
      } else if (signup) {
        const { data, error } = await supabase!.auth.signUp({
          email: email.trim(), password,
          options: { data: { name: name.trim() }, emailRedirectTo: authRedirect("/callback") },
        });
        if (error) throw error;
        if (data.session) navigate("/", { replace: true });
        else { setPassword(""); setConfirmation(""); setSuccess("checkEmail"); }
      } else {
        const { error } = await supabase!.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        navigate("/", { replace: true });
      }
    });
  };
  const google = () => run(async () => {
    const { error } = await supabase!.auth.signInWithOAuth({
      provider: "google", options: { redirectTo: authRedirect("/callback") },
    });
    if (error) throw error;
  });

  if (session && !reset && !callback && !loading) return <Redirect to="/" />;

  return (
    <div className="min-h-[100dvh] bg-background">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 md:px-8">
        <Link href="/login" className="flex items-center gap-2"><Logo className="h-9 w-9" /><span className="font-display text-2xl font-semibold">Qazaq<span className="text-accent">Trip</span></span></Link>
        <LangSwitch />
      </header>
      <main className="mx-auto grid max-w-6xl gap-8 px-4 pb-12 pt-4 md:grid-cols-2 md:items-center md:px-8 md:pt-8">
        <section className="relative hidden min-h-[660px] overflow-hidden rounded-[2rem] bg-primary text-primary-foreground md:flex md:flex-col md:justify-end md:p-10">
          <img src={`${import.meta.env.BASE_URL}photos/kolsai.jpg`} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/30 to-transparent" />
          <div className="relative">
            <Mountain className="mb-5 h-9 w-9 text-accent" />
            <h1 className="font-display text-4xl leading-tight">{a("welcome")}</h1>
            <p className="mt-5 text-primary-foreground/80">{a("subtitle")}</p>
            <div className="mt-8 h-1 w-14 rounded-full bg-accent" />
          </div>
        </section>
        <section className="mx-auto w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent">QazaqTrip</p>
          <h2 className="font-display text-3xl">{a(signup ? "signup" : reset || forgot ? "reset" : "login")}</h2>
          <p className="mt-3 text-sm text-muted-foreground">{a("subtitle")}</p>
          {!supabase ? <div role="status" className="mt-6 rounded-2xl border border-accent/30 bg-secondary p-5">
            <h3 className="font-semibold">{a("unavailable")}</h3><p className="mt-2 text-sm">{a("setup")}</p>
          </div> : loading ? <p role="status" className="mt-6">{a("loading")}</p> : callback ? <>
            <p role="status" className="mt-6">{a(error ? error : "recoveryRequired")}</p>
            <Link href="/login" className="mt-4 inline-block text-primary underline">{a("back")}</Link>
          </> : <>
            {success && <p role="status" className="mt-5 rounded-xl bg-secondary p-4 text-sm">{a(success)}</p>}
            {error && <div role="alert" className="mt-5 rounded-xl border border-destructive/30 p-4 text-sm text-destructive">
              <p>{a(error)}</p>
              {diagnostic && <details data-testid="auth-diagnostic" className="mt-3">
                <summary className="cursor-pointer">{a("diagnosticDetails")}</summary>
                <pre className="mt-2 whitespace-pre-wrap break-all text-xs">{JSON.stringify(diagnostic, null, 2)}</pre>
              </details>}
            </div>}
            {reset && !recovery && !success ? <p className="mt-5 text-sm">{a("recoveryRequired")}</p> :
              <form onSubmit={submit} className="mt-6 space-y-4">
                <fieldset disabled={busy || (reset && success === "passwordUpdated")} className="space-y-4 disabled:opacity-70">
                  {signup && <label className="block text-sm font-medium">{a("name")}<input data-testid="auth-name" className={inputClass} value={name} onChange={e => setName(e.target.value)} required maxLength={100} autoComplete="name" /></label>}
                    {!reset && <label className="block text-sm font-medium">{a("email")}<input data-testid="auth-email" type="email" autoComplete="email" className={inputClass} value={email} onChange={e => setEmail(e.target.value)} required maxLength={254} /></label>}
                    {!forgot && <>
                      <label className="block text-sm font-medium">{a(reset ? "newPassword" : "password")}
                        <div className="relative"><input data-testid="auth-password" type={visible ? "text" : "password"} autoComplete={signup || reset ? "new-password" : "current-password"} className={`${inputClass} pr-12`} value={password} onChange={e => setPassword(e.target.value)} required minLength={signup || reset ? 12 : 1} maxLength={128} />
                          <button type="button" aria-label={a(visible ? "hide" : "show")} className="absolute right-3 top-5 p-1 text-muted-foreground" onClick={() => setVisible(v => !v)}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
                      </label>
                      {(signup || reset) && <>
                        <p className="text-xs text-muted-foreground">{a("passwordHint")}</p>
                        <label className="block text-sm font-medium">{a("confirm")}<input data-testid="auth-confirm" type={visible ? "text" : "password"} autoComplete="new-password" className={inputClass} value={confirmation} onChange={e => setConfirmation(e.target.value)} required minLength={12} maxLength={128} /></label>
                      </>}
                      {!signup && !reset && <Link href="/forgot-password" className="block text-right text-sm text-primary underline">{a("forgot")}</Link>}
                    </>}
                  <button data-testid="auth-submit" className={buttonClass}>{a(busy ? "loading" : forgot ? "reset" : reset ? "updatePassword" : signup ? "signup" : "login")}<ArrowRight size={16} /></button>
                </fieldset>
              </form>}
            {!forgot && !reset && <>
              <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><div className="h-px flex-1 bg-border" />{a("or")}<div className="h-px flex-1 bg-border" /></div>
              <button type="button" data-testid="auth-google" disabled={busy} onClick={() => void google()} className="w-full rounded-full border border-border px-5 py-3 text-sm font-medium hover:bg-secondary disabled:opacity-50">{a("google")}</button>
            </>}
          </>}
          <div className="mt-6 text-center text-sm">
            <Link href={signup || forgot || reset || callback ? "/login" : "/signup"} className="font-medium text-primary underline underline-offset-4">{a(signup || forgot || reset || callback ? "back" : "signup")}</Link>
          </div>
        </section>
      </main>
    </div>
  );
}
