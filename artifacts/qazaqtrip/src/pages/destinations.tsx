import { useMemo, useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { Search, SearchX, X } from "lucide-react";
import { CATEGORIES, PLACES, REGIONS, type Category, type RegionId } from "@/data/places";
import { useI18n, type DictKey } from "@/lib/i18n";
import { EmptyState, PageHeader, PlaceCard, useSeo, CAT_ICON } from "@/components/common";
import { cn } from "@/lib/utils";

type SortKey = "name" | "cheap" | "short";
const PRICE_CAPS = [0, 5000, 15000, 30000];

export default function Destinations() {
  const { t, tr, lang } = useI18n();
  const search = useSearch();
  const [, navigate] = useLocation();
  const params = new URLSearchParams(search);
  const [q, setQ] = useState(params.get("q") ?? "");
  const region = (params.get("region") as RegionId | null) ?? "all";
  const cat = (params.get("cat") as Category | null) ?? "all";
  const [sort, setSort] = useState<SortKey>("name");
  const [cap, setCap] = useState(0);
  useSeo(t("dest_title"), t("dest_sub"));

  useEffect(() => {
    setQ(new URLSearchParams(search).get("q") ?? "");
  }, [search]);

  const setParam = (k: string, v: string) => {
    const p = new URLSearchParams(search);
    if (v === "all" || !v) p.delete(k);
    else p.set(k, v);
    const s = p.toString();
    navigate(`/destinations${s ? `?${s}` : ""}`, { replace: true });
  };

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const r = PLACES.filter((p) => {
      if (region !== "all" && p.region !== region) return false;
      if (cat !== "all" && !p.categories.includes(cat)) return false;
      if (cap && p.cost > cap) return false;
      if (!needle) return true;
      const hay = [p.name.ru, p.name.kk, p.name.en, p.desc[lang], p.area[lang], REGIONS.find((x) => x.id === p.region)!.name[lang]].join(" ").toLowerCase();
      return hay.includes(needle);
    });
    return r.sort((a, b) => (sort === "cheap" ? a.cost - b.cost : sort === "short" ? a.hours - b.hours : a.name[lang].localeCompare(b.name[lang])));
  }, [q, region, cat, cap, sort, lang]);

  const hasFilters = region !== "all" || cat !== "all" || cap > 0 || q.trim();

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 md:px-6">
      <PageHeader eyebrow={`${PLACES.length} ${t("places_n")}`} title={t("dest_title")} sub={t("dest_sub")} />

      <div className="sticky top-16 z-30 -mx-4 mb-8 space-y-3 bg-background/90 px-4 py-3 backdrop-blur-xl md:mx-0 md:rounded-3xl md:border md:border-border md:px-5">
        <div className="flex flex-col gap-3 lg:flex-row">
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-input bg-card px-4">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              data-testid="input-search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("search_ph")}
              className="min-w-0 flex-1 bg-transparent py-2.5 outline-none"
            />
            {q && (
              <button onClick={() => { setQ(""); setParam("q", ""); }} aria-label={t("reset")} data-testid="button-clear-search">
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            )}
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:flex">
            <select data-testid="select-region" value={region} onChange={(e) => setParam("region", e.target.value)} className="min-w-0 flex-1 rounded-full border border-input bg-card px-4 py-2.5 text-sm">
              <option value="all">{t("all_regions")}</option>
              {REGIONS.map((r) => <option key={r.id} value={r.id}>{tr(r.name)}</option>)}
            </select>
            <select data-testid="select-price" value={cap} onChange={(e) => setCap(Number(e.target.value))} className="min-w-0 flex-1 rounded-full border border-input bg-card px-4 py-2.5 text-sm">
              {PRICE_CAPS.map((c) => <option key={c} value={c}>{c === 0 ? t("any_price") : `${t("max_cost")} ${c.toLocaleString("ru-RU")} ₸`}</option>)}
            </select>
            <select data-testid="select-sort" value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="col-span-2 min-w-0 flex-1 rounded-full border border-input bg-card px-4 py-2.5 text-sm sm:col-auto">
              <option value="name">{t("sort_name")}</option>
              <option value="cheap">{t("sort_cheap")}</option>
              <option value="short">{t("sort_short")}</option>
            </select>
          </div>
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {(["all", ...CATEGORIES] as const).map((c) => {
            const Icon = c === "all" ? null : CAT_ICON[c];
            return (
              <button
                key={c}
                data-testid={`button-cat-${c}`}
                onClick={() => setParam("cat", c)}
                className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm transition-all active:scale-95", cat === c ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/70")}
              >
                {Icon && <Icon className="h-3.5 w-3.5" />}
                {c === "all" ? t("all") : t(`cat_${c}` as DictKey)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mb-5 flex items-center justify-between text-sm text-muted-foreground">
        <span data-testid="text-found">{t("found")}: <span className="font-mono text-foreground">{list.length}</span></span>
        {hasFilters && (
          <button data-testid="button-reset" onClick={() => { setQ(""); setCap(0); navigate("/destinations", { replace: true }); }} className="text-primary hover:underline">{t("reset")}</button>
        )}
      </div>

      {list.length === 0 ? (
        <EmptyState icon={<SearchX className="h-6 w-6" />} title={t("nothing_found")} sub={t("nothing_found_sub")}>
          <button onClick={() => { setQ(""); setCap(0); navigate("/destinations", { replace: true }); }} className="rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground">{t("reset")}</button>
        </EmptyState>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p, i) => <PlaceCard key={p.id} p={p} index={i} />)}
        </div>
      )}
      <p className="mt-10 text-center text-xs text-muted-foreground">{t("price_disclaimer")}</p>
    </div>
  );
}
