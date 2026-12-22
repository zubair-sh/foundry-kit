import { cn } from "@foundry-kit/utils";
import { cva } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";

export type BadgeTone = "neutral" | "info" | "success" | "warning" | "destructive";

// Text stays the foreground color; the dot and tint carry the tone, so every tone stays readable.
const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap text-foreground [&_svg]:size-3 [&_svg]:shrink-0",
  {
    variants: {
      tone: {
        neutral: "border-border bg-muted",
        info: "border-primary/30 bg-primary/10",
        success: "border-success/40 bg-success/10",
        warning: "border-warning/50 bg-warning/15",
        destructive: "border-destructive/40 bg-destructive/10",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

const dotTone: Record<BadgeTone, string> = {
  neutral: "bg-muted-foreground",
  info: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
};

export type BadgeProps = ComponentProps<"span"> & {
  /** Same tones as Alert. Defaults to "neutral". */
  tone?: BadgeTone;
  /** Show a dot in the tone's color before the text. Defaults to true; set false when you pass an icon. */
  dot?: boolean;
  /** Render the child element (e.g. a link) as the badge. */
  asChild?: boolean;
};

/** A short status label: "Delivered", "Pending", "3 new". */
export function Badge({ tone = "neutral", dot = true, asChild, className, children, ...props }: BadgeProps) {
  const Comp = asChild ? Slot.Root : "span";
  return (
    <Comp data-slot="badge" data-tone={tone} className={cn(badgeVariants({ tone }), className)} {...props}>
      {asChild ? (
        children
      ) : (
        <>
          {dot && <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", dotTone[tone])} />}
          {children}
        </>
      )}
    </Comp>
  );
}
