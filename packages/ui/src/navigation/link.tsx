import { cn } from "@foundry-kit/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { ArrowUpRight } from "lucide-react";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";

export const linkVariants = cva(
  "inline-flex items-center gap-1 rounded-sm font-medium underline-offset-4 transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
  {
    variants: {
      variant: {
        default: "text-primary hover:text-primary/80",
        muted: "text-muted-foreground hover:text-foreground",
        plain: "text-foreground",
      },
      underline: {
        hover: "hover:underline",
        always: "underline",
        none: "no-underline",
      },
    },
    defaultVariants: { variant: "default", underline: "hover" },
  },
);

export type LinkProps = ComponentProps<"a"> &
  VariantProps<typeof linkVariants> & {
    /**
     * Render your router's link instead of <a>, e.g.
     * `<Link asChild><NextLink href="/orders">Orders</NextLink></Link>`
     */
    asChild?: boolean;
    /** Opens in a new tab with safe `rel`, and shows an outward arrow. */
    external?: boolean;
    /** Screen-reader note for external links; pass a translated string. */
    externalLabel?: string;
  };

/** Styled text link, router-agnostic via `asChild`. */
export function Link({
  asChild,
  external,
  externalLabel = "(opens in a new tab)",
  variant,
  underline,
  className,
  children,
  target,
  rel,
  ...props
}: LinkProps) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      data-slot="link"
      className={cn(linkVariants({ variant, underline }), className)}
      target={external ? "_blank" : target}
      rel={external ? (rel ?? "noopener noreferrer") : rel}
      {...props}
    >
      <Slot.Slottable>{children}</Slot.Slottable>
      {external && (
        <>
          <ArrowUpRight aria-hidden className="size-3.5 shrink-0 rtl:-scale-x-100" />
          <span className="sr-only">{externalLabel}</span>
        </>
      )}
    </Comp>
  );
}
