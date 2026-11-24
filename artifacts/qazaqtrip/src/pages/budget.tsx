import { useEffect, useState } from "react";
import { Bus, BedDouble, Utensils, Ticket, ShoppingBag, Users, Save, Trash2, FolderOpen, Route as RouteIcon, Wallet } from "lucide-react";
import { useI18n, fmtKzt, type DictKey } from "@/lib/i18n";
import { budgetPrefillStore, budgetStore, draftStore, uid, useStore } from "@/lib/store";
import { estimateTrip } from "@/lib/planner";
import { regionById } from "@/data/places";
import { EmptyState, PageHeader, useSeo } from "@/components/common";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

type Field = "transport" | "lodging" | "food" | "tickets" | "extras";
const FIELDS: { k: Field; icon: typeof Bus; color: string }[] = [
  { k: "transport", icon: Bus, color: "hsl(158 42% 24%)" },
  { k: "lodging", icon: BedDouble, color: "hsl(34 62% 58%)" },
  { k: "food", icon: Utensils, color: "hsl(186 38% 40%)" },
  { k: "tickets", icon: Ticket, color: "hsl(20 48% 50%)" },
  { k: "extras", icon: ShoppingBag, color: "hsl(80 22% 45%)" },
];
type Vals = Record<Field | "travelers" | "name", string>;
const EMPTY: Vals = { name: "", transport: "15000", lodging: "30000", food: "20000", tickets: "10000", extras: "5000", travelers: "2" };

export default function BudgetPage() {
  const { t, tr, lang } = useI18n();
  useSeo(t("budget_title"), t("budget_sub"));
  const trips = useStore(budgetStore);
  const prefill = useStore(budgetPrefillStore);
  const draft = useStore(draftStore);
  const [v, setV] = useState<Vals>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    if (prefill) {
      setV({ name: prefill.name, transport: String(Math.round(prefill.transport)), lodging: String(Math.round(prefill.lodging)), food: String(Math.round(prefill.food)), tickets: String(Math.round(prefill.tickets)), extras: "0", travelers: String(prefill.travelers) });
      setEditingId(null);
      budgetPrefillStore.set(null);
    }
  }, [prefill]);

  const num = (k: keyof Vals) => Number(v[k]);
  const errs: Partial<Record<keyof Vals, string>> = {};
  FIELDS.forEach(({ k }) => {
    if (v[k].trim() === "" || !Number.isFinite(num(k)) || num(k) < 0) errs[k] = t("nonneg");
  });
  if (!Number.isInteger(num("travelers")) || num("travelers") < 1) errs.travelers = t("min_one");
  const valid = Object.keys(errs).length === 0;
  const total = FIELDS.reduce((s, { k }) => s + (Number.isFinite(num(k)) && num(k) > 0 ? num(k) : 0), 0);
  const people = Math.max(1, Number.isFinite(num("travelers")) ? Math.floor(num("travelers")) : 1);

  const save = () => {
    if (!valid) { toast({ title: t("fix_errors"), variant: "destructive" }); return; }
    const name = v.name.trim() || `${t("budget_title")} ${new Date().toLocaleDateString(lang === "en" ? "en-GB" : "ru-RU")}`;
    const data = { name, transport: num("transport"), lodging: num("lodging"), food: num("food"), tickets: num("tickets"), extras: num("extras"), travelers: people };
    if (editingId) budgetStore.set((s) => s.map((x) => (x.id === editingId ? { ...x, ...data } : x)));
    else {
      const id = uid();
      budgetStore.set((s) => [{ id, createdAt: Date.now(), ...data }, ...s]);
      setEditingId(id);
    }
    setV((x) => ({ ...x, name }));
    toast({ title: t("saved_ok"), description: name });
  };

  const fromDraft = () => {
    if (!draft) return;
    const e = estimateTrip(draft.region, draft.plan.length, draft.travelers, draft.plan);
    setV({ name: draft.name || tr(regionById(draft.region)!.name), transport: String(e.transport), lodging: String(e.lodging), food: String(e.food), tickets: String(e.tickets), extras: "0", travelers: String(draft.travelers) });
    setEditingId(null);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 md:px-6">
      <PageHeader eyebrow="₸" title={t("budget_title")} sub={t("budget_sub")}>
        {draft && (
          <button data-testid="button-from-draft" onClick={fromDraft} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 text-sm hover:border-primary">
            <RouteIcon className="h-4 w-4" /> {t("from_route")}
          </button>
        )}
      </PageHeader>

      <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
        <form onSubmit={(e) => { e.preventDefault(); save(); }} className="space-y-4 rounded-[2rem] border border-card-border bg-card p-6 md:p-8">
          <label className="block text-sm font-medium">
            {t("trip_name")}
            <input data-testid="input-trip-name" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} placeholder={t("trip_name")} className="mt-1.5 w-full rounded-xl border border-input bg-background px-3 py-2.5" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map(({ k, icon: Icon, color }) => (
              <label key={k} className="block text-sm font-medium">
                <span className="inline-flex items-center gap-2"><Icon className="h-4 w-4" style={{ color }} />{t(k as DictKey)}</span>
                <div className={cn("mt-1.5 flex items-center rounded-xl border bg-background pr-3", errs[k] ? "border-destructive" : "border-input")}>
                  <input data-testid={`input-${k}`} type="number" min={0} step={500} inputMode="numeric" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} className="w-full bg-transparent px-3 py-2.5 font-mono outline-none" />
                  <span className="text-muted-foreground">₸</span>
                </div>
                {errs[k] && <span className="text-xs text-destructive">{errs[k]}</span>}
              </label>
            ))}
            <label className="block text-sm font-medium">
              <span className="inline-flex items-center gap-2"><Users className="h-4 w-4 text-primary" />{t("travelers")}</span>
              <input data-testid="input-travelers" type="number" min={1} step={1} value={v.travelers} onChange={(e) => setV({ ...v, travelers: e.target.value })} className={cn("mt-1.5 w-full rounded-xl border bg-background px-3 py-2.5 font-mono", errs.travelers ? "border-destructive" : "border-input")} />
              {errs.travelers && <span className="text-xs text-destructive">{errs.travelers}</span>}
            </label>
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            <button data-testid="button-save-trip" className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground active:scale-95"><Save className="h-4 w-4" />{editingId ? t("update_route") : t("save_trip")}</button>
            <button type="button" data-testid="button-reset-budget" onClick={() => { setV(EMPTY); setEditingId(null); }} className="rounded-full border border-border px-5 py-3 text-sm">{t("new_route")}</button>
          </div>
          <p className="text-xs text-muted-foreground">{t("price_disclaimer")}</p>
        </form>

        <aside className="h-fit space-y-5 rounded-[2rem] bg-primary p-6 text-primary-foreground md:p-8 lg:sticky lg:top-24">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-accent">{t("total")}</div>
            <div className="font-mono text-4xl md:text-5xl" data-testid="text-total">{fmtKzt(total, lang)}</div>
          </div>
          <div className="flex h-3 overflow-hidden rounded-full bg-primary-foreground/10">
            {FIELDS.map(({ k, color }) => {
              const val = Math.max(0, num(k) || 0);
              return <div key={k} className="h-full transition-all duration-500" style={{ width: total ? `${(val / total) * 100}%` : "0%", background: k === "transport" ? "hsl(150 40% 55%)" : color }} />;
            })}
          </div>
          <ul className="space-y-2 text-sm">
            {FIELDS.map(({ k }) => {
              const val = Math.max(0, num(k) || 0);
              return (
                <li key={k} className="flex justify-between">
                  <span className="text-primary-foreground/70">{t(k as DictKey)}</span>
                  <span className="font-mono">{fmtKzt(val, lang)} <span className="text-primary-foreground/50">{total ? `${((val / total) * 100).toFixed(1)}%` : ""}</span></span>
                </li>
              );
            })}
          </ul>
          <div className="rounded-2xl bg-primary-foreground/10 p-4">
            <div className="text-xs text-primary-foreground/70">{t("per_person_total")} · {people} {t("people_short")}</div>
            <div className="font-mono text-2xl text-accent" data-testid="text-per-person">{valid ? fmtKzt(total / people, lang) : "—"}</div>
          </div>
        </aside>
      </div>

      <section className="mt-16">
        <h2 className="mb-6 text-3xl font-semibold">{t("saved_trips")}</h2>
        {trips.length === 0 ? (
          <EmptyState icon={<Wallet className="h-6 w-6" />} title={t("no_trips")} sub={t("budget_sub")} />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {trips.map((tp) => {
              const tot = tp.transport + tp.lodging + tp.food + tp.tickets + tp.extras;
              return (
                <div key={tp.id} className={cn("flex items-center gap-4 rounded-2xl border bg-card p-4 transition", editingId === tp.id ? "border-primary" : "border-card-border")} data-testid={`card-trip-${tp.id}`}>
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-secondary text-primary"><Wallet className="h-5 w-5" /></div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{tp.name}</div>
                    <div className="font-mono text-xs text-muted-foreground">{fmtKzt(tot, lang)} · {fmtKzt(tot / tp.travelers, lang)} / {t("people_short")}</div>
                  </div>
                  <button data-testid={`button-load-trip-${tp.id}`} onClick={() => { setV({ name: tp.name, transport: String(tp.transport), lodging: String(tp.lodging), food: String(tp.food), tickets: String(tp.tickets), extras: String(tp.extras), travelers: String(tp.travelers) }); setEditingId(tp.id); window.scrollTo({ top: 0, behavior: "smooth" }); }} aria-label={t("load")} className="grid h-9 w-9 place-items-center rounded-full border border-border hover:border-primary"><FolderOpen className="h-4 w-4" /></button>
                  <button data-testid={`button-delete-trip-${tp.id}`} onClick={() => { budgetStore.set((s) => s.filter((x) => x.id !== tp.id)); if (editingId === tp.id) setEditingId(null); toast({ title: t("deleted_ok") }); }} aria-label={t("delete")} className="grid h-9 w-9 place-items-center rounded-full border border-border hover:border-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
