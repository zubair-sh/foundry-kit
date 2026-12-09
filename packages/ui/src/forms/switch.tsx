import { cn } from "@foundry-kit/utils";
import { Switch as SwitchPrimitive } from "radix-ui";
import { useId, type ComponentProps, type ReactNode } from "react";
import { ChoiceLabel, describedBy } from "./choice-label";
import { useFieldControl } from "./field-context";

export type SwitchProps = ComponentProps<typeof SwitchPrimitive.Root> & {
  label?: ReactNode;
  description?: ReactNode;
  /** Error message below the label; also marks the control invalid. */
  error?: string;
};

/** On/off toggle for settings that apply immediately. The thumb slides the other way in RTL. */
export function Switch({ label, description, error, className, ...rest }: SwitchProps) {
  const props = useFieldControl(rest);
  const autoId = useId();
  const id = props.id ?? `switch${autoId.replace(/:/g, "")}`;

  return (
    <ChoiceLabel id={id} label={label} description={description} error={error}>
      <SwitchPrimitive.Root
        data-slot="switch"
        {...props}
        id={id}
        aria-describedby={describedBy(id, description, props["aria-describedby"], error)}
        aria-invalid={error ? true : props["aria-invalid"]}
        className={cn(
          "peer inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-transparent shadow-xs transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
          "data-[state=checked]:bg-primary data-[state=unchecked]:bg-input",
          className,
        )}
      >
        <SwitchPrimitive.Thumb
          data-slot="switch-thumb"
          className="pointer-events-none block size-4 rounded-full bg-background shadow-sm ring-0 transition-transform data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0 rtl:data-[state=checked]:-translate-x-4"
        />
      </SwitchPrimitive.Root>
    </ChoiceLabel>
  );
}
