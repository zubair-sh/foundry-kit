import { Direction } from "radix-ui";
import type { ReactNode } from "react";

export type TextDirection = "ltr" | "rtl";

/**
 * Tells Radix-based components (drawer, menus, selects…) the reading direction.
 * Set `dir` on <html> as well; this provider covers keyboard navigation and positioning.
 */
export function DirectionProvider({ dir, children }: { dir: TextDirection; children: ReactNode }) {
  return <Direction.Provider dir={dir}>{children}</Direction.Provider>;
}

export const useDirection = Direction.useDirection;
