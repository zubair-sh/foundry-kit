import { createContext, useContext } from "react";

export type DashboardContextValue = {
  /** Desktop: sidebar shows icons only. */
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  toggleCollapsed: () => void;
  /** Mobile: sidebar drawer is open. */
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
};

export const DashboardContext = createContext<DashboardContextValue | null>(null);

/** Whether the sidebar panel this component sits in is collapsed (always false inside the mobile drawer). */
export const SidebarPanelContext = createContext<{ collapsed: boolean; inDrawer: boolean }>({
  collapsed: false,
  inDrawer: false,
});

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard must be used inside <DashboardLayout>.");
  return ctx;
}
