import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
  collapsed: boolean;
  theme: 'light' | 'dark';
  setCollapsed: (collapsed: boolean) => void;
  toggleTheme: () => void;
}

const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      collapsed: false,
      theme: 'light',
      setCollapsed: (collapsed) => set({ collapsed }),
      toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
    }),
    { name: 'app-store' },
  ),
);

export default useAppStore;
