import { useEffect, useRef, useState } from "react";
import { Download, RefreshCw, WifiOff, X } from "lucide-react";
import { registerSW } from "virtual:pwa-register";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { pwaText, type PwaKey } from "@/lib/pwa-copy";

interface InstallPrompt extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}
type StandaloneNavigator = Navigator & { standalone?: boolean };
const installed = () => window.matchMedia("(display-mode: standalone)").matches
  || (navigator as StandaloneNavigator).standalone === true;

export function PwaStatus() {
  const { lang } = useI18n();
  const { session, sync, retry } = useAuth();
  const text = (key: PwaKey) => pwaText(lang, key);
  const [online, setOnline] = useState(navigator.onLine);
  const [reconnected, setReconnected] = useState(false);
  const [standalone, setStandalone] = useState(installed);
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);
  const [registrationError, setRegistrationError] = useState(false);
  const update = useRef<((reload?: boolean) => Promise<void>) | null>(null);
  const canUpdate = online && (!session || sync === "ready");

  useEffect(() => {
    const connected = () => { setOnline(true); setReconnected(true); };
    const disconnected = () => { setOnline(false); setReconnected(false); };
    const installPrompt = (event: Event) => { event.preventDefault(); setPrompt(event as InstallPrompt); };
    const didInstall = () => { setStandalone(true); setPrompt(null); setOpen(false); };
    const mode = window.matchMedia("(display-mode: standalone)");
    const changeMode = () => setStandalone(installed());
    window.addEventListener("online", connected);
    window.addEventListener("offline", disconnected);
    window.addEventListener("beforeinstallprompt", installPrompt);
    window.addEventListener("appinstalled", didInstall);
    mode.addEventListener("change", changeMode);
    if (import.meta.env.PROD && "serviceWorker" in navigator) {
      update.current = registerSW({
        immediate: true,
        onNeedRefresh: () => setUpdateReady(true),
        onRegisterError: () => setRegistrationError(true),
      });
    }
    return () => {
      window.removeEventListener("online", connected);
      window.removeEventListener("offline", disconnected);
      window.removeEventListener("beforeinstallprompt", installPrompt);
      window.removeEventListener("appinstalled", didInstall);
      mode.removeEventListener("change", changeMode);
    };
  }, []);

  useEffect(() => {
    if (!reconnected) return;
    const timer = setTimeout(() => setReconnected(false), 8000);
    return () => clearTimeout(timer);
  }, [reconnected]);

  const install = async () => {
    if (!prompt) { setOpen(true); return; }
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === "accepted") setHidden(true);
    } catch { setOpen(true); }
    finally { setPrompt(null); }
  };
  return <>
    {(!online || reconnected || registrationError) && <div
      role="status" aria-live="polite" data-testid="pwa-network-status"
      className="relative z-[65] flex flex-wrap items-center justify-center gap-2 border-b border-border bg-secondary px-4 py-3 text-center text-sm text-secondary-foreground"
    >
      {!online && <WifiOff size={18} className="shrink-0" />}
      <span className="max-w-4xl">{text(!online ? "offline" : registrationError ? "failure" : "online")}</span>
      {online && reconnected && sync === "loadError" && <button type="button" onClick={retry} className="rounded-full border border-primary px-3 py-1">{text("updateAction")}</button>}
    </div>}
    {updateReady && <div role="status" className="relative z-[65] flex flex-wrap items-center justify-center gap-3 border-b border-border bg-background px-4 py-3 text-sm">
      <span>{text("update")}</span>
      <button type="button" disabled={!canUpdate} onClick={() => {
        if (canUpdate && window.confirm(text("updateConfirm"))) void update.current?.(true).catch(() => setRegistrationError(true));
      }} className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50">
        <RefreshCw size={16} />{text("updateAction")}
      </button>
      {!canUpdate && <span>{text("pending")}</span>}
    </div>}
    {!standalone && !hidden && <div className="pwa-install fixed z-[55] flex items-center overflow-hidden rounded-full border border-border bg-card text-card-foreground shadow-lg">
      <button data-testid="pwa-install" type="button" onClick={() => { void install(); }} className="flex min-h-11 items-center gap-2 py-2 pl-4 pr-3 text-sm font-medium">
        <Download size={17} />{text("install")}
      </button>
      <button type="button" aria-label={text("hide")} onClick={() => setHidden(true)} className="grid h-11 w-11 place-items-center border-l border-border"><X size={16} /></button>
    </div>}
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto bg-background">
        <DialogHeader>
          <DialogTitle>{text("title")}</DialogTitle>
          <DialogDescription>{text("description")}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 text-sm leading-relaxed">
          <p>{text("ios")}</p>
          <p className="text-muted-foreground">{text("safari")}</p>
          <p>{text("other")}</p>
          <p className="rounded-xl bg-secondary p-4">{text("offlineScope")}</p>
          {import.meta.env.DEV && <p className="text-muted-foreground">{text("dev")}</p>}
          <button type="button" onClick={() => setOpen(false)} className="min-h-11 w-full rounded-full bg-primary px-5 py-3 text-primary-foreground">{text("close")}</button>
        </div>
      </DialogContent>
    </Dialog>
  </>;
}
