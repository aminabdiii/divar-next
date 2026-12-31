'use client';

import { create } from 'zustand';

import { DEFAULT_CITY } from '@/config/site';
import type { SelectedCity } from '@/types/api';

const CITIES_STORAGE_KEY = 'cities';

type CityState = {
  cities: SelectedCity[];
  hydrated: boolean;
  setCities: (cities: SelectedCity[]) => void;
  setHydrated: (hydrated: boolean) => void;
};

function parseStoredCities(raw: string | null): SelectedCity[] | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const cities = parsed
      .map((item): SelectedCity | null => {
        if (typeof item !== 'object' || item === null) return null;
        const record = item as { id?: unknown; name?: unknown };
        const id = Number(record.id);
        const name = typeof record.name === 'string' ? record.name.trim() : '';
        if (!Number.isFinite(id) || !name) return null;
        return { id, name };
      })
      .filter((item): item is SelectedCity => item !== null);
    return cities.length ? cities : null;
  } catch {
    return null;
  }
}

export function persistCities(cities: SelectedCity[]) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(CITIES_STORAGE_KEY, JSON.stringify(cities));
}

export const useCityStore = create<CityState>((set) => ({
  cities: [DEFAULT_CITY],
  hydrated: false,
  setCities: (cities) => {
    const next = cities.length ? cities : [DEFAULT_CITY];
    persistCities(next);
    set({ cities: next });
  },
  setHydrated: (hydrated) => set({ hydrated }),
}));

export function hydrateCitiesFromStorage() {
  if (typeof window === 'undefined') return;
  const stored = parseStoredCities(window.localStorage.getItem(CITIES_STORAGE_KEY));
  const cities = stored ?? [DEFAULT_CITY];
  if (!stored) persistCities(cities);
  useCityStore.setState({ cities, hydrated: true });
}
