import { cn } from "@foundry-kit/utils";
import { ChevronDown, Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Collapsible, Slot } from "radix-ui";
import { useContext, useEffect, type ComponentProps, type MouseEvent, type ReactNode } from "react";
import { Button } from "../../forms/button";
import { DrawerContent, DrawerRoot, DrawerTitle } from "../../overlays/drawer";
import { SidebarPanelContext, useDashboard } from "./context";

export type SidebarRootProps = ComponentProps<"aside"> & {
  /** Accessible name for the mobile drawer; pass a translated string. */
  mobileTitle?: string;
};

export function SidebarRoot({ className, children, mobileTitle = "Navigation", ...props }: SidebarRootProps) {
  const { collapsed, mobileOpen, setMobileOpen } = useDashboard();

  // The drawer is mobile-only: close it if the window grows to desktop width while it is open.
  useEffect(() => {
    if (!mobileOpen) return;
    const query = window.matchMedia("(min-width: 48rem)");
    const close = () => query.matches && setMobileOpen(false);
    close();
    query.addEventListener("change", close);
    return () => query.removeEventListener("change", close);
  }, [mobileOpen, setMobileOpen]);

  return (
    <>
      <SidebarPanelContext.Provider value={{ collapsed, inDrawer: false }}>
        <aside
          data-slot="sidebar"
          data-collapsed={collapsed}
          className={cn(
            "sticky top-0 hidden h-dvh shrink-0 flex-col border-e bg-card text-card-foreground transition-[width] duration-200 md:flex",
            collapsed ? "w-14" : "w-64",
            className,
          )}
          {...props}
        >
          {children}
        </aside>
      </SidebarPanelContext.Provider>

      <DrawerRoot open={mobileOpen} onOpenChange={setMobileOpen}>
        <DrawerContent
          side="start"
          showCloseButton={false}
          aria-describedby={undefined}
          className="w-72 gap-0 bg-card p-0 text-card-foreground md:hidden"
        >
          <DrawerTitle className="sr-only">{mobileTitle}</DrawerTitle>
          <SidebarPanelContext.Provider value={{ collapsed: false, inDrawer: true }}>
            <div data-slot="sidebar" data-collapsed={false} className="flex h-full flex-col">
              {children}
            </div>
          </SidebarPanelContext.Provider>
        </DrawerContent>
      </DrawerRoot>
    </>
  );
}

export function SidebarHeader({ className, ...props }: ComponentProps<"div">) {
  const { collapsed } = useContext(SidebarPanelContext);
  return (
    <div
      data-slot="sidebar-header"
      className={cn(
        "flex h-14 shrink-0 items-center gap-2 border-b",
        collapsed ? "justify-center px-2" : "px-4",
        className,
      )}
      {...props}
    />
  );
}

export function SidebarContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      className={cn("flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto py-4", className)}
      {...props}
    />
  );
}

export function SidebarFooter({ className, ...props }: ComponentProps<"div">) {
  const { collapsed } = useContext(SidebarPanelContext);
  return (
    <div
      data-slot="sidebar-footer"
      className={cn("flex shrink-0 flex-col gap-2 border-t py-3", collapsed ? "items-center px-2" : "px-4", className)}
      {...props}
    />
  );
}

export type SidebarGroupProps = ComponentProps<"div"> & {
  /** Section heading; hidden when the sidebar is collapsed. */
  label?: ReactNode;
  /** Let the user expand and collapse the group by clicking its label. Needs a `label`. */
  collapsible?: boolean;
  /** Initial state of a collapsible group. Defaults to open. */
  defaultOpen?: boolean;
  /** Controlled state of a collapsible group (for example to remember it, or to open the active page's group). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function SidebarGroup({
  label,
  collapsible = false,
  defaultOpen = true,
  open,
  onOpenChange,
  className,
  children,
  ...props
}: SidebarGroupProps) {
  const { collapsed } = useContext(SidebarPanelContext);

  // Icon-only sidebar: always show every item, so no icon is ever hidden behind a closed group.
  if (collapsible && label && !collapsed) {
    return (
      <Collapsible.Root
        data-slot="sidebar-group"
        defaultOpen={defaultOpen}
        open={open}
        onOpenChange={onOpenChange}
        className={cn("grid px-3", className)}
        {...props}
      >
        <Collapsible.Trigger
          data-slot="sidebar-group-trigger"
          className="group/sidebar-group flex h-7 items-center justify-between gap-2 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <span className="truncate">{label}</span>
          <ChevronDown
            aria-hidden
            className="size-3.5 shrink-0 transition-transform duration-200 group-data-[state=closed]/sidebar-group:-rotate-90 rtl:group-data-[state=closed]/sidebar-group:rotate-90"
          />
        </Collapsible.Trigger>
        <Collapsible.Content data-slot="sidebar-group-content" className="overflow-hidden">
          <div className="grid gap-1 pt-1">{children}</div>
        </Collapsible.Content>
      </Collapsible.Root>
    );
  }

  return (
    <div data-slot="sidebar-group" className={cn("grid gap-1", collapsed ? "px-2" : "px-3", className)} {...props}>
      {label &&
        (collapsed ? (
          <div className="mx-auto my-1 h-px w-6 bg-border" aria-hidden />
        ) : (
          <div className="px-2 pb-1 text-xs font-medium text-muted-foreground">{label}</div>
        ))}
      {children}
    </div>
  );
}

export function SidebarNav({ className, ...props }: ComponentProps<"nav">) {
  return <nav data-slot="sidebar-nav" className={cn("grid gap-1", className)} {...props} />;
}

export type SidebarNavItemProps = Omit<ComponentProps<"a">, "children"> & {
  label: ReactNode;
  icon?: ReactNode;
  /** Marks the current page (sets aria-current="page"). */
  active?: boolean;
  /** Small trailing element, for example a count; hidden when collapsed. */
  badge?: ReactNode;
  /**
   * Render your router's link instead of <a>, e.g.
   * `<SidebarNavItem asChild label="Orders" icon={<Box />}><Link href="/orders" /></SidebarNavItem>`
   */
  asChild?: boolean;
  children?: ReactNode;
};

export function SidebarNavItem({
  label,
  icon,
  active = false,
  badge,
  asChild = false,
  className,
  children,
  onClick,
  ...props
}: SidebarNavItemProps) {
  const { collapsed, inDrawer } = useContext(SidebarPanelContext);
  const { setMobileOpen } = useDashboard();
  const Comp = asChild ? Slot.Root : "a";

  return (
    <Comp
      data-slot="sidebar-nav-item"
      data-active={active}
      aria-current={active ? "page" : undefined}
      title={collapsed && typeof label === "string" ? label : undefined}
      className={cn(
        "flex h-9 items-center gap-3 rounded-md px-2 text-sm font-medium text-muted-foreground transition-colors outline-none",
        "hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "data-[active=true]:bg-accent data-[active=true]:text-foreground",
        "[&_svg]:size-4 [&_svg]:shrink-0",
        collapsed && "justify-center px-0",
        className,
      )}
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(event);
        if (inDrawer && !event.defaultPrevented) setMobileOpen(false);
      }}
      {...props}
    >
      {icon}
      <Slot.Slottable>{asChild ? children : null}</Slot.Slottable>
      <span className={cn("truncate", collapsed && "sr-only")}>{label}</span>
      {badge && !collapsed && <span className="ms-auto text-xs">{badge}</span>}
    </Comp>
  );
}

export type SidebarTriggerProps = {
  /** Labels for the three states; pass translated strings. */
  openLabel?: string;
  collapseLabel?: string;
  expandLabel?: string;
  className?: string;
};

/** Opens the drawer on mobile; collapses or expands the sidebar on desktop. */
export function SidebarTrigger({
  openLabel = "Open navigation",
  collapseLabel = "Collapse sidebar",
  expandLabel = "Expand sidebar",
  className,
}: SidebarTriggerProps) {
  const { collapsed, toggleCollapsed, setMobileOpen } = useDashboard();
  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label={openLabel}
        className={cn("md:hidden", className)}
        onClick={() => setMobileOpen(true)}
      >
        <Menu />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={collapsed ? expandLabel : collapseLabel}
        aria-expanded={!collapsed}
        className={cn("hidden md:inline-flex", className)}
        onClick={toggleCollapsed}
      >
        {collapsed ? <PanelLeftOpen className="rtl:-scale-x-100" /> : <PanelLeftClose className="rtl:-scale-x-100" />}
      </Button>
    </>
  );
}
