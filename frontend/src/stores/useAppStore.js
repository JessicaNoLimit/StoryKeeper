import { create } from 'zustand';

export const useAppStore = create((set) => ({
  backendState: 'checking',
  setBackendState: (backendState) => set({ backendState }),
}));
