import { cn } from "@foundry-kit/utils";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

export type StatProps = Omit<ComponentProps<"div">, "children"> & {
  label: ReactNode;
  /** Already formatted: "48", "Rs 184,575", "4.2%". */
  value: ReactNode;
  /** Change against an earlier period, e.g. "+12%" with trend "up". */
  change?: {
    value: ReactNode;
    trend: "up" | "down" | "flat";
    /** Whether up is good (default) or bad (costs, returns). */ positive?: "up" | "down";
  };
  /** Small text under the value: "vs yesterday", "8 overdue". */
  hint?: ReactNode;
};

/** One figure on a dashboard: label, value, and optionally its change. */
export function Stat({ label, value, change, hint, className, ...props }: StatProps) {
  const good = change && change.trend !== "flat" && change.trend === (change.positive ?? "up");
  return (
    <div
      data-slot="stat"
      className={cn("grid gap-1 rounded-xl border bg-card p-5 text-card-foreground shadow-sm", className)}
      {...props}
    >
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
      {(change || hint) && (
        <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
          {change && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 font-medium [&_svg]:size-3.5",
                change.trend === "flat" ? "text-muted-foreground" : good ? "text-success" : "text-destructive",
              )}
            >
              {change.trend === "up" && <ArrowUpRight aria-hidden />}
              {change.trend === "down" && <ArrowDownRight aria-hidden />}
              {change.value}
            </span>
          )}
          {hint}
        </p>
      )}
    </div>
  );
}
