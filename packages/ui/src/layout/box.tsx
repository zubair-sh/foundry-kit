import { cn } from "@foundry-kit/utils";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { responsive, type Responsive } from "../lib/responsive";
import { paddingClasses, paddingXClasses, paddingYClasses, type Space } from "../lib/tokens";

export type BoxSurface = "none" | "card" | "muted" | "primary";
export type BoxRadius = "none" | "sm" | "md" | "lg" | "xl" | "full";

const surfaceClasses: Record<BoxSurface, string> = {
  none: "",
  card: "bg-card text-card-foreground",
  muted: "bg-muted text-foreground",
  primary: "bg-primary text-primary-foreground",
};

const radiusClasses: Record<BoxRadius, string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  full: "rounded-full",
};

export type BoxProps = ComponentProps<"div"> & {
  /** Render the child element instead of a <div>, keeping Box styles. */
  asChild?: boolean;
  padding?: Responsive<Space>;
  paddingX?: Responsive<Space>;
  paddingY?: Responsive<Space>;
  surface?: BoxSurface;
  border?: boolean;
  radius?: BoxRadius;
  shadow?: boolean;
};

/** A plain block with optional padding, background, border, radius and shadow from the theme. */
export function Box({
  asChild,
  padding,
  paddingX,
  paddingY,
  surface = "none",
  border,
  radius,
  shadow,
  className,
  ...props
}: BoxProps) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="box"
      className={cn(
        responsive(padding, paddingClasses),
        responsive(paddingX, paddingXClasses),
        responsive(paddingY, paddingYClasses),
        surfaceClasses[surface],
        border && "border",
        radius && radiusClasses[radius],
        shadow && "shadow-sm",
        className,
      )}
      {...props}
    />
  );
}
