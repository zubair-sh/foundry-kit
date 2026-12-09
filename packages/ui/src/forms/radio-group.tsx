import { cn } from "@foundry-kit/utils";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { useId, type ComponentProps, type ReactNode } from "react";
import { ChoiceLabel, describedBy } from "./choice-label";
import { withField, type FieldShorthandProps } from "./field";
import { useFieldContext, useFieldControl } from "./field-context";
import type { Option } from "./options";

/** A set of options where exactly one can be chosen. Arrow keys move between options. */
export type RadioGroupRootProps = ComponentProps<typeof RadioGroupPrimitive.Root> &
  FieldShorthandProps & {
    /** Render the items from data instead of children. */
    options?: Option[];
  };

export function RadioGroupRoot({
  label,
  hint,
  error,
  fieldClassName,
  options,
  children,
  ...rest
}: RadioGroupRootProps) {
  return withField({ label, hint, error, fieldClassName }, rest, () => (
    <RadioGroupControl {...rest}>
      {options
        ? options.map((option) => (
            <RadioGroupItem
              key={option.value}
              value={option.value}
              label={option.label}
              description={option.description}
              disabled={option.disabled}
            />
          ))
        : children}
    </RadioGroupControl>
  ));
}

function RadioGroupControl({ className, ...rest }: ComponentProps<typeof RadioGroupPrimitive.Root>) {
  const field = useFieldContext();
  const props = useFieldControl(rest);
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      // Inside a Field, the Field's label names the group.
      aria-labelledby={field?.labelId}
      className={cn("grid gap-3", className)}
      {...props}
    />
  );
}

export type RadioGroupItemProps = ComponentProps<typeof RadioGroupPrimitive.Item> & {
  label?: ReactNode;
  description?: ReactNode;
};

export function RadioGroupItem({ label, description, className, id: idProp, ...props }: RadioGroupItemProps) {
  const autoId = useId();
  const id = idProp ?? `radio${autoId.replace(/:/g, "")}`;
  return (
    <ChoiceLabel id={id} label={label} description={description}>
      <RadioGroupPrimitive.Item
        data-slot="radio-group-item"
        {...props}
        id={id}
        aria-describedby={describedBy(id, description, props["aria-describedby"])}
        className={cn(
          "mt-0.5 aspect-square size-4 shrink-0 rounded-full border border-input shadow-xs transition-shadow outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary",
          "aria-invalid:border-destructive",
          className,
        )}
      >
        <RadioGroupPrimitive.Indicator className="grid size-full place-items-center">
          <span className="size-2 rounded-full bg-primary" />
        </RadioGroupPrimitive.Indicator>
      </RadioGroupPrimitive.Item>
    </ChoiceLabel>
  );
}
