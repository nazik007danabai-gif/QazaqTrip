import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowRight, Search, Sparkles, Map as MapIcon, Wallet, ArrowUpRight } from "lucide-react";
import { CATEGORIES, PLACES, REGIONS, photo } from "@/data/places";
import { useI18n, type DictKey } from "@/lib/i18n";
import { CAT_COLOR, CAT_ICON, PlaceCard, useSeo } from "@/components/common";

export default function Home() {
  const { t, tr } = useI18n();
  const [, navigate] = useLocation();
  const [q, setQ] = useState("");
  useSeo(t("hero_title"), t("hero_sub"));
  const month = new Date().getMonth() + 1;
  const now = PLACES.filter((p) => p.months.includes(month) && p.months.length < 12).slice(0, 4);
  const nowList = now.length ? now : PLACES.filter((p) => p.months.length === 12).slice(0, 4);

  return (
    <div>
      {/* HERO */}
      <section className="px-3 pt-2 md:px-6">
        <div className="relative mx-auto min-h-[86dvh] max-w-[1400px] overflow-hidden rounded-[2rem] md:rounded-[2.5rem]">
          <img src={photo("charyn.jpg")} alt={tr(PLACES[0].name)} className="kenburns absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,hsl(160_45%_10%/0.25)_0%,hsl(160_45%_10%/0.15)_35%,hsl(160_45%_8%/0.85)_100%)]" />
          <div className="relative flex min-h-[86dvh] flex-col justify-end p-6 text-[hsl(42_40%_97%)] md:p-14">
            <div className="rise mb-5 inline-flex w-fit items-center gap-2 rounded-full bg-[hsl(42_40%_97%/0.15)] px-3 py-1.5 text-xs backdrop-blur" style={{ animationDelay: "100ms" }}>
              <span className="h-1.5 w-1.5 rounded-full bg-accent" /> {tr(PLACES[0].name)} · {tr(PLACES[0].area)}
            </div>
            <h1 className="rise max-w-4xl text-[2.6rem] font-semibold leading-[1.02] md:text-7xl lg:text-[5.4rem]" style={{ animationDelay: "200ms" }} data-testid="text-hero-title">
              {t("hero_title")}
            </h1>
            <p className="rise mt-5 max-w-2xl text-base text-[hsl(42_40%_97%/0.85)] md:text-lg" style={{ animationDelay: "320ms" }}>
              {t("hero_sub")}
            </p>
            <div className="rise mt-8 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "440ms" }}>
              <Link href="/destinations" data-testid="link-cta-find" className="group inline-flex items-center justify-center gap-2 rounded-full bg-accent px-7 py-3.5 font-medium text-accent-foreground transition hover:brightness-105 active:scale-[0.98]">
                {t("cta_find")} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="/ai?q=q3" data-testid="link-cta-ai" className="inline-flex items-center justify-center gap-2 rounded-full border border-[hsl(42_40%_97%/0.4)] bg-[hsl(42_40%_97%/0.1)] px-7 py-3.5 font-medium backdrop-blur transition hover:bg-[hsl(42_40%_97%/0.2)] active:scale-[0.98]">
                <Sparkles className="h-4 w-4" /> {t("cta_ai")}
              </Link>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                navigate(`/destinations${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
              }}
              className="rise mt-8 flex w-full max-w-xl items-center gap-2 rounded-full bg-[hsl(42_40%_97%)] p-1.5 pl-5 text-foreground shadow-xl"
              style={{ animationDelay: "560ms" }}
            >
              <Search className="h-4 w-4 text-muted-foreground" />
              <input data-testid="input-hero-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search_ph")} className="min-w-0 flex-1 bg-transparent py-2 outline-none" />
              <button data-testid="button-hero-search" className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">{t("search")}</button>
            </form>
          </div>
        </div>
      </section>

      {/* POPULAR REGIONS */}
      <section className="mx-auto mt-24 max-w-7xl px-4 md:px-6">
        <div className="mb-10 flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">01</div>
            <h2 className="text-4xl font-semibold md:text-5xl">{t("popular")}</h2>
            <p className="mt-3 max-w-lg text-muted-foreground">{t("popular_sub")}</p>
          </div>
          <Link href="/destinations" className="group inline-flex items-center gap-1 text-sm font-medium text-primary">{t("dest_title")} <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></Link>
        </div>
        <div className="grid auto-rows-[220px] grid-cols-2 gap-3 md:auto-rows-[260px] md:grid-cols-4 md:gap-4">
          {REGIONS.map((r, i) => {
            const n = PLACES.filter((p) => p.region === r.id).length;
            const span = i === 0 ? "col-span-2 row-span-2" : i === 3 ? "md:col-span-2" : "";
            return (
              <Link key={r.id} href={`/destinations?region=${r.id}`} data-testid={`link-region-${r.id}`} className={`group relative overflow-hidden rounded-3xl ${span}`}>
                <img src={photo(r.img)} alt={tr(r.name)} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-[hsl(160_45%_8%/0.85)] via-[hsl(160_45%_8%/0.1)] to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-[hsl(42_40%_97%)]">
                  <div className="font-mono text-[11px] opacity-70">{n} {t("places_n")}</div>
                  <div className={`font-display font-semibold ${i === 0 ? "text-4xl md:text-5xl" : "text-2xl"}`}>{tr(r.name)}</div>
                  <div className={`mt-1 text-sm opacity-80 ${i === 0 ? "" : "hidden md:block"} max-w-sm transition-all duration-300 md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-80`}>{tr(r.tagline)}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* INTERESTS */}
      <section className="mx-auto mt-24 max-w-7xl px-4 md:px-6">
        <div className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">02</div>
        <h2 className="mb-8 text-4xl font-semibold md:text-5xl">{t("by_interest")}</h2>
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-5 md:px-0">
          {CATEGORIES.map((c) => {
            const Icon = CAT_ICON[c];
            const n = PLACES.filter((p) => p.categories.includes(c)).length;
            return (
              <Link key={c} href={`/destinations?cat=${c}`} data-testid={`link-cat-${c}`} className="group min-w-[170px] rounded-3xl border border-card-border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-lg">
                <div className="mb-10 grid h-11 w-11 place-items-center rounded-2xl transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-110" style={{ background: `${CAT_COLOR[c]}1f`, color: CAT_COLOR[c] }}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="font-display text-xl font-semibold">{t(`cat_${c}` as DictKey)}</div>
                <div className="font-mono text-xs text-muted-foreground">{n} {t("places_n")}</div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* SEASON */}
      <section className="mx-auto mt-24 max-w-7xl px-4 md:px-6">
        <div className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">03</div>
        <h2 className="text-4xl font-semibold md:text-5xl">{t("good_now")}</h2>
        <p className="mb-8 mt-3 text-muted-foreground">{t("good_now_sub")}</p>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {nowList.map((p, i) => <PlaceCard key={p.id} p={p} index={i} />)}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto mt-24 max-w-7xl px-4 md:px-6">
        <div className="grid items-stretch gap-8 overflow-hidden rounded-[2rem] bg-secondary md:grid-cols-2">
          <div className="p-8 md:p-14">
            <div className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">04</div>
            <h2 className="text-4xl font-semibold md:text-5xl">{t("how_title")}</h2>
            <ol className="mt-10 space-y-8">
              {(["how1", "how2", "how3"] as const).map((k, i) => (
                <li key={k} className="flex gap-5">
                  <span className="font-display text-4xl italic text-accent">{i + 1}</span>
                  <div>
                    <div className="text-lg font-semibold">{t(k)}</div>
                    <div className="text-sm text-muted-foreground">{t(`${k}d` as DictKey)}</div>
                  </div>
                </li>
              ))}
            </ol>
            <Link href="/routes" data-testid="link-how-routes" className="mt-10 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground">{t("new_route")} <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="relative min-h-[320px]">
            <img src={photo("kolsai.jpg")} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          </div>
        </div>
      </section>

      {/* AI + MAP + BUDGET */}
      <section className="mx-auto mt-24 grid max-w-7xl gap-4 px-4 md:grid-cols-5 md:px-6">
        <div className="relative overflow-hidden rounded-[2rem] bg-primary p-8 text-primary-foreground md:col-span-3 md:p-12">
          <div className="ornament absolute -right-10 -top-10 h-64 w-64 rounded-full opacity-30" />
          <Sparkles className="h-8 w-8 text-accent" />
          <h2 className="mt-6 text-4xl font-semibold">{t("ai_teaser")}</h2>
          <p className="mt-3 max-w-md text-primary-foreground/75">{t("ai_teaser_sub")}</p>
          <div className="mt-8 flex flex-wrap gap-2">
            {(["q1", "q2", "q3", "q4"] as const).map((k) => (
              <Link key={k} href={`/ai?q=${k}`} data-testid={`link-quick-${k}`} className="rounded-full border border-primary-foreground/25 px-4 py-2 text-sm transition hover:border-accent hover:bg-primary-foreground/10">
                {t(k)}
              </Link>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4 md:col-span-2">
          <Link href="/map" data-testid="link-teaser-map" className="group relative flex-1 overflow-hidden rounded-[2rem] border border-card-border bg-card p-8">
            <MapIcon className="h-7 w-7 text-primary" />
            <h3 className="mt-4 text-2xl font-semibold">{t("map_teaser")}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{t("map_teaser_sub")}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">{t("open_map")} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
          </Link>
          <Link href="/budget" data-testid="link-teaser-budget" className="group relative flex-1 overflow-hidden rounded-[2rem] bg-accent/25 p-8">
            <Wallet className="h-7 w-7 text-primary" />
            <h3 className="mt-4 text-2xl font-semibold">{t("budget_teaser")}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{t("budget_teaser_sub")}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">{t("open_budget")} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
          </Link>
        </div>
      </section>
    </div>
  );
}
