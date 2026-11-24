import { Link, useParams } from "wouter";
import { ArrowLeft, CalendarDays, Clock, MapPinned, Wallet, MapPin } from "lucide-react";
import { PLACES, photo, placeById, regionById } from "@/data/places";
import { fmtKzt, useI18n } from "@/lib/i18n";
import { AddRouteButton, CategoryChip, EmptyState, FavButton, PlaceCard, useSeo } from "@/components/common";

export default function PlaceDetail() {
  const { id } = useParams<{ id: string }>();
  const { t, tr, lang } = useI18n();
  const p = placeById(id ?? "");
  useSeo(p ? tr(p.name) : t("not_found_place"), p ? tr(p.desc) : t("nf_sub"));

  if (!p) {
    return (
      <div className="mx-auto max-w-3xl px-4 pt-16">
        <EmptyState icon={<MapPin className="h-6 w-6" />} title={t("not_found_place")} sub={t("nothing_found_sub")}>
          <Link href="/destinations" className="rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground">{t("browse")}</Link>
        </EmptyState>
      </div>
    );
  }
  const region = regionById(p.region)!;
  const nearby = PLACES.filter((x) => x.region === p.region && x.id !== p.id).slice(0, 3);

  return (
    <div>
      <section className="px-3 pt-2 md:px-6">
        <div className="relative mx-auto h-[62dvh] min-h-[420px] max-w-[1400px] overflow-hidden rounded-[2rem]">
          <img src={photo(p.img)} alt={tr(p.name)} className="kenburns absolute inset-0 h-full w-full object-cover" data-testid="img-place" />
          <div className="absolute inset-0 bg-gradient-to-t from-[hsl(160_45%_8%/0.85)] via-transparent to-[hsl(160_45%_8%/0.25)]" />
          <Link href="/destinations" data-testid="link-back" className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-card/90 px-4 py-2 text-sm backdrop-blur transition hover:bg-card">
            <ArrowLeft className="h-4 w-4" /> {t("back")}
          </Link>
          <FavButton id={p.id} className="absolute right-5 top-5" />
          <div className="absolute inset-x-0 bottom-0 p-6 text-[hsl(42_40%_97%)] md:p-12">
            <div className="mb-3 flex flex-wrap gap-2">{p.categories.map((c) => <CategoryChip key={c} cat={c} />)}</div>
            <h1 className="rise text-4xl font-semibold md:text-6xl" data-testid="text-place-name">{tr(p.name)}</h1>
            <div className="mt-2 flex items-center gap-1.5 text-sm opacity-85"><MapPin className="h-4 w-4" /> {tr(p.area)}</div>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-12 grid max-w-7xl gap-10 px-4 md:px-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-10">
          <p className="font-display text-2xl leading-snug md:text-3xl">{tr(p.desc)}</p>
          <div>
            <h2 className="mb-3 text-2xl font-semibold">{t("history")}</h2>
            <p className="leading-relaxed text-muted-foreground">{tr(p.history)}</p>
          </div>
          <div>
            <h2 className="mb-4 text-2xl font-semibold">{t("features")}</h2>
            <ul className="grid gap-3 sm:grid-cols-3">
              {p.features.map((f, i) => (
                <li key={i} className="rounded-2xl border border-card-border bg-card p-4 text-sm">
                  <span className="mb-2 block font-display text-2xl italic text-accent">0{i + 1}</span>
                  {tr(f)}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="h-fit space-y-4 rounded-3xl border border-card-border bg-card p-6 lg:sticky lg:top-24">
          <div className="flex items-start gap-3">
            <CalendarDays className="mt-0.5 h-5 w-5 text-primary" />
            <div><div className="text-xs text-muted-foreground">{t("best_season")}</div><div className="font-medium" data-testid="text-season">{tr(p.season)}</div></div>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-5 w-5 text-primary" />
            <div><div className="text-xs text-muted-foreground">{t("duration")}</div><div className="font-medium">{p.hours >= 6 ? t("full_day") : `${p.hours} ${t("hours")}`}</div></div>
          </div>
          <div className="flex items-start gap-3">
            <Wallet className="mt-0.5 h-5 w-5 text-primary" />
            <div>
              <div className="text-xs text-muted-foreground">{t("est_price")}, {t("per_person")}</div>
              <div className="font-mono text-lg" data-testid="text-price">{p.cost === 0 ? t("free") : `~${fmtKzt(p.cost, lang)}`}</div>
              <div className="text-xs text-muted-foreground">{tr(p.costNote)}</div>
            </div>
          </div>
          <p className="rounded-2xl bg-secondary/70 p-3 text-xs text-muted-foreground">{t("price_disclaimer")}</p>
          <div className="grid gap-2 pt-1">
            <AddRouteButton id={p.id} className="w-full py-3" />
            <Link href={`/map?place=${p.id}`} data-testid="link-on-map" className="inline-flex items-center justify-center gap-2 rounded-full border border-border py-3 text-sm font-medium transition hover:border-primary">
              <MapPinned className="h-4 w-4" /> {t("on_map")}
            </Link>
          </div>
          <div className="text-xs text-muted-foreground">{tr(region.name)} · {p.lat.toFixed(3)}, {p.lng.toFixed(3)}</div>
        </aside>
      </section>

      {nearby.length > 0 && (
        <section className="mx-auto mt-20 max-w-7xl px-4 md:px-6">
          <h2 className="mb-6 text-3xl font-semibold">{t("similar")}</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{nearby.map((x, i) => <PlaceCard key={x.id} p={x} index={i} />)}</div>
        </section>
      )}
    </div>
  );
}
