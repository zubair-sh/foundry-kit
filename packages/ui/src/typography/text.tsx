import { cn } from "@foundry-kit/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps, ElementType } from "react";

export const textVariants = cva("", {
  variants: {
    variant: {
      display: "text-4xl font-bold tracking-tight md:text-5xl",
      h1: "text-3xl font-bold tracking-tight",
      h2: "text-2xl font-semibold tracking-tight",
      h3: "text-xl font-semibold",
      h4: "text-lg font-semibold",
      lead: "text-lg text-muted-foreground",
      body: "text-base",
      small: "text-sm",
      caption: "text-xs",
      code: "rounded bg-muted px-1.5 py-0.5 font-mono text-sm",
    },
    tone: {
      default: "",
      muted: "text-muted-foreground",
      primary: "text-primary",
      success: "text-success",
      warning: "text-warning",
      destructive: "text-destructive",
    },
    weight: {
      normal: "font-normal",
      medium: "font-medium",
      semibold: "font-semibold",
      bold: "font-bold",
    },
    align: {
      start: "text-start",
      center: "text-center",
      end: "text-end",
    },
    truncate: {
      true: "truncate",
    },
  },
  defaultVariants: { variant: "body", tone: "default" },
});

type TextVariant = NonNullable<VariantProps<typeof textVariants>["variant"]>;

const defaultElement: Record<TextVariant, ElementType> = {
  display: "h1",
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  lead: "p",
  body: "p",
  small: "p",
  caption: "span",
  code: "code",
};

export type TextElement =
  "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "div" | "label" | "strong" | "em" | "code";

export type TextProps = Omit<ComponentProps<"p">, "color"> &
  VariantProps<typeof textVariants> & {
    /** HTML element to render. Defaults by variant (h1 → <h1>, body → <p>, caption → <span>…). */
    as?: TextElement;
    /** Render the child element (for example a link) with text styles. */
    asChild?: boolean;
  };

/** Typography with theme-aware sizes and tones. Styling and semantics are separate: `variant` sets the look, `as` the element. */
export function Text({ as, asChild, variant, tone, weight, align, truncate, className, ...props }: TextProps) {
  const Comp: ElementType = asChild ? Slot.Root : (as ?? defaultElement[variant ?? "body"]);
  return (
    <Comp
      data-slot="text"
      className={cn(textVariants({ variant, tone, weight, align, truncate }), className)}
      {...props}
    />
  );
}
