'use client';

import { create } from 'zustand';

import type { User } from '@/types/api';

type AuthState = {
  token: string | null;
  user: User | null;
  hydrated: boolean;
  setSession: (token: string, user: User) => void;
  setUser: (user: User | null) => void;
  clearSession: () => void;
  setHydrated: (hydrated: boolean) => void;
};

export const TOKEN_STORAGE_KEY = 'token';

export function readStoredToken() {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!raw) return null;
  if (raw.startsWith('"')) {
    try {
      const parsed: unknown = JSON.parse(raw);
      return typeof parsed === 'string' && parsed ? parsed : null;
    } catch {
      return null;
    }
  }
  return raw;
}

export function writeStoredToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  else window.localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  hydrated: false,
  setSession: (token, user) => {
    writeStoredToken(token);
    set({ token, user, hydrated: true });
  },
  setUser: (user) => set({ user }),
  clearSession: () => {
    writeStoredToken(null);
    set({ token: null, user: null, hydrated: true });
  },
  setHydrated: (hydrated) => set({ hydrated }),
}));
