export const breakpoints = ["base", "sm", "md", "lg", "xl"] as const;
export type Breakpoint = (typeof breakpoints)[number];

/** A value, or a value per breakpoint (mobile-first), e.g. `{ base: "column", md: "row" }`. */
export type Responsive<T> = T | Partial<Record<Breakpoint, T>>;

/**
 * Resolve a responsive prop to class names. Every class must be written out in full in `map`
 * so Tailwind can find it when scanning the compiled package.
 */
export function responsive<T extends string | number>(
  value: Responsive<T> | undefined,
  map: Record<Breakpoint, Record<T, string>>,
): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "object") return map.base[value];
  return breakpoints
    .map((bp) => (value[bp] === undefined ? undefined : map[bp][value[bp] as T]))
    .filter(Boolean)
    .join(" ");
}
