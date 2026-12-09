// Server-safe entry (no "use client").
// Compound components are plain objects here, so `Drawer.Content` works in Server Components too:
// React only lets a server file pass through a client module's top-level exports, so the
// namespace objects must be built in this module, not in the client bundle.
import {
  DashboardHeader,
  DashboardInset,
  DashboardMain,
  DashboardRoot,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  DrawerRoot,
  DrawerTitle,
  DrawerTrigger,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarNav,
  SidebarNavItem,
  SidebarRoot,
  SidebarTrigger,
} from "./client";

/* ---------------------------------- Compound components ---------------------------------- */

export const Drawer = {
  Root: DrawerRoot,
  Trigger: DrawerTrigger,
  Close: DrawerClose,
  Overlay: DrawerOverlay,
  Content: DrawerContent,
  Header: DrawerHeader,
  Body: DrawerBody,
  Footer: DrawerFooter,
  Title: DrawerTitle,
  Description: DrawerDescription,
};

export const Dashboard = {
  Root: DashboardRoot,
  Inset: DashboardInset,
  Header: DashboardHeader,
  Main: DashboardMain,
};

export const Sidebar = {
  Root: SidebarRoot,
  Header: SidebarHeader,
  Content: SidebarContent,
  Footer: SidebarFooter,
  Group: SidebarGroup,
  Nav: SidebarNav,
  NavItem: SidebarNavItem,
  Trigger: SidebarTrigger,
};

/* ---------------------------------- Standalone components ---------------------------------- */

// Layout
export { Box, Grid, GridItem, HStack, Stack, VStack } from "./client";
// Typography
export { Text, textVariants } from "./client";
// Navigation
export { Link, linkVariants } from "./client";
// Media
export { Icon, iconVariants } from "./client";
// Forms
export { Button, buttonVariants, Field, Input, Label } from "./client";
// Theme
export {
  DirectionProvider,
  FoundryProvider,
  ThemeProvider,
  ThemeToggle,
  useDirection,
  useTextDirection,
  useTheme,
} from "./client";
// Hooks for compound components
export { useDashboard } from "./client";

/* ---------------------------------- Types ---------------------------------- */

export type {
  // Layout
  BoxProps,
  BoxRadius,
  BoxSurface,
  GridColumns,
  GridItemProps,
  GridItemSpan,
  GridProps,
  StackAlign,
  StackDirection,
  StackJustify,
  StackProps,
  // Dashboard + sidebar
  DashboardRootProps,
  SidebarGroupProps,
  SidebarNavItemProps,
  SidebarRootProps,
  SidebarTriggerProps,
  // Drawer
  DrawerContentProps,
  DrawerSide,
  // Typography
  TextElement,
  TextProps,
  // Navigation
  LinkProps,
  // Media
  IconProps,
  // Forms
  ButtonProps,
  FieldProps,
  // Theme
  FoundryProviderProps,
  TextDirection,
  ThemeProviderProps,
  ThemeToggleProps,
  // Shared
  Breakpoint,
  Responsive,
  Space,
} from "./client";
