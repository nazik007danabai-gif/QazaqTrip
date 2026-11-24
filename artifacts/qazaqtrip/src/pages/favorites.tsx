import { Link, useLocation } from "wouter";
import { Heart, Route as RouteIcon } from "lucide-react";
import { placeById, type Place } from "@/data/places";
import { useI18n } from "@/lib/i18n";
import { draftStore, favStore, useStore } from "@/lib/store";
import { EmptyState, PageHeader, PlaceCard, useSeo } from "@/components/common";
import { toast } from "@/hooks/use-toast";

export default function Favorites() {
  const { t, tr } = useI18n();
  useSeo(t("fav_title"), t("fav_sub"));
  const favs = useStore(favStore);
  const [, navigate] = useLocation();
  const places = favs.map(placeById).filter((p): p is Place => !!p);

  const buildRoute = () => {
    // Group favorites by their most common region so the route stays local.
    const counts = new Map<string, number>();
    places.forEach((p) => counts.set(p.region, (counts.get(p.region) ?? 0) + 1));
    const region = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0] as Place["region"];
    const local = places.filter((p) => p.region === region);
    const plan: { stops: string[] }[] = [];
    let cur: string[] = [];
    let h = 0;
    local.forEach((p) => {
      if (cur.length && (h + p.hours > 7 || p.hours >= 6)) { plan.push({ stops: cur }); cur = []; h = 0; }
      cur.push(p.id); h += p.hours;
    });
    if (cur.length) plan.push({ stops: cur });
    draftStore.set({ name: "", region, days: plan.length, budget: 80000, travelers: 2, interests: [], plan });
    toast({ title: t("added_route") });
    navigate("/routes");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 md:px-6">
      <PageHeader eyebrow={`${places.length}`} title={t("fav_title")} sub={t("fav_sub")}>
        {places.length > 0 && (
          <button data-testid="button-fav-route" onClick={buildRoute} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm text-primary-foreground active:scale-95">
            <RouteIcon className="h-4 w-4" /> {t("fav_route")}
          </button>
        )}
      </PageHeader>
      {places.length === 0 ? (
        <EmptyState icon={<Heart className="h-6 w-6" />} title={t("fav_empty")} sub={t("fav_empty_sub")}>
          <Link href="/destinations" data-testid="link-fav-browse" className="rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground">{t("browse")}</Link>
          <Link href="/map" data-testid="link-fav-map" className="rounded-full border border-border px-5 py-2.5 text-sm">{t("open_map")}</Link>
        </EmptyState>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {places.map((p, i) => <PlaceCard key={p.id} p={p} index={i} />)}
        </div>
      )}
      {places.length > 0 && <p className="mt-6 text-xs text-muted-foreground">{places.map((p) => tr(p.name)).join(" · ")}</p>}
    </div>
  );
}
