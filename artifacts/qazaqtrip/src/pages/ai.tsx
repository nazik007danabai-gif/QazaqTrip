import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { ArrowUp, Info, RotateCcw, Sparkles, Trash2, AlertTriangle, Route as RouteIcon } from "lucide-react";
import { aiProvider, type AiMessage } from "@/lib/ai-service";
import { photo, placeById } from "@/data/places";
import { useI18n, type DictKey } from "@/lib/i18n";
import { chatStore, draftStore, useStore } from "@/lib/store";
import { Logo, useSeo } from "@/components/common";
import { toast } from "@/hooks/use-toast";

const QUICK: DictKey[] = ["q1", "q2", "q3", "q4"];

function inline(s: string): ReactNode[] {
  return s.split(/(\*\*[^*]+\*\*|_[^_]+_)/g).map((part, i) =>
    part.startsWith("**") ? <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong> : part.startsWith("_") && part.endsWith("_") && part.length > 2 ? <em key={i} className="text-xs not-italic text-muted-foreground">{part.slice(1, -1)}</em> : part,
  );
}
function RichText({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5 text-[15px] leading-relaxed">
      {lines.map((ln, i) =>
        ln.startsWith("- ") ? (
          <div key={i} className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /><span>{inline(ln.slice(2))}</span></div>
        ) : ln.trim() === "" ? <div key={i} className="h-1" /> : <p key={i}>{inline(ln)}</p>,
      )}
    </div>
  );
}

export default function AiPage() {
  const { t, tr, lang } = useI18n();
  useSeo(t("ai_title"), t("ai_teaser_sub"));
  const msgs = useStore(chatStore);
  const setMsgs = (value: AiMessage[]) => chatStore.set(value.slice(-40));
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [hint, setHint] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const search = useSearch();
  const [, navigate] = useLocation();
  const qParamDone = useRef(false);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs, busy]);

  const run = async (history: AiMessage[]) => {
    setBusy(true);
    setError(false);
    try {
      const reply = await aiProvider.reply(history, lang);
      if (!active.current) return;
      setMsgs([...history, reply]);
    } catch {
      if (active.current) setError(true);
    } finally {
      if (active.current) setBusy(false);
    }
  };

  const send = (text: string) => {
    const v = text.trim();
    if (!v) {
      setHint(t("empty_msg"));
      return;
    }
    if (busy) return;
    setHint("");
    const next = [...msgs, { id: Math.random().toString(36).slice(2), role: "user" as const, text: v.slice(0, 600) }];
    setMsgs(next);
    setInput("");
    void run(next);
  };
  const sendRef = useRef(send);
  sendRef.current = send;

  useEffect(() => {
    const q = new URLSearchParams(search).get("q") as DictKey | null;
    if (q && !qParamDone.current && QUICK.includes(q)) {
      qParamDone.current = true;
      sendRef.current(t(q));
      navigate("/ai", { replace: true });
    }
  }, [search, t, navigate]);

  const openPlan = (m: AiMessage) => {
    if (!m.plan) return;
    draftStore.set({ ...m.plan.input, name: "", plan: m.plan.days });
    toast({ title: t("added_route") });
    navigate("/routes");
  };

  return (
    <div className="mx-auto flex max-w-4xl flex-col px-4 pt-8 md:px-6">
      <div className="rise mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative"><Logo className="h-11 w-11" /><Sparkles className="absolute -right-1 -top-1 h-4 w-4 text-accent" /></div>
          <div>
            <h1 className="text-3xl font-semibold">{t("ai_title")}</h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-accent/25 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-primary" data-testid="badge-demo">demo</span>
          </div>
        </div>
        {msgs.length > 0 && (
          <button data-testid="button-clear-chat" onClick={() => { setMsgs([]); setError(false); }} className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-sm hover:border-destructive hover:text-destructive">
            <Trash2 className="h-4 w-4" /> <span className="hidden sm:inline">{t("clear_chat")}</span>
          </button>
        )}
      </div>

      <div className="mb-4 flex gap-2 rounded-2xl border border-accent/40 bg-accent/10 p-3 text-xs text-foreground/80" data-testid="text-demo-disclosure">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> {t("ai_demo")}
      </div>

      <div className="min-h-[45dvh] flex-1 space-y-5 rounded-[2rem] border border-card-border bg-card p-4 md:p-6" data-testid="chat-log">
        <div className="flex gap-3">
          <Logo className="h-8 w-8 shrink-0" />
          <div className="rounded-3xl rounded-tl-md bg-secondary/70 px-4 py-3"><RichText text={t("ai_hello")} /></div>
        </div>
        {msgs.map((m) =>
          m.role === "user" ? (
            <div key={m.id} className="rise flex justify-end">
              <div className="max-w-[85%] rounded-3xl rounded-tr-md bg-primary px-4 py-3 text-primary-foreground">{m.text}</div>
            </div>
          ) : (
            <div key={m.id} className="rise flex gap-3">
              <Logo className="h-8 w-8 shrink-0" />
              <div className="min-w-0 flex-1 space-y-3">
                <div className="rounded-3xl rounded-tl-md bg-secondary/70 px-4 py-3" data-testid={`text-ai-${m.id}`}><RichText text={m.text} /></div>
                {m.places && m.places.length > 0 && (
                  <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                    {[...new Set(m.places)].map((id) => {
                      const p = placeById(id);
                      if (!p) return null;
                      return (
                        <Link key={id} href={`/destinations/${id}`} className="group flex w-48 shrink-0 items-center gap-2 rounded-2xl border border-border bg-background p-1.5 pr-3 transition hover:border-primary">
                          <img src={photo(p.img)} alt="" className="h-11 w-11 rounded-xl object-cover" />
                          <span className="line-clamp-2 text-xs font-medium">{tr(p.name)}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
                {m.plan && (
                  <button data-testid={`button-open-plan-${m.id}`} onClick={() => openPlan(m)} className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground transition active:scale-95">
                    <RouteIcon className="h-4 w-4" /> {t("open_in_builder")}
                  </button>
                )}
              </div>
            </div>
          ),
        )}
        {busy && (
          <div className="flex items-center gap-3 text-sm text-muted-foreground" data-testid="status-thinking">
            <Logo className="h-8 w-8" />
            <div className="flex items-center gap-3 rounded-3xl bg-secondary/70 px-4 py-3"><span className="typing flex gap-1"><span /><span /><span /></span>{t("ai_thinking")}</div>
          </div>
        )}
        {error && (
          <div className="flex items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-3 text-sm" data-testid="status-ai-error">
            <AlertTriangle className="h-4 w-4 text-destructive" /> {t("ai_error")}
            <button data-testid="button-retry" onClick={() => run(msgs)} className="ml-auto inline-flex items-center gap-1 rounded-full bg-destructive px-3 py-1 text-destructive-foreground"><RotateCcw className="h-3.5 w-3.5" /> {t("retry")}</button>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="sticky bottom-3 mt-4 space-y-3">
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {QUICK.map((k) => (
            <button key={k} data-testid={`button-quick-${k}`} disabled={busy} onClick={() => send(t(k))} className="shrink-0 rounded-full border border-border bg-card px-4 py-2 text-sm transition hover:border-primary hover:text-primary disabled:opacity-50">
              {t(k)}
            </button>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-end gap-2 rounded-[1.75rem] border border-input bg-card p-2 shadow-lg focus-within:ring-2 focus-within:ring-ring/30">
          <textarea
            data-testid="input-chat"
            rows={1}
            value={input}
            onChange={(e) => { setInput(e.target.value); setHint(""); }}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
            placeholder={t("ai_ph")}
            className="max-h-32 min-h-[44px] flex-1 resize-none bg-transparent px-3 py-2.5 outline-none"
          />
          <button data-testid="button-send" disabled={busy} aria-label={t("send")} className="grid h-11 w-11 place-items-center rounded-full bg-primary text-primary-foreground transition hover:scale-105 active:scale-95 disabled:opacity-50">
            <ArrowUp className="h-5 w-5" />
          </button>
        </form>
        {hint && <p className="px-3 text-xs text-destructive">{hint}</p>}
      </div>
    </div>
  );
}
