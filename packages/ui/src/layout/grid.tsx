import { cn } from "@foundry-kit/utils";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { responsive, type Breakpoint, type Responsive } from "../lib/responsive";
import { gapClasses, type Space } from "../lib/tokens";

export type GridColumns = 1 | 2 | 3 | 4 | 5 | 6 | 12;

const columnClasses: Record<Breakpoint, Record<GridColumns, string>> = {
  base: {
    1: "grid-cols-1",
    2: "grid-cols-2",
    3: "grid-cols-3",
    4: "grid-cols-4",
    5: "grid-cols-5",
    6: "grid-cols-6",
    12: "grid-cols-12",
  },
  sm: {
    1: "sm:grid-cols-1",
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-3",
    4: "sm:grid-cols-4",
    5: "sm:grid-cols-5",
    6: "sm:grid-cols-6",
    12: "sm:grid-cols-12",
  },
  md: {
    1: "md:grid-cols-1",
    2: "md:grid-cols-2",
    3: "md:grid-cols-3",
    4: "md:grid-cols-4",
    5: "md:grid-cols-5",
    6: "md:grid-cols-6",
    12: "md:grid-cols-12",
  },
  lg: {
    1: "lg:grid-cols-1",
    2: "lg:grid-cols-2",
    3: "lg:grid-cols-3",
    4: "lg:grid-cols-4",
    5: "lg:grid-cols-5",
    6: "lg:grid-cols-6",
    12: "lg:grid-cols-12",
  },
  xl: {
    1: "xl:grid-cols-1",
    2: "xl:grid-cols-2",
    3: "xl:grid-cols-3",
    4: "xl:grid-cols-4",
    5: "xl:grid-cols-5",
    6: "xl:grid-cols-6",
    12: "xl:grid-cols-12",
  },
};

export type GridProps = ComponentProps<"div"> & {
  asChild?: boolean;
  /** Fixed column count, responsive, e.g. `{ base: 1, md: 2, lg: 3 }`. Defaults to 1. */
  columns?: Responsive<GridColumns>;
  /**
   * Fit as many columns as possible, each at least this wide (CSS length, e.g. "16rem").
   * Overrides `columns`; no breakpoints needed.
   */
  minChildWidth?: string;
  /** Defaults to "md". */
  gap?: Responsive<Space>;
};

export function Grid({ asChild, columns = 1, minChildWidth, gap = "md", className, style, ...props }: GridProps) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="grid"
      className={cn(
        "grid",
        !minChildWidth && responsive(columns, columnClasses),
        responsive(gap, gapClasses),
        className,
      )}
      style={
        minChildWidth
          ? { gridTemplateColumns: `repeat(auto-fill, minmax(min(${minChildWidth}, 100%), 1fr))`, ...style }
          : style
      }
      {...props}
    />
  );
}

export type GridItemSpan = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | "full";

const spanClasses: Record<Breakpoint, Record<GridItemSpan, string>> = {
  base: {
    1: "col-span-1",
    2: "col-span-2",
    3: "col-span-3",
    4: "col-span-4",
    5: "col-span-5",
    6: "col-span-6",
    7: "col-span-7",
    8: "col-span-8",
    9: "col-span-9",
    10: "col-span-10",
    11: "col-span-11",
    12: "col-span-12",
    full: "col-span-full",
  },
  sm: {
    1: "sm:col-span-1",
    2: "sm:col-span-2",
    3: "sm:col-span-3",
    4: "sm:col-span-4",
    5: "sm:col-span-5",
    6: "sm:col-span-6",
    7: "sm:col-span-7",
    8: "sm:col-span-8",
    9: "sm:col-span-9",
    10: "sm:col-span-10",
    11: "sm:col-span-11",
    12: "sm:col-span-12",
    full: "sm:col-span-full",
  },
  md: {
    1: "md:col-span-1",
    2: "md:col-span-2",
    3: "md:col-span-3",
    4: "md:col-span-4",
    5: "md:col-span-5",
    6: "md:col-span-6",
    7: "md:col-span-7",
    8: "md:col-span-8",
    9: "md:col-span-9",
    10: "md:col-span-10",
    11: "md:col-span-11",
    12: "md:col-span-12",
    full: "md:col-span-full",
  },
  lg: {
    1: "lg:col-span-1",
    2: "lg:col-span-2",
    3: "lg:col-span-3",
    4: "lg:col-span-4",
    5: "lg:col-span-5",
    6: "lg:col-span-6",
    7: "lg:col-span-7",
    8: "lg:col-span-8",
    9: "lg:col-span-9",
    10: "lg:col-span-10",
    11: "lg:col-span-11",
    12: "lg:col-span-12",
    full: "lg:col-span-full",
  },
  xl: {
    1: "xl:col-span-1",
    2: "xl:col-span-2",
    3: "xl:col-span-3",
    4: "xl:col-span-4",
    5: "xl:col-span-5",
    6: "xl:col-span-6",
    7: "xl:col-span-7",
    8: "xl:col-span-8",
    9: "xl:col-span-9",
    10: "xl:col-span-10",
    11: "xl:col-span-11",
    12: "xl:col-span-12",
    full: "xl:col-span-full",
  },
};

export type GridItemProps = ComponentProps<"div"> & {
  asChild?: boolean;
  /** Columns to span, responsive. */
  span?: Responsive<GridItemSpan>;
};

export function GridItem({ asChild, span, className, ...props }: GridItemProps) {
  const Comp = asChild ? Slot.Root : "div";
  return <Comp data-slot="grid-item" className={cn(responsive(span, spanClasses), className)} {...props} />;
}
