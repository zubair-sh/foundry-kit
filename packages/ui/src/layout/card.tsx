import { cn } from "@foundry-kit/utils";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";

export type CardRootProps = ComponentProps<"div"> & {
  /** Render the child element (for example a link) as the card, keeping card styles. */
  asChild?: boolean;
};

/** A bordered surface grouping related content: a header, content and an optional footer. */
export function CardRoot({ asChild, className, ...props }: CardRootProps) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="card"
      className={cn("flex flex-col gap-6 rounded-xl border bg-card py-6 text-card-foreground shadow-sm", className)}
      {...props}
    />
  );
}

/** Title, description and an optional action in the top end corner. */
export function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto]",
        className,
      )}
      {...props}
    />
  );
}

export type CardTitleProps = ComponentProps<"h3"> & {
  /** Render a different heading level, e.g. `<Card.Title asChild><h2>…</h2></Card.Title>`. */
  asChild?: boolean;
};

export function CardTitle({ asChild, className, ...props }: CardTitleProps) {
  const Comp = asChild ? Slot.Root : "h3";
  return <Comp data-slot="card-title" className={cn("leading-none font-semibold", className)} {...props} />;
}

export function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return <p data-slot="card-description" className={cn("text-sm text-muted-foreground", className)} {...props} />;
}

/** Sits beside the title (top end), e.g. a menu or a button. */
export function CardAction({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", className)}
      {...props}
    />
  );
}

export function CardContent({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("px-6", className)} {...props} />;
}

export function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-footer" className={cn("flex items-center gap-2 px-6", className)} {...props} />;
}
