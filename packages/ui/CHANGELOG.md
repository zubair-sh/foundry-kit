# @foundry-kit/ui

## 0.2.0

### Minor Changes

- 3fa08bb: Add dashboard layout: DashboardLayout, Sidebar (collapsible on desktop, drawer on mobile), SidebarHeader/Content/Footer/Group/Nav/NavItem, SidebarTrigger, DashboardInset, DashboardHeader and DashboardMain. Router-agnostic via `asChild`; RTL-aware; all labels are props.
- 3fa08bb: Add Drawer: a panel that slides in from start, end, top or bottom, built on Radix Dialog. Start and end flip in RTL.
- 3fa08bb: Add layout and typography primitives: Box, Stack (plus HStack and VStack), Grid (plus GridItem) and Text. Spacing, direction, columns and spans accept responsive values such as `{ base: 1, md: 3 }`.
