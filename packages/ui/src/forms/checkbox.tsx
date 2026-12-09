import { cn } from "@foundry-kit/utils";
import { Check, Minus } from "lucide-react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import { useId, useState, type ComponentProps, type FocusEventHandler, type ReactNode } from "react";
import { ChoiceLabel, describedBy } from "./choice-label";
import { withField, type FieldShorthandProps } from "./field";
import { FieldContext, useFieldContext, useFieldControl } from "./field-context";
import type { Option } from "./options";

export type SingleCheckboxProps = ComponentProps<typeof CheckboxPrimitive.Root> & {
  /** Text beside the box; clicking it toggles the box. */
  label?: ReactNode;
  description?: ReactNode;
  /** Error message below the label; also marks the control invalid. */
  error?: string;
};

/**
 * Several values to tick from a list (`options`). Value is a `string[]`; with `name`, each ticked value is
 * submitted under that name. `label`, `hint` and `error` describe the whole group.
 */
export type CheckboxGroupProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> &
  FieldShorthandProps & {
    options: Option[];
    value?: string[];
    defaultValue?: string[];
    onValueChange?: (value: string[]) => void;
    name?: string;
    required?: boolean;
    disabled?: boolean;
    onBlur?: FocusEventHandler<HTMLElement>;
  };

export type CheckboxProps = SingleCheckboxProps | CheckboxGroupProps;

/**
 * One checkbox (`label` beside the box, `checked="indeterminate"` supported, submits "on"), or with `options`
 * a group of checkboxes whose value is a list of the ticked options.
 */
export function Checkbox(props: CheckboxProps) {
  if ("options" in props && props.options) return <CheckboxGroup {...props} />;
  return <SingleCheckbox {...(props as SingleCheckboxProps)} />;
}

export function CheckboxGroup({ label, hint, error, fieldClassName, ...rest }: CheckboxGroupProps) {
  return withField({ label, hint, error, fieldClassName }, rest, () => <CheckboxGroupControl {...rest} />);
}

function CheckboxGroupControl({
  options,
  value: valueProp,
  defaultValue = [],
  onValueChange,
  name,
  className,
  onBlur,
  ...rest
}: Omit<CheckboxGroupProps, keyof FieldShorthandProps>) {
  const field = useFieldContext();
  const { required, disabled, ...props } = useFieldControl(rest);
  const [internal, setInternal] = useState(defaultValue);
  const value = valueProp ?? internal;
  const autoId = useId();
  const baseId = props.id ?? `checkbox-group${autoId.replace(/:/g, "")}`;

  function toggle(optionValue: string, checked: boolean) {
    const next = checked ? [...value, optionValue] : value.filter((v) => v !== optionValue);
    // Keep the order of `options`, not the order of clicks.
    const ordered = options.map((o) => o.value).filter((v) => next.includes(v));
    if (valueProp === undefined) setInternal(ordered);
    onValueChange?.(ordered);
  }

  return (
    <div
      role="group"
      data-slot="checkbox-group"
      aria-labelledby={field?.labelId}
      aria-required={required || undefined}
      onBlur={onBlur}
      className={cn("grid gap-3", className)}
      {...props}
      id={undefined}
    >
      {/* The group is the field; the boxes inside get their own ids and don't read the Field's. */}
      <FieldContext.Provider value={null}>
        {options.map((option, index) => (
          <SingleCheckbox
            key={option.value}
            // The Field's label points at the first box.
            id={index === 0 ? baseId : `${baseId}-${index}`}
            name={name}
            value={option.value}
            label={option.label}
            description={option.description}
            disabled={disabled || option.disabled}
            checked={value.includes(option.value)}
            onCheckedChange={(checked) => toggle(option.value, checked === true)}
            aria-invalid={props["aria-invalid"]}
          />
        ))}
      </FieldContext.Provider>
    </div>
  );
}

function SingleCheckbox({ label, description, error, className, ...rest }: SingleCheckboxProps) {
  const props = useFieldControl(rest);
  const autoId = useId();
  const id = props.id ?? `checkbox${autoId.replace(/:/g, "")}`;

  return (
    <ChoiceLabel id={id} label={label} description={description} error={error}>
      <CheckboxPrimitive.Root
        data-slot="checkbox"
        {...props}
        id={id}
        aria-describedby={describedBy(id, description, props["aria-describedby"], error)}
        aria-invalid={error ? true : props["aria-invalid"]}
        className={cn(
          "peer mt-0.5 size-4 shrink-0 rounded-[4px] border border-input shadow-xs transition-shadow outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
          "data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground",
          "data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground",
          "aria-invalid:border-destructive aria-invalid:ring-destructive/20",
          className,
        )}
      >
        <CheckboxPrimitive.Indicator className="grid place-content-center text-current">
          <Check className="size-3.5 in-data-[state=indeterminate]:hidden" />
          <Minus className="hidden size-3.5 in-data-[state=indeterminate]:block" />
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
    </ChoiceLabel>
  );
}
