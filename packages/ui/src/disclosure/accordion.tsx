import { cn } from "@foundry-kit/utils";
import { ChevronDown } from "lucide-react";
import { Accordion as AccordionPrimitive } from "radix-ui";
import { createContext, useContext, type ComponentProps } from "react";

/**
 * - plain: items divided by lines, no outer border (FAQ lists)
 * - contained: one bordered box with dividers (settings panels)
 * - separated: every item is its own bordered card
 */
export type AccordionVariant = "plain" | "contained" | "separated";

const VariantContext = createContext<AccordionVariant>("plain");

const rootClasses: Record<AccordionVariant, string> = {
  plain: "",
  contained: "rounded-lg border",
  separated: "grid gap-2",
};

const itemClasses: Record<AccordionVariant, string> = {
  plain: "border-b last:border-b-0",
  contained: "border-b px-4 last:border-b-0",
  separated: "rounded-lg border px-4",
};

export type AccordionRootProps = ComponentProps<typeof AccordionPrimitive.Root> & {
  variant?: AccordionVariant;
};

/**
 * Stacked sections that expand and collapse.
 * `type="single"` opens one at a time (add `collapsible` to allow closing it); `type="multiple"` opens any number.
 */
export function AccordionRoot({ variant = "plain", className, ...props }: AccordionRootProps) {
  return (
    <VariantContext.Provider value={variant}>
      <AccordionPrimitive.Root
        data-slot="accordion"
        data-variant={variant}
        className={cn(rootClasses[variant], className)}
        {...props}
      />
    </VariantContext.Provider>
  );
}

export function AccordionItem({ className, ...props }: ComponentProps<typeof AccordionPrimitive.Item>) {
  const variant = useContext(VariantContext);
  return (
    <AccordionPrimitive.Item data-slot="accordion-item" className={cn(itemClasses[variant], className)} {...props} />
  );
}

export function AccordionTrigger({ className, children, ...props }: ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "flex flex-1 items-start justify-between gap-4 rounded-md py-4 text-start text-sm font-medium transition-all outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
          "group/accordion-trigger [&_svg]:size-4 [&_svg]:shrink-0",
          className,
        )}
        {...props}
      >
        {children}
        <ChevronDown
          aria-hidden
          className="pointer-events-none mt-0.5 text-muted-foreground transition-transform duration-200 group-data-[state=open]/accordion-trigger:rotate-180"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

export function AccordionContent({ className, children, ...props }: ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content data-slot="accordion-content" className="overflow-hidden text-sm" {...props}>
      <div className={cn("pb-4 text-muted-foreground", className)}>{children}</div>
    </AccordionPrimitive.Content>
  );
}
