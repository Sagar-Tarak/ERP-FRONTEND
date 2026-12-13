import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AppTheme = "light" | "dark";

interface AppState {
  theme: AppTheme;
  sidebarCollapsed: boolean;
  activeFinancialYear: string | null;
  setTheme: (theme: AppTheme) => void;
  toggleTheme: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  setActiveFinancialYear: (fy: string | null) => void;
  resetAppStore: () => void;
}

const initialState = {
  theme: "light" as AppTheme,
  sidebarCollapsed: false,
  activeFinancialYear: null as string | null,
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ...initialState,
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setActiveFinancialYear: (activeFinancialYear) => set({ activeFinancialYear }),
      resetAppStore: () => set(initialState),
    }),
    {
      name: "purchase-erp-app-state",
      partialize: (state) => ({
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
        activeFinancialYear: state.activeFinancialYear,
      }),
    },
  ),
);
