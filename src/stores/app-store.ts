import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AppTheme = "light" | "dark";

interface AppState {
  theme: AppTheme;
  sidebarCollapsed: boolean;
  activeCompanyId: string | null;
  activeFinancialYear: string | null;
  setTheme: (theme: AppTheme) => void;
  toggleTheme: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  setActiveCompanyId: (companyId: string | null) => void;
  setActiveFinancialYear: (fy: string | null) => void;
  resetAppStore: () => void;
}

const initialState = {
  theme: "light" as AppTheme,
  sidebarCollapsed: false,
  activeCompanyId: null as string | null,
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
      setActiveCompanyId: (activeCompanyId) => set({ activeCompanyId }),
      setActiveFinancialYear: (activeFinancialYear) => set({ activeFinancialYear }),
      resetAppStore: () => set(initialState),
    }),
    {
      name: "purchase-erp-app-state",
      partialize: (state) => ({
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
        activeCompanyId: state.activeCompanyId,
        activeFinancialYear: state.activeFinancialYear,
      }),
    },
  ),
);
