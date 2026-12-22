// Client entry: every component part under a flat name, built with "use client".
// Apps import from the package root (src/index.ts), never from here.

// Layout
export * from "./layout/box";
export * from "./layout/stack";
export * from "./layout/grid";
export * from "./layout/card";
export * from "./layout/dashboard";
export * from "./layout/page";
export * from "./layout/separator";
export * from "./data/table";

// Typography
export * from "./typography/text";

// Navigation
export * from "./navigation/breadcrumb";
export * from "./navigation/link";

// Media
export * from "./media/icon";

// Forms
export * from "./forms/button";
export * from "./forms/checkbox";
export * from "./forms/date-input";
export * from "./forms/field";
export * from "./forms/field-control";
export * from "./forms/options";
export { useFieldContext, useFieldControl, type FieldContextValue } from "./forms/field-context";
export * from "./forms/file-input";
export * from "./forms/input";
export * from "./forms/label";
export * from "./forms/number-input";
export * from "./forms/password-input";
export * from "./forms/phone-input";
export * from "./forms/radio-group";
export * from "./forms/select";
export * from "./forms/switch";
export * from "./forms/textarea";

// Disclosure
export * from "./disclosure/accordion";

// Feedback
export * from "./feedback/alert";
export * from "./feedback/badge";
export * from "./feedback/empty-state";
export * from "./data-display/stat";
export * from "./feedback/alert-dialog";
export * from "./feedback/banner";
export * from "./feedback/toast";

// Overlays
export * from "./overlays/dialog";
export * from "./overlays/drawer";

// Theme
export * from "./theme/direction-provider";
export * from "./theme/foundry-provider";
export * from "./theme/theme-provider";
export * from "./theme/theme-toggle";

// Shared types
export type { Breakpoint, Responsive } from "./lib/responsive";
export type { Space } from "./lib/tokens";
