import type { ReactNode } from "react";

/** Tiny local label for demos (not part of the kit yet). */
export function Badge({ children }: { children: ReactNode }) {
  return <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs">{children}</span>;
}
