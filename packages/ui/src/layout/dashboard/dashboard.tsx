import { cn } from "@foundry-kit/utils";
import { useCallback, useMemo, useState, type ComponentProps } from "react";
import { DashboardContext, type DashboardContextValue } from "./context";

export type DashboardLayoutProps = ComponentProps<"div"> & {
  /** Initial desktop collapsed state (uncontrolled). */
  defaultCollapsed?: boolean;
  /** Controlled desktop collapsed state; pair with onCollapsedChange (for example to persist in a cookie). */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
};

/**
 * App shell: a sidebar plus a content area.
 * Desktop (md and up) shows the sidebar inline and lets it collapse to icons;
 * smaller screens open it in a drawer from the start edge.
 */
export function DashboardLayout({
  defaultCollapsed = false,
  collapsed: collapsedProp,
  onCollapsedChange,
  className,
  ...props
}: DashboardLayoutProps) {
  const [collapsedState, setCollapsedState] = useState(defaultCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const collapsed = collapsedProp ?? collapsedState;

  const setCollapsed = useCallback(
    (value: boolean) => {
      if (collapsedProp === undefined) setCollapsedState(value);
      onCollapsedChange?.(value);
    },
    [collapsedProp, onCollapsedChange],
  );

  const value = useMemo<DashboardContextValue>(
    () => ({
      collapsed,
      setCollapsed,
      toggleCollapsed: () => setCollapsed(!collapsed),
      mobileOpen,
      setMobileOpen,
    }),
    [collapsed, setCollapsed, mobileOpen],
  );

  return (
    <DashboardContext.Provider value={value}>
      <div data-slot="dashboard" className={cn("flex min-h-dvh w-full bg-background", className)} {...props} />
    </DashboardContext.Provider>
  );
}

/** Wraps the header and main content beside the sidebar. */
export function DashboardInset({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="dashboard-inset" className={cn("flex min-w-0 flex-1 flex-col", className)} {...props} />;
}

export function DashboardHeader({ className, ...props }: ComponentProps<"header">) {
  return (
    <header
      data-slot="dashboard-header"
      className={cn(
        "sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur",
        className,
      )}
      {...props}
    />
  );
}

export function DashboardMain({ className, ...props }: ComponentProps<"main">) {
  return <main data-slot="dashboard-main" className={cn("flex-1 p-4 md:p-6", className)} {...props} />;
}
