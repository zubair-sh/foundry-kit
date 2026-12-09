import { cn } from "@foundry-kit/utils";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { responsive, type Breakpoint, type Responsive } from "../lib/responsive";
import { gapClasses, type Space } from "../lib/tokens";

export type StackDirection = "row" | "column";
export type StackAlign = "start" | "center" | "end" | "stretch" | "baseline";
export type StackJustify = "start" | "center" | "end" | "between" | "around" | "evenly";

const directionClasses: Record<Breakpoint, Record<StackDirection, string>> = {
  base: { row: "flex-row", column: "flex-col" },
  sm: { row: "sm:flex-row", column: "sm:flex-col" },
  md: { row: "md:flex-row", column: "md:flex-col" },
  lg: { row: "lg:flex-row", column: "lg:flex-col" },
  xl: { row: "xl:flex-row", column: "xl:flex-col" },
};

const alignClasses: Record<StackAlign, string> = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
  baseline: "items-baseline",
};

const justifyClasses: Record<StackJustify, string> = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
  around: "justify-around",
  evenly: "justify-evenly",
};

export type StackProps = ComponentProps<"div"> & {
  asChild?: boolean;
  /** Defaults to "column". Responsive, e.g. `{ base: "column", md: "row" }`. */
  direction?: Responsive<StackDirection>;
  /** Defaults to "md". */
  gap?: Responsive<Space>;
  align?: StackAlign;
  justify?: StackJustify;
  wrap?: boolean;
};

/** Lays children out in a row or column with even spacing. Row order follows text direction (RTL-safe). */
export function Stack({
  asChild,
  direction = "column",
  gap = "md",
  align,
  justify,
  wrap,
  className,
  ...props
}: StackProps) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="stack"
      className={cn(
        "flex",
        responsive(direction, directionClasses),
        responsive(gap, gapClasses),
        align && alignClasses[align],
        justify && justifyClasses[justify],
        wrap && "flex-wrap",
        className,
      )}
      {...props}
    />
  );
}

/** Horizontal stack, vertically centered by default. */
export function HStack({ align = "center", ...props }: Omit<StackProps, "direction">) {
  return <Stack direction="row" align={align} {...props} />;
}

/** Vertical stack. */
export function VStack(props: Omit<StackProps, "direction">) {
  return <Stack direction="column" {...props} />;
}
