import type { ReactNode } from "react";

/** Inline code label for demo text (prop names, components). */
export function Code({ children }: { children: ReactNode }) {
  return <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs">{children}</span>;
}
