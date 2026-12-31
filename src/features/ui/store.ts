'use client';

import { create } from 'zustand';

type UiState = {
  loginOpen: boolean;
  cityModalOpen: boolean;
  openLogin: () => void;
  closeLogin: () => void;
  openCityModal: () => void;
  closeCityModal: () => void;
};

export const useUiStore = create<UiState>((set) => ({
  loginOpen: false,
  cityModalOpen: false,
  openLogin: () => set({ loginOpen: true }),
  closeLogin: () => set({ loginOpen: false }),
  openCityModal: () => set({ cityModalOpen: true }),
  closeCityModal: () => set({ cityModalOpen: false }),
}));
