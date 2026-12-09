import { Home, LayoutGrid, MousePointerClick, PanelRight, TextCursorInput, Type, Wrench } from "lucide-react";

/** Playground pages, shared by the sidebar and the overview. */
export const pages = [
  { href: "/", label: "Overview", icon: <Home />, group: "Start" },
  { href: "/layout-primitives", label: "Box, Stack, Grid", icon: <LayoutGrid />, group: "Layout" },
  { href: "/text", label: "Text", icon: <Type />, group: "Layout" },
  { href: "/button", label: "Button", icon: <MousePointerClick />, group: "Components" },
  { href: "/forms", label: "Field & Input", icon: <TextCursorInput />, group: "Components" },
  { href: "/drawer", label: "Drawer", icon: <PanelRight />, group: "Components" },
  { href: "/utils", label: "Utils", icon: <Wrench />, group: "Utilities" },
];
