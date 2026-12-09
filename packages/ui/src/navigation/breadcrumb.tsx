import { cn } from "@foundry-kit/utils";
import { ChevronRight, MoreHorizontal } from "lucide-react";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";

export type BreadcrumbRootProps = ComponentProps<"nav"> & {
  /** Accessible name for the landmark; pass a translated string. */
  label?: string;
};

/** Shows where the current page sits in the app's hierarchy. */
export function BreadcrumbRoot({ label = "Breadcrumb", ...props }: BreadcrumbRootProps) {
  return <nav data-slot="breadcrumb" aria-label={label} {...props} />;
}

export function BreadcrumbList({ className, ...props }: ComponentProps<"ol">) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn("flex flex-wrap items-center gap-1.5 text-sm break-words text-muted-foreground", className)}
      {...props}
    />
  );
}

export function BreadcrumbItem({ className, ...props }: ComponentProps<"li">) {
  return <li data-slot="breadcrumb-item" className={cn("inline-flex items-center gap-1.5", className)} {...props} />;
}

export type BreadcrumbLinkProps = ComponentProps<"a"> & {
  /**
   * Render your router's link instead of <a>, e.g.
   * `<Breadcrumb.Link asChild><NextLink href="/orders">Orders</NextLink></Breadcrumb.Link>`
   */
  asChild?: boolean;
};

export function BreadcrumbLink({ asChild, className, ...props }: BreadcrumbLinkProps) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      data-slot="breadcrumb-link"
      className={cn(
        "rounded-sm transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className,
      )}
      {...props}
    />
  );
}

/** The current page: not a link, marked with aria-current. */
export function BreadcrumbPage({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-page"
      aria-current="page"
      className={cn("font-medium text-foreground", className)}
      {...props}
    />
  );
}

/** Divider between items. Defaults to a chevron that points the right way in RTL. */
export function BreadcrumbSeparator({ children, className, ...props }: ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden
      className={cn("[&>svg]:size-3.5", className)}
      {...props}
    >
      {children ?? <ChevronRight className="rtl:-scale-x-100" />}
    </li>
  );
}

export type BreadcrumbEllipsisProps = ComponentProps<"span"> & {
  /** Screen-reader text for collapsed items; pass a translated string. */
  label?: string;
};

/** Stands in for collapsed middle items on long paths. */
export function BreadcrumbEllipsis({ label = "More", className, ...props }: BreadcrumbEllipsisProps) {
  return (
    <span data-slot="breadcrumb-ellipsis" className={cn("grid size-6 place-items-center", className)} {...props}>
      <MoreHorizontal aria-hidden className="size-4" />
      <span className="sr-only">{label}</span>
    </span>
  );
}
