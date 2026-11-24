import { PLACES, placeById, regionById, type Category, type Place, type RegionId } from "@/data/places";
import { draftStore, type DayPlan, type Draft } from "@/lib/store";

export interface PlanInput {
  region: RegionId;
  days: number;
  budget: number;
  travelers: number;
  interests: Category[];
}

export interface Estimate {
  transport: number;
  lodging: number;
  food: number;
  tickets: number;
  total: number;
  perPerson: number;
}

export function estimateTrip(region: RegionId, days: number, travelers: number, plan: DayPlan[]): Estimate {
  const r = regionById(region)!;
  const t = Math.max(1, travelers);
  const nights = Math.max(0, days - 1);
  const rooms = Math.ceil(t / 2);
  const lodging = nights * rooms * r.lodging;
  const food = days * t * r.food;
  const transport = days * t * r.transport;
  const tickets = plan.flatMap((d) => d.stops).reduce((s, id) => s + (placeById(id)?.cost ?? 0) * t, 0);
  const total = lodging + food + transport + tickets;
  return { transport, lodging, food, tickets, total, perPerson: total / t };
}

const dist = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export interface PlanResult {
  plan: DayPlan[];
  overBudget: boolean;
  usedFallback: boolean;
}

/** Builds a coherent, single-region, day-by-day plan from catalog data. */
export function generatePlan(input: PlanInput): PlanResult {
  const region = regionById(input.region)!;
  const inRegion = PLACES.filter((p) => p.region === input.region);
  const score = (p: Place) => (input.interests.length ? p.categories.filter((c) => input.interests.includes(c)).length : 1);
  let candidates = inRegion.filter((p) => score(p) > 0);
  let usedFallback = false;
  if (candidates.length === 0) {
    candidates = inRegion;
    usedFallback = true;
  }
  candidates.sort((a, b) => score(b) - score(a) || a.cost - b.cost);

  // Fit paid stops into the budget left after lodging, food and transport.
  const base = estimateTrip(input.region, input.days, input.travelers, []);
  let available = input.budget - base.total;
  const t = Math.max(1, input.travelers);
  const affordable: Place[] = [];
  for (const p of candidates) {
    if (p.cost * t <= available || p.cost === 0) {
      affordable.push(p);
      available -= p.cost * t;
    }
  }

  // Order by distance from the city centre so nearby stops share a day.
  affordable.sort((a, b) => dist(region.center, [a.lat, a.lng]) - dist(region.center, [b.lat, b.lng]));
  const fullDay = affordable.filter((p) => p.hours >= 6);
  const short = affordable.filter((p) => p.hours < 6);

  const plan: DayPlan[] = [];
  let cur: string[] = [];
  let hours = 0;
  for (const p of short) {
    if (hours + p.hours > 7 && cur.length) {
      plan.push({ stops: cur });
      cur = [];
      hours = 0;
    }
    cur.push(p.id);
    hours += p.hours;
  }
  if (cur.length) plan.push({ stops: cur });
  for (const p of fullDay) plan.push({ stops: [p.id] });

  const trimmed = plan.slice(0, input.days);
  while (trimmed.length < input.days) trimmed.push({ stops: [] });

  const est = estimateTrip(input.region, input.days, input.travelers, trimmed);
  return { plan: trimmed, overBudget: est.total > input.budget, usedFallback };
}

/** Adds a place to the persistent route draft (creating one if needed). */
export function addPlaceToDraft(placeId: string): void {
  const place = placeById(placeId);
  if (!place) return;
  const d = draftStore.get();
  if (!d) {
    const nd: Draft = {
      name: "",
      region: place.region,
      days: 1,
      budget: 50000,
      travelers: 1,
      interests: [],
      plan: [{ stops: [placeId] }],
    };
    draftStore.set(nd);
    return;
  }
  if (d.plan.some((day) => day.stops.includes(placeId))) return;
  const plan = d.plan.length ? d.plan.map((x) => ({ stops: [...x.stops] })) : [{ stops: [] }];
  const target = plan.findIndex((x) => x.stops.length === 0);
  if (target >= 0) plan[target].stops.push(placeId);
  else plan[plan.length - 1].stops.push(placeId);
  draftStore.set({ ...d, plan, days: plan.length });
}

export const isInDraft = (draft: Draft | null, id: string) => !!draft?.plan.some((d) => d.stops.includes(id));
