import { useSyncExternalStore } from "react";
import type { Category, Lang, RegionId } from "@/data/places";

export interface Store<T> {
  get: () => T;
  set: (v: T | ((prev: T) => T)) => void;
  subscribe: (fn: () => void) => () => void;
  reset: () => void;
}

function createStore<T>(key: string, initial: T): Store<T> {
  let state: T = initial;
  try {
    const raw = localStorage.getItem(key);
    if (raw) state = JSON.parse(raw) as T;
  } catch {
    state = initial;
  }
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());
  return {
    get: () => state,
    set: (v) => {
      state = typeof v === "function" ? (v as (p: T) => T)(state) : v;
      try {
        localStorage.setItem(key, JSON.stringify(state));
      } catch {
        /* storage full or blocked — keep in memory */
      }
      emit();
    },
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    reset: () => {
      state = initial;
      localStorage.removeItem(key);
      emit();
    },
  };
}

export function useStore<T>(s: Store<T>): T {
  return useSyncExternalStore(s.subscribe, s.get, s.get);
}

export interface DayPlan {
  stops: string[];
}
export interface RouteData {
  name: string;
  region: RegionId;
  days: number;
  budget: number;
  travelers: number;
  interests: Category[];
  plan: DayPlan[];
}
export interface SavedRoute extends RouteData {
  id: string;
  createdAt: number;
}
export interface Draft extends RouteData {
  editingId?: string;
}
export interface BudgetTrip {
  id: string;
  name: string;
  transport: number;
  lodging: number;
  food: number;
  tickets: number;
  extras: number;
  travelers: number;
  createdAt: number;
}
export interface Profile {
  name: string;
  homeRegion: RegionId;
}
export interface BudgetPrefill {
  name: string;
  transport: number;
  lodging: number;
  food: number;
  tickets: number;
  travelers: number;
}

export const langStore = createStore<Lang>("qt.lang", "ru");
export const favStore = createStore<string[]>("qt.favorites", []);
export const routesStore = createStore<SavedRoute[]>("qt.routes", []);
export const draftStore = createStore<Draft | null>("qt.draft", null);
export const budgetStore = createStore<BudgetTrip[]>("qt.budgets", []);
export const budgetPrefillStore = createStore<BudgetPrefill | null>("qt.budgetPrefill", null);
export const profileStore = createStore<Profile>("qt.profile", { name: "", homeRegion: "almaty" });

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export function toggleFavorite(id: string) {
  favStore.set((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
}
