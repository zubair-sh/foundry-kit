import { cn } from "@foundry-kit/utils";
import type { ComponentProps, ReactNode } from "react";

export type EmptyStateProps = Omit<ComponentProps<"div">, "title"> & {
  /** An icon (lucide etc.) shown in a soft circle above the title. */
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Buttons or links, e.g. "New order". */
  actions?: ReactNode;
  /** Draw a dashed border around it (for empty areas inside a page). */
  bordered?: boolean;
};

/** What to show where there is nothing yet: no orders, no results, a section still to come. */
export function EmptyState({ icon, title, description, actions, bordered, className, ...props }: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "flex flex-col items-center justify-center gap-2 px-6 py-12 text-center",
        bordered && "rounded-xl border border-dashed",
        className,
      )}
      {...props}
    >
      {icon && (
        <div className="mb-2 grid size-12 place-items-center rounded-full bg-muted text-muted-foreground [&_svg]:size-6">
          {icon}
        </div>
      )}
      <p className="text-base font-semibold">{title}</p>
      {description && <p className="max-w-sm text-sm text-muted-foreground">{description}</p>}
      {actions && <div className="mt-3 flex flex-wrap items-center justify-center gap-2">{actions}</div>}
    </div>
  );
}
