import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearch } from "wouter";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { X, ArrowUpRight } from "lucide-react";
import { CATEGORIES, PLACES, photo, regionById, type Category } from "@/data/places";
import { useI18n, type DictKey } from "@/lib/i18n";
import { AddRouteButton, CAT_COLOR, CAT_ICON, CategoryChip, FavButton, PlaceMeta, useSeo } from "@/components/common";
import { cn } from "@/lib/utils";

export default function MapPage() {
  const { t, tr } = useI18n();
  useSeo(t("map_title"), t("map_teaser_sub"));
  const search = useSearch();
  const focusId = new URLSearchParams(search).get("place");
  const [cats, setCats] = useState<Category[]>([]);
  const [selected, setSelected] = useState<string | null>(focusId);
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  const visible = useMemo(() => PLACES.filter((p) => !cats.length || p.categories.some((c) => cats.includes(c))), [cats]);

  useEffect(() => {
    if (!el.current || mapRef.current) return;
    const map = L.map(el.current, { zoomControl: false, scrollWheelZoom: true }).setView([47.5, 66.5], 5);
    L.control.zoom({ position: "bottomright" }).addTo(map);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 18,
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    map.on("click", () => setSelected(null));
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.clearLayers();
    visible.forEach((p) => {
      const icon = L.divIcon({
        className: "",
        html: `<div class="qt-pin ${p.id === selected ? "active" : ""}" style="background:${CAT_COLOR[p.categories[0]]}"></div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 30],
      });
      const m = L.marker([p.lat, p.lng], { icon, title: p.name.en, riseOnHover: true }).addTo(layer);
      m.bindTooltip(tr(p.name), { direction: "top", offset: [0, -28] });
      m.on("click", (e) => {
        L.DomEvent.stopPropagation(e);
        setSelected(p.id);
      });
    });
  }, [visible, selected, tr]);

  useEffect(() => {
    const p = PLACES.find((x) => x.id === focusId);
    if (p && mapRef.current) {
      setSelected(p.id);
      mapRef.current.setView([p.lat, p.lng], 10, { animate: true });
    }
  }, [focusId]);

  useEffect(() => {
    const p = PLACES.find((x) => x.id === selected);
    if (p && mapRef.current && mapRef.current.getZoom() < 7) mapRef.current.flyTo([p.lat, p.lng], 8, { duration: 0.8 });
  }, [selected]);

  const sel = PLACES.find((p) => p.id === selected);

  return (
    <div className="mx-auto max-w-[1400px] px-3 pt-4 md:px-6">
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-4xl font-semibold md:text-5xl">{t("map_title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("map_hint")}</p>
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {CATEGORIES.map((c) => {
            const Icon = CAT_ICON[c];
            const on = cats.includes(c);
            return (
              <button
                key={c}
                data-testid={`button-map-cat-${c}`}
                onClick={() => setCats((s) => (on ? s.filter((x) => x !== c) : [...s, c]))}
                className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition-all active:scale-95", on ? "border-transparent text-[hsl(42_40%_97%)]" : "border-border bg-card")}
                style={on ? { background: CAT_COLOR[c] } : undefined}
              >
                <Icon className="h-3.5 w-3.5" style={on ? undefined : { color: CAT_COLOR[c] }} />
                {t(`cat_${c}` as DictKey)}
              </button>
            );
          })}
          {cats.length > 0 && (
            <button data-testid="button-map-reset" onClick={() => setCats([])} className="shrink-0 rounded-full px-3 py-1.5 text-sm text-primary hover:underline">{t("reset")}</button>
          )}
        </div>
      </div>

      <div className="relative h-[calc(100dvh-12rem)] min-h-[480px] overflow-hidden rounded-[2rem] border border-border">
        <div ref={el} className="absolute inset-0 z-0" data-testid="map-container" />
        <div className="pointer-events-none absolute left-4 top-4 z-[400] rounded-full bg-card/90 px-3 py-1.5 font-mono text-xs backdrop-blur" data-testid="text-map-count">
          {visible.length} / {PLACES.length}
        </div>
        {sel && (
          <div key={sel.id} className="rise absolute inset-x-3 bottom-3 z-[500] overflow-hidden rounded-3xl border border-card-border bg-card shadow-2xl md:inset-x-auto md:left-4 md:top-14 md:bottom-auto md:w-[360px]" data-testid="panel-place">
            <div className="relative h-44">
              <img src={photo(sel.img)} alt={tr(sel.name)} className="h-full w-full object-cover" />
              <button data-testid="button-close-panel" onClick={() => setSelected(null)} aria-label={t("close")} className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-card/90"><X className="h-4 w-4" /></button>
              <FavButton id={sel.id} className="absolute right-14 top-3 h-9 w-9" />
              <CategoryChip cat={sel.categories[0]} className="absolute left-3 top-3" />
            </div>
            <div className="space-y-2 p-5">
              <div className="text-xs text-muted-foreground">{tr(regionById(sel.region)!.name)}</div>
              <h2 className="text-2xl font-semibold leading-tight">{tr(sel.name)}</h2>
              <p className="line-clamp-3 text-sm text-muted-foreground">{tr(sel.desc)}</p>
              <PlaceMeta p={sel} />
              <div className="flex gap-2 pt-2">
                <AddRouteButton id={sel.id} className="flex-1" go={false} />
                <Link href={`/destinations/${sel.id}`} data-testid="link-panel-details" className="inline-flex items-center gap-1 rounded-full border border-border px-4 py-2 text-sm hover:border-primary">
                  {t("details")} <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
