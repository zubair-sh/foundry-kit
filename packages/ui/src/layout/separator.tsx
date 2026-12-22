import { cn } from "@foundry-kit/utils";
import type { ComponentProps, ReactNode } from "react";

export type SeparatorProps = ComponentProps<"div"> & {
  orientation?: "horizontal" | "vertical";
  /** Text in the middle of a horizontal line, e.g. "or" between sign-in options. */
  label?: ReactNode;
};

/** A thin line between content. Purely visual unless it has a label. */
export function Separator({ orientation = "horizontal", label, className, ...props }: SeparatorProps) {
  if (label !== undefined && orientation === "horizontal") {
    return (
      <div
        data-slot="separator"
        role="separator"
        aria-orientation="horizontal"
        className={cn("flex items-center gap-3 text-xs text-muted-foreground uppercase", className)}
        {...props}
      >
        <span aria-hidden className="h-px flex-1 bg-border" />
        {label}
        <span aria-hidden className="h-px flex-1 bg-border" />
      </div>
    );
  }
  return (
    <div
      data-slot="separator"
      role="none"
      className={cn(
        "shrink-0 bg-border",
        orientation === "horizontal" ? "h-px w-full" : "w-px self-stretch",
        className,
      )}
      {...props}
    />
  );
}
