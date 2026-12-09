import type { Breakpoint } from "./responsive";

/** Spacing scale shared by Box, Stack and Grid. */
export type Space = "none" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

export const gapClasses: Record<Breakpoint, Record<Space, string>> = {
  base: { none: "gap-0", xs: "gap-1", sm: "gap-2", md: "gap-4", lg: "gap-6", xl: "gap-8", "2xl": "gap-12" },
  sm: {
    none: "sm:gap-0",
    xs: "sm:gap-1",
    sm: "sm:gap-2",
    md: "sm:gap-4",
    lg: "sm:gap-6",
    xl: "sm:gap-8",
    "2xl": "sm:gap-12",
  },
  md: {
    none: "md:gap-0",
    xs: "md:gap-1",
    sm: "md:gap-2",
    md: "md:gap-4",
    lg: "md:gap-6",
    xl: "md:gap-8",
    "2xl": "md:gap-12",
  },
  lg: {
    none: "lg:gap-0",
    xs: "lg:gap-1",
    sm: "lg:gap-2",
    md: "lg:gap-4",
    lg: "lg:gap-6",
    xl: "lg:gap-8",
    "2xl": "lg:gap-12",
  },
  xl: {
    none: "xl:gap-0",
    xs: "xl:gap-1",
    sm: "xl:gap-2",
    md: "xl:gap-4",
    lg: "xl:gap-6",
    xl: "xl:gap-8",
    "2xl": "xl:gap-12",
  },
};

export const paddingClasses: Record<Breakpoint, Record<Space, string>> = {
  base: { none: "p-0", xs: "p-1", sm: "p-2", md: "p-4", lg: "p-6", xl: "p-8", "2xl": "p-12" },
  sm: { none: "sm:p-0", xs: "sm:p-1", sm: "sm:p-2", md: "sm:p-4", lg: "sm:p-6", xl: "sm:p-8", "2xl": "sm:p-12" },
  md: { none: "md:p-0", xs: "md:p-1", sm: "md:p-2", md: "md:p-4", lg: "md:p-6", xl: "md:p-8", "2xl": "md:p-12" },
  lg: { none: "lg:p-0", xs: "lg:p-1", sm: "lg:p-2", md: "lg:p-4", lg: "lg:p-6", xl: "lg:p-8", "2xl": "lg:p-12" },
  xl: { none: "xl:p-0", xs: "xl:p-1", sm: "xl:p-2", md: "xl:p-4", lg: "xl:p-6", xl: "xl:p-8", "2xl": "xl:p-12" },
};

export const paddingXClasses: Record<Breakpoint, Record<Space, string>> = {
  base: { none: "px-0", xs: "px-1", sm: "px-2", md: "px-4", lg: "px-6", xl: "px-8", "2xl": "px-12" },
  sm: { none: "sm:px-0", xs: "sm:px-1", sm: "sm:px-2", md: "sm:px-4", lg: "sm:px-6", xl: "sm:px-8", "2xl": "sm:px-12" },
  md: { none: "md:px-0", xs: "md:px-1", sm: "md:px-2", md: "md:px-4", lg: "md:px-6", xl: "md:px-8", "2xl": "md:px-12" },
  lg: { none: "lg:px-0", xs: "lg:px-1", sm: "lg:px-2", md: "lg:px-4", lg: "lg:px-6", xl: "lg:px-8", "2xl": "lg:px-12" },
  xl: { none: "xl:px-0", xs: "xl:px-1", sm: "xl:px-2", md: "xl:px-4", lg: "xl:px-6", xl: "xl:px-8", "2xl": "xl:px-12" },
};

export const paddingYClasses: Record<Breakpoint, Record<Space, string>> = {
  base: { none: "py-0", xs: "py-1", sm: "py-2", md: "py-4", lg: "py-6", xl: "py-8", "2xl": "py-12" },
  sm: { none: "sm:py-0", xs: "sm:py-1", sm: "sm:py-2", md: "sm:py-4", lg: "sm:py-6", xl: "sm:py-8", "2xl": "sm:py-12" },
  md: { none: "md:py-0", xs: "md:py-1", sm: "md:py-2", md: "md:py-4", lg: "md:py-6", xl: "md:py-8", "2xl": "md:py-12" },
  lg: { none: "lg:py-0", xs: "lg:py-1", sm: "lg:py-2", md: "lg:py-4", lg: "lg:py-6", xl: "lg:py-8", "2xl": "lg:py-12" },
  xl: { none: "xl:py-0", xs: "xl:py-1", sm: "xl:py-2", md: "xl:py-4", lg: "xl:py-6", xl: "xl:py-8", "2xl": "xl:py-12" },
};
