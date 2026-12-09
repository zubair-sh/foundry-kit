import { cn } from "@foundry-kit/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ReactElement } from "react";

export const iconVariants = cva("shrink-0", {
  variants: {
    size: {
      xs: "size-3",
      sm: "size-4",
      md: "size-5",
      lg: "size-6",
      xl: "size-8",
    },
    tone: {
      inherit: "",
      muted: "text-muted-foreground",
      primary: "text-primary",
      success: "text-success",
      warning: "text-warning",
      destructive: "text-destructive",
    },
    flipRtl: {
      true: "rtl:-scale-x-100",
    },
  },
  defaultVariants: { size: "sm", tone: "inherit" },
});

export type IconProps = VariantProps<typeof iconVariants> & {
  /** One icon element, e.g. `<ShoppingCart />` from lucide-react. */
  children: ReactElement;
  /**
   * Accessible name. Give one when the icon carries meaning on its own (no visible text next to it);
   * leave it out for decorative icons, which are then hidden from screen readers.
   */
  label?: string;
  className?: string;
};

/**
 * Sizes, colors and labels an icon consistently.
 * Set `flipRtl` on directional icons (arrows, chevrons) so they mirror in RTL.
 */
export function Icon({ children, label, size, tone, flipRtl, className }: IconProps) {
  return (
    <Slot.Root
      data-slot="icon"
      className={cn(iconVariants({ size, tone, flipRtl }), className)}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
    >
      {children}
    </Slot.Root>
  );
}
