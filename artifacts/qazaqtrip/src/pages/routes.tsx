import { useEffect, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { ArrowDown, ArrowUp, CalendarRange, Coffee, Pencil, Plus, Route as RouteIcon, Save, Trash2, Wand2, X, Users, Wallet } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { CATEGORIES, PLACES, REGIONS, photo, placeById, regionById, type Category, type RegionId } from "@/data/places";
import { fmtKzt, useI18n, type DictKey } from "@/lib/i18n";
import { budgetPrefillStore, draftStore, profileStore, routesStore, uid, useStore, type Draft, type DayPlan } from "@/lib/store";
import { estimateTrip, generatePlan } from "@/lib/planner";
import { CAT_ICON, EmptyState, PageHeader, useSeo } from "@/components/common";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const DAY_OPTIONS = [1, 2, 3, 7];

function Builder() {
  const { t, tr, lang } = useI18n();
  const draft = useStore(draftStore);
  const profile = useStore(profileStore);
  const [, navigate] = useLocation();
  const [region, setRegion] = useState<RegionId>(draft?.region ?? profile.homeRegion);
  const [days, setDays] = useState(draft?.days && DAY_OPTIONS.includes(draft.days) ? draft.days : 2);
  const [budget, setBudget] = useState(String(draft?.budget ?? 60000));
  const [travelers, setTravelers] = useState(String(draft?.travelers ?? 2));
  const [interests, setInterests] = useState<Category[]>(draft?.interests ?? ["nature"]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [name, setName] = useState(draft?.name ?? "");
  const [addFor, setAddFor] = useState<number | null>(null);
  const [overBudget, setOverBudget] = useState(false);

  useEffect(() => {
    if (draft) {
      setRegion(draft.region);
      setName(draft.name);
      setBudget(String(draft.budget));
      setTravelers(String(draft.travelers));
      setInterests(draft.interests);
    }
    // sync when a draft is replaced (e.g. editing a saved route)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft?.editingId, draft?.region]);

  const validate = () => {
    const e: Record<string, string> = {};
    const b = Number(budget);
    const tr2 = Number(travelers);
    if (!Number.isFinite(b) || b < 0 || budget.trim() === "") e.budget = t("nonneg");
    if (!Number.isInteger(tr2) || tr2 < 1) e.travelers = t("min_one");
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const generate = () => {
    if (!validate()) return;
    const input = { region, days, budget: Number(budget), travelers: Number(travelers), interests };
    const res = generatePlan(input);
    setOverBudget(res.overBudget);
    const r = regionById(region)!;
    const autoName = name.trim() || `${tr(r.name)} · ${days} ${t("days").toLowerCase()}`;
    setName(autoName);
    draftStore.set({ ...input, name: autoName, plan: res.plan, editingId: draft?.editingId });
  };

  const patchPlan = (fn: (plan: DayPlan[]) => DayPlan[]) => {
    if (!draft) return;
    const plan = fn(draft.plan.map((d) => ({ stops: [...d.stops] })));
    draftStore.set({ ...draft, plan, days: plan.length });
  };

  const save = () => {
    if (!draft) return;
    if (!name.trim()) {
      setErrors((e) => ({ ...e, name: t("name_required") }));
      return;
    }
    if (!validate()) return;
    const data = { ...draft, name: name.trim(), budget: Number(budget), travelers: Number(travelers) };
    if (draft.editingId) {
      const { editingId, ...clean } = data;
      routesStore.set((rs) => rs.map((r) => (r.id === editingId ? { ...r, ...clean } : r)));
    } else {
      const id = uid();
      const { editingId: _omit, ...clean } = data;
      void _omit;
      routesStore.set((rs) => [{ ...clean, id, createdAt: Date.now() }, ...rs]);
    }
    draftStore.set(null);
    setName("");
    toast({ title: t("saved_ok"), description: data.name });
    navigate("/routes?tab=saved");
  };

  const est = draft ? estimateTrip(draft.region, draft.plan.length, Number(travelers) || 1, draft.plan) : null;
  const budgetNum = Number(budget) || 0;
  const draftRegion = draft ? regionById(draft.region)! : null;

  return (
    <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
      {/* FORM */}
      <form
        onSubmit={(e) => { e.preventDefault(); generate(); }}
        className="h-fit space-y-5 rounded-[2rem] border border-card-border bg-card p-6 lg:sticky lg:top-24"
      >
        <label className="block text-sm font-medium">
          {t("city_region")}
          <select data-testid="select-route-region" value={region} onChange={(e) => setRegion(e.target.value as RegionId)} className="mt-1.5 w-full rounded-xl border border-input bg-background px-3 py-2.5">
            {REGIONS.map((r) => <option key={r.id} value={r.id}>{tr(r.name)}</option>)}
          </select>
        </label>
        <div className="text-sm font-medium">
          {t("days")}
          <div className="mt-1.5 grid grid-cols-4 gap-1 rounded-xl bg-secondary p-1">
            {DAY_OPTIONS.map((d) => (
              <button type="button" key={d} data-testid={`button-days-${d}`} onClick={() => setDays(d)} className={cn("rounded-lg py-2 font-mono text-sm transition-all", days === d ? "bg-primary text-primary-foreground shadow" : "hover:bg-background/60")}>{d}</button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm font-medium">
            {t("budget_kzt")}
            <input data-testid="input-route-budget" type="number" min={0} step={1000} value={budget} onChange={(e) => setBudget(e.target.value)} className={cn("mt-1.5 w-full rounded-xl border bg-background px-3 py-2.5 font-mono", errors.budget ? "border-destructive" : "border-input")} />
            {errors.budget && <span className="text-xs text-destructive">{errors.budget}</span>}
          </label>
          <label className="block text-sm font-medium">
            {t("travelers")}
            <input data-testid="input-route-travelers" type="number" min={1} step={1} value={travelers} onChange={(e) => setTravelers(e.target.value)} className={cn("mt-1.5 w-full rounded-xl border bg-background px-3 py-2.5 font-mono", errors.travelers ? "border-destructive" : "border-input")} />
            {errors.travelers && <span className="text-xs text-destructive">{errors.travelers}</span>}
          </label>
        </div>
        <div className="text-sm font-medium">
          {t("interests")}
          <div className="mt-1.5 flex flex-wrap gap-2">
            {CATEGORIES.map((c) => {
              const on = interests.includes(c);
              const Icon = CAT_ICON[c];
              return (
                <button type="button" key={c} data-testid={`button-interest-${c}`} onClick={() => setInterests((s) => (on ? s.filter((x) => x !== c) : [...s, c]))} className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-all active:scale-95", on ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary")}>
                  <Icon className="h-3.5 w-3.5" /> {t(`cat_${c}` as DictKey)}
                </button>
              );
            })}
          </div>
        </div>
        <button data-testid="button-generate" className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent py-3 font-medium text-accent-foreground transition hover:brightness-105 active:scale-[0.98]">
          <Wand2 className="h-4 w-4" /> {draft ? t("regenerate") : t("generate")}
        </button>
        <p className="text-xs text-muted-foreground">{t("price_disclaimer")}</p>
      </form>

      {/* DRAFT */}
      <div>
        {!draft ? (
          <EmptyState icon={<RouteIcon className="h-6 w-6" />} title={t("draft_empty")} sub={t("draft_empty_sub")}>
            <Link href="/destinations" className="rounded-full border border-border px-5 py-2.5 text-sm">{t("browse")}</Link>
            <Link href="/ai?q=q3" className="rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground">{t("cta_ai")}</Link>
          </EmptyState>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col gap-3 rounded-[2rem] bg-primary p-6 text-primary-foreground md:flex-row md:items-end">
              <label className="flex-1 text-xs uppercase tracking-[0.2em] text-accent">
                {draft.editingId ? t("editing") : t("route_name")}
                <input data-testid="input-route-name" value={name} onChange={(e) => { setName(e.target.value); setErrors((x) => ({ ...x, name: "" })); }} placeholder={t("route_name")} className="mt-2 block w-full border-b border-primary-foreground/30 bg-transparent pb-1 font-display text-3xl normal-case tracking-normal text-primary-foreground outline-none placeholder:text-primary-foreground/40 focus:border-accent" />
                {errors.name && <span className="mt-1 block text-xs normal-case tracking-normal text-[hsl(10_80%_75%)]">{errors.name}</span>}
              </label>
              <div className="flex gap-2">
                <button data-testid="button-clear-draft" onClick={() => { draftStore.set(null); setName(""); }} className="rounded-full border border-primary-foreground/30 px-4 py-2.5 text-sm hover:bg-primary-foreground/10">{t("clear_draft")}</button>
                <button data-testid="button-save-route" onClick={save} className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground transition active:scale-95">
                  <Save className="h-4 w-4" /> {draft.editingId ? t("update_route") : t("save_route")}
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-secondary px-3 py-1">{tr(draftRegion!.name)}</span>
              <span className="rounded-full bg-secondary px-3 py-1 font-mono">{draft.plan.length} {t("days").toLowerCase()}</span>
              <span className="rounded-full bg-secondary px-3 py-1 font-mono">{draft.plan.flatMap((d) => d.stops).length} {t("stops")}</span>
            </div>

            <ol className="relative space-y-6 border-l-2 border-dashed border-accent/50 pl-6 md:pl-8">
              {draft.plan.map((day, di) => (
                <li key={di} className="relative" data-testid={`day-${di + 1}`}>
                  <span className="absolute -left-[39px] top-1 grid h-7 w-7 place-items-center rounded-full bg-accent font-mono text-xs text-accent-foreground md:-left-[47px]">{di + 1}</span>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-2xl font-semibold">{t("day")} {di + 1}</h3>
                    <div className="flex gap-1">
                      <button data-testid={`button-add-stop-${di}`} onClick={() => setAddFor(addFor === di ? null : di)} className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-xs hover:border-primary"><Plus className="h-3.5 w-3.5" />{t("add_stop")}</button>
                      {draft.plan.length > 1 && (
                        <button data-testid={`button-remove-day-${di}`} aria-label={t("remove_day")} title={t("remove_day")} onClick={() => patchPlan((p) => p.filter((_, i) => i !== di))} className="grid h-8 w-8 place-items-center rounded-full border border-border hover:border-destructive hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                      )}
                    </div>
                  </div>
                  {addFor === di && (
                    <div className="rise mb-3 rounded-2xl border border-border bg-card p-3">
                      <div className="mb-2 text-xs text-muted-foreground">{t("choose_place")}</div>
                      <div className="no-scrollbar flex max-h-64 flex-col gap-1 overflow-y-auto">
                        {[...PLACES].sort((a, b) => Number(b.region === draft.region) - Number(a.region === draft.region)).map((p, i, arr) => {
                          const used = draft.plan.some((d) => d.stops.includes(p.id));
                          const firstOther = p.region !== draft.region && (i === 0 || arr[i - 1].region === draft.region);
                          return (
                            <div key={p.id}>
                              {firstOther && <div className="mt-2 border-t border-border pt-2 text-[11px] uppercase tracking-wider text-muted-foreground">{t("other_regions")}</div>}
                              <button disabled={used} data-testid={`button-pick-${p.id}`} onClick={() => { patchPlan((plan) => { plan[di].stops.push(p.id); return plan; }); setAddFor(null); }} className="flex w-full items-center gap-3 rounded-xl p-1.5 text-left text-sm hover:bg-secondary disabled:opacity-40">
                                <img src={photo(p.img)} alt="" className="h-9 w-9 rounded-lg object-cover" />
                                <span className="flex-1">{tr(p.name)}</span>
                                <span className="font-mono text-xs text-muted-foreground">{p.cost ? `~${fmtKzt(p.cost, lang)}` : t("free")}</span>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  {day.stops.length === 0 ? (
                    <div className="flex gap-3 rounded-2xl bg-secondary/60 p-4 text-sm">
                      <Coffee className="h-5 w-5 shrink-0 text-primary" />
                      <div>
                        <div className="font-medium">{t("free_day")}</div>
                        <div className="text-muted-foreground">{tr(draftRegion!.freeDay)}</div>
                        <div className="mt-1 text-xs text-muted-foreground">{t("free_explore")}</div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {day.stops.map((id, si) => {
                        const p = placeById(id);
                        if (!p) return null;
                        return (
                          <div key={id} className="rise group flex gap-4 overflow-hidden rounded-2xl border border-card-border bg-card p-3" data-testid={`stop-${id}`}>
                            <img src={photo(p.img)} alt={tr(p.name)} className="h-24 w-24 shrink-0 rounded-xl object-cover md:h-28 md:w-36" />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <Link href={`/destinations/${p.id}`} className="font-display text-lg font-semibold leading-tight hover:text-primary">{tr(p.name)}</Link>
                                <div className="flex shrink-0 gap-1 opacity-100 md:opacity-0 md:transition md:group-hover:opacity-100">
                                  <button aria-label={t("move_up")} disabled={si === 0} onClick={() => patchPlan((plan) => { const s = plan[di].stops; [s[si - 1], s[si]] = [s[si], s[si - 1]]; return plan; })} className="grid h-7 w-7 place-items-center rounded-full hover:bg-secondary disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
                                  <button aria-label={t("move_down")} disabled={si === day.stops.length - 1} onClick={() => patchPlan((plan) => { const s = plan[di].stops; [s[si + 1], s[si]] = [s[si], s[si + 1]]; return plan; })} className="grid h-7 w-7 place-items-center rounded-full hover:bg-secondary disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
                                  <button data-testid={`button-remove-stop-${id}`} aria-label={t("remove")} onClick={() => patchPlan((plan) => { plan[di].stops.splice(si, 1); return plan; })} className="grid h-7 w-7 place-items-center rounded-full hover:bg-destructive/10 hover:text-destructive"><X className="h-4 w-4" /></button>
                                </div>
                              </div>
                              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{tr(p.desc)}</p>
                              <div className="mt-2 flex flex-wrap gap-3 text-xs">
                                <span className="text-muted-foreground">{t("duration")}: <b className="font-medium text-foreground">{p.hours >= 6 ? t("full_day") : `${p.hours} ${t("hours")}`}</b></span>
                                <span className="text-muted-foreground">{t("est_price")}: <b className="font-mono font-medium text-foreground">{p.cost ? `~${fmtKzt(p.cost, lang)}` : t("free")}</b></span>
                                {p.region !== draft.region && <span className="rounded-full bg-accent/20 px-2 text-primary">{tr(regionById(p.region)!.name)}</span>}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </li>
              ))}
            </ol>
            <button data-testid="button-add-day" onClick={() => patchPlan((p) => [...p, { stops: [] }])} className="ml-6 inline-flex items-center gap-1.5 rounded-full border border-dashed border-primary px-4 py-2 text-sm text-primary hover:bg-primary/5 md:ml-8"><Plus className="h-4 w-4" />{t("add_day")}</button>

            {est && (
              <div className="rounded-[2rem] border border-card-border bg-card p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-2xl font-semibold">{t("estimate")}</h3>
                  <span className={cn("rounded-full px-3 py-1 text-xs", est.total > budgetNum ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary")} data-testid="status-budget">
                    {est.total > budgetNum ? `${fmtKzt(est.total - budgetNum, lang)} +` : t("within_budget")}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                  {([["transport", est.transport], ["lodging", est.lodging], ["food", est.food], ["tickets", est.tickets]] as [DictKey, number][]).map(([k, v]) => (
                    <div key={k} className="rounded-2xl bg-secondary/60 p-3">
                      <div className="text-xs text-muted-foreground">{t(k)}</div>
                      <div className="font-mono">{fmtKzt(v, lang)}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-border pt-4">
                  <div>
                    <div className="text-xs text-muted-foreground">{t("total")}</div>
                    <div className="font-mono text-3xl text-primary" data-testid="text-route-total">{fmtKzt(est.total, lang)}</div>
                    <div className="text-xs text-muted-foreground">{fmtKzt(est.perPerson, lang)} {t("per_person")}</div>
                  </div>
                  <button
                    data-testid="button-to-budget"
                    onClick={() => {
                      budgetPrefillStore.set({ name: name || tr(draftRegion!.name), transport: est.transport, lodging: est.lodging, food: est.food, tickets: est.tickets, travelers: Number(travelers) || 1 });
                      navigate("/budget");
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm hover:border-primary"
                  >
                    <Wallet className="h-4 w-4" /> {t("open_budget_calc")}
                  </button>
                </div>
                {(overBudget || est.total > budgetNum) && <p className="mt-3 text-xs text-destructive">{t("over_budget")}</p>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Saved() {
  const { t, tr, lang } = useI18n();
  const routes = useStore(routesStore);
  const [, navigate] = useLocation();
  const [del, setDel] = useState<string | null>(null);

  const edit = (id: string) => {
    const r = routes.find((x) => x.id === id);
    if (!r) return;
    const d: Draft = { name: r.name, region: r.region, days: r.days, budget: r.budget, travelers: r.travelers, interests: r.interests, plan: r.plan.map((x) => ({ stops: [...x.stops] })), editingId: r.id };
    draftStore.set(d);
    navigate("/routes");
  };

  if (!routes.length)
    return (
      <EmptyState icon={<CalendarRange className="h-6 w-6" />} title={t("saved_empty")} sub={t("saved_empty_sub")}>
        <Link href="/routes" className="rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground">{t("new_route")}</Link>
      </EmptyState>
    );

  return (
    <>
      <div className="grid gap-5 md:grid-cols-2">
        {routes.map((r, i) => {
          const stops = r.plan.flatMap((d) => d.stops);
          const cover = placeById(stops[0] ?? "")?.img ?? regionById(r.region)!.img;
          const est = estimateTrip(r.region, r.plan.length, r.travelers, r.plan);
          return (
            <article key={r.id} className="rise group overflow-hidden rounded-[2rem] border border-card-border bg-card" style={{ animationDelay: `${i * 60}ms` }} data-testid={`card-route-${r.id}`}>
              <div className="relative h-44 overflow-hidden">
                <img src={photo(cover)} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-[hsl(160_45%_8%/0.8)] to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 text-[hsl(42_40%_97%)]">
                  <div className="text-xs opacity-80">{tr(regionById(r.region)!.name)}</div>
                  <h3 className="font-display text-2xl font-semibold" data-testid={`text-route-name-${r.id}`}>{r.name}</h3>
                </div>
              </div>
              <div className="space-y-3 p-5">
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1"><CalendarRange className="h-3 w-3" />{r.plan.length} {t("days").toLowerCase()}</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1"><Users className="h-3 w-3" />{r.travelers} {t("people_short")}</span>
                  <span className="rounded-full bg-secondary px-2.5 py-1 font-mono">~{fmtKzt(est.total, lang)}</span>
                </div>
                <p className="line-clamp-2 text-sm text-muted-foreground">{stops.map((id) => placeById(id) ? tr(placeById(id)!.name) : "").filter(Boolean).join(" → ") || t("free_day")}</p>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-muted-foreground">{t("created")} {new Date(r.createdAt).toLocaleDateString(lang === "en" ? "en-GB" : "ru-RU")}</span>
                  <div className="flex gap-2">
                    <button data-testid={`button-edit-route-${r.id}`} onClick={() => edit(r.id)} className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground active:scale-95"><Pencil className="h-3.5 w-3.5" />{t("edit")}</button>
                    <button data-testid={`button-delete-route-${r.id}`} onClick={() => setDel(r.id)} aria-label={t("delete")} className="grid h-9 w-9 place-items-center rounded-full border border-border hover:border-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <AlertDialog open={!!del} onOpenChange={(o) => !o && setDel(null)}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>{t("confirm_delete")}</AlertDialogTitle>
            <AlertDialogDescription>{t("confirm_delete_sub")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction data-testid="button-confirm-delete" className="rounded-full bg-destructive text-destructive-foreground" onClick={() => {
              routesStore.set((rs) => rs.filter((x) => x.id !== del));
              const d = draftStore.get();
              if (d?.editingId === del) draftStore.set({ ...d, editingId: undefined });
              setDel(null);
              toast({ title: t("deleted_ok") });
            }}>{t("delete")}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export default function RoutesPage() {
  const { t } = useI18n();
  useSeo(t("routes_title"), t("routes_sub"));
  const [, navigate] = useLocation();
  const search = useSearch();
  const routes = useStore(routesStore);
  const tab = new URLSearchParams(search).get("tab") === "saved" ? "saved" : "builder";
  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 md:px-6">
      <PageHeader eyebrow="QazaqTrip" title={t("routes_title")} sub={t("routes_sub")}>
        <div className="inline-flex rounded-full bg-secondary p-1">
          {(["builder", "saved"] as const).map((k) => (
            <button key={k} data-testid={`tab-${k}`} onClick={() => navigate(k === "saved" ? "/routes?tab=saved" : "/routes")} className={cn("rounded-full px-5 py-2 text-sm transition-all", tab === k ? "bg-primary text-primary-foreground shadow" : "")}>
              {t(k)}{k === "saved" && routes.length > 0 && <span className="ml-1.5 font-mono text-xs opacity-70">{routes.length}</span>}
            </button>
          ))}
        </div>
      </PageHeader>
      {tab === "builder" ? <Builder /> : <Saved />}
    </div>
  );
}
