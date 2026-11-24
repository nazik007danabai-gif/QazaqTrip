import { useEffect, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Heart, Clock, MapPin, Plus, Check, Mountain, Landmark, Building2, Footprints, Drum } from "lucide-react";
import { photo, regionById, type Category, type Place } from "@/data/places";
import { fmtKzt, useI18n, type DictKey } from "@/lib/i18n";
import { draftStore, favStore, toggleFavorite, useStore } from "@/lib/store";
import { addPlaceToDraft, isInDraft } from "@/lib/planner";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export function useSeo(title: string, description: string) {
  useEffect(() => {
    document.title = `${title} · QazaqTrip`;
    let m = document.querySelector('meta[name="description"]');
    if (!m) {
      m = document.createElement("meta");
      m.setAttribute("name", "description");
      document.head.appendChild(m);
    }
    m.setAttribute("content", description);
  }, [title, description]);
}

export const CAT_ICON: Record<Category, typeof Mountain> = {
  nature: Mountain,
  history: Landmark,
  architecture: Building2,
  active: Footprints,
  culture: Drum,
};
export const CAT_COLOR: Record<Category, string> = {
  nature: "#2f6b4f",
  history: "#b0743a",
  architecture: "#3d7a86",
  active: "#c4573a",
  culture: "#7a5a8c",
};

export function CategoryChip({ cat, className }: { cat: Category; className?: string }) {
  const { t } = useI18n();
  const Icon = CAT_ICON[cat];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-medium backdrop-blur", className)} style={{ color: CAT_COLOR[cat] }}>
      <Icon className="h-3 w-3" />
      {t(`cat_${cat}` as DictKey)}
    </span>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <circle cx="20" cy="20" r="18" fill="hsl(var(--primary))" />
      <circle cx="20" cy="20" r="11" fill="none" stroke="hsl(var(--accent))" strokeWidth="2" />
      <path d="M9 20h22M20 9v22M12.2 12.2l15.6 15.6M27.8 12.2 12.2 27.8" stroke="hsl(var(--accent))" strokeWidth="1.6" />
      <circle cx="20" cy="20" r="4" fill="hsl(var(--primary))" stroke="hsl(var(--accent))" strokeWidth="2" />
    </svg>
  );
}

export function FavButton({ id, className }: { id: string; className?: string }) {
  const favs = useStore(favStore);
  const { t } = useI18n();
  const on = favs.includes(id);
  return (
    <button
      type="button"
      data-testid={`button-fav-${id}`}
      aria-label={on ? t("remove_fav") : t("add_fav")}
      title={on ? t("remove_fav") : t("add_fav")}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(id);
      }}
      className={cn(
        "grid h-10 w-10 place-items-center rounded-full bg-card/90 backdrop-blur transition-transform duration-200 hover:scale-110 active:scale-90",
        className,
      )}
    >
      <Heart className={cn("h-[18px] w-[18px] transition-colors", on ? "fill-[hsl(var(--destructive))] text-[hsl(var(--destructive))]" : "text-foreground")} />
    </button>
  );
}

export function useAddToRoute() {
  const draft = useStore(draftStore);
  const [, navigate] = useLocation();
  const { t } = useI18n();
  return {
    inDraft: (id: string) => isInDraft(draft, id),
    add: (id: string, go = true) => {
      addPlaceToDraft(id);
      toast({ title: t("added_route") });
      if (go) navigate("/routes");
    },
  };
}

export function AddRouteButton({ id, className, go = true }: { id: string; className?: string; go?: boolean }) {
  const { t } = useI18n();
  const r = useAddToRoute();
  const inR = r.inDraft(id);
  return (
    <button
      type="button"
      data-testid={`button-add-route-${id}`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        r.add(id, go);
      }}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all active:scale-95",
        inR ? "bg-secondary text-secondary-foreground" : "bg-primary text-primary-foreground hover:bg-primary/90",
        className,
      )}
    >
      {inR ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
      {inR ? t("in_route") : t("add_route")}
    </button>
  );
}

export function PlaceMeta({ p }: { p: Place }) {
  const { t, lang } = useI18n();
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-1">
        <Clock className="h-3.5 w-3.5" />
        {p.hours >= 6 ? t("full_day") : `${p.hours} ${t("hours")}`}
      </span>
      <span className="font-mono text-foreground/80">{p.cost === 0 ? t("free") : `~${fmtKzt(p.cost, lang)}`}</span>
    </div>
  );
}

export function PlaceCard({ p, index = 0 }: { p: Place; index?: number }) {
  const { tr } = useI18n();
  const region = regionById(p.region)!;
  return (
    <Link
      href={`/destinations/${p.id}`}
      data-testid={`card-place-${p.id}`}
      className="group rise flex flex-col overflow-hidden rounded-3xl border border-card-border bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_40px_-24px_hsl(160_40%_15%/0.35)]"
      style={{ animationDelay: `${Math.min(index, 10) * 50}ms` }}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img src={photo(p.img)} alt={tr(p.name)} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute left-3 top-3 flex gap-1.5">
          <CategoryChip cat={p.categories[0]} />
        </div>
        <FavButton id={p.id} className="absolute right-3 top-3" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5" /> {tr(region.name)}
        </div>
        <h3 className="text-xl font-semibold leading-tight">{tr(p.name)}</h3>
        <p className="line-clamp-2 text-sm text-muted-foreground">{tr(p.desc)}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <PlaceMeta p={p} />
          <AddRouteButton id={p.id} className="px-3 py-1.5 text-xs" />
        </div>
      </div>
    </Link>
  );
}

export function EmptyState({ icon, title, sub, children }: { icon: ReactNode; title: string; sub: string; children?: ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
      <div className="ornament absolute inset-x-0 top-0 h-24 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="relative mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-secondary text-primary">{icon}</div>
      <h3 className="relative text-2xl font-semibold">{title}</h3>
      <p className="relative mx-auto mt-2 max-w-md text-sm text-muted-foreground">{sub}</p>
      {children && <div className="relative mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}

export function PageHeader({ eyebrow, title, sub, children }: { eyebrow?: string; title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="rise mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow && <div className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">{eyebrow}</div>}
        <h1 className="text-4xl font-semibold md:text-5xl">{title}</h1>
        {sub && <p className="mt-3 max-w-2xl text-muted-foreground">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

export function numberInputValue(v: number) {
  return Number.isFinite(v) ? String(v) : "";
}
