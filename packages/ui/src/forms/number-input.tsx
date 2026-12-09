import { Minus, Plus } from "lucide-react";
import { useRef } from "react";
import { mergeRefs } from "../lib/merge-refs";
import { Input, type InputProps } from "./input";

export type NumberInputProps = Omit<InputProps, "type" | "end"> & {
  /** Hide the − and + buttons. */
  hideStepper?: boolean;
  /** Accessible labels for the stepper buttons; pass translated strings. */
  incrementLabel?: string;
  decrementLabel?: string;
};

const stepButton =
  "grid size-6 place-items-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-50";

/**
 * Number field with − and + buttons. Honors min, max and step; arrow keys work too.
 * Works controlled (value + onChange) or uncontrolled, and submits with forms.
 */
export function NumberInput({
  hideStepper,
  incrementLabel = "Increase",
  decrementLabel = "Decrease",
  className,
  ref,
  start,
  ...props
}: NumberInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  function step(direction: 1 | -1) {
    const el = inputRef.current;
    if (!el || el.disabled || el.readOnly) return;
    try {
      if (direction > 0) el.stepUp();
      else el.stepDown();
    } catch {
      return;
    }
    // stepUp/stepDown don't fire events; React listens for "input" to call onChange.
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.focus();
  }

  return (
    <Input
      ref={mergeRefs(inputRef, ref)}
      type="number"
      inputMode="decimal"
      // The browser's own spin buttons are hidden in styles.css; ours replace them.
      data-number-input=""
      className={className}
      start={
        hideStepper ? (
          start
        ) : (
          <>
            {start}
            <button
              type="button"
              tabIndex={-1}
              aria-label={decrementLabel}
              disabled={props.disabled}
              className={stepButton}
              onClick={() => step(-1)}
            >
              <Minus />
            </button>
          </>
        )
      }
      end={
        hideStepper ? undefined : (
          <button
            type="button"
            tabIndex={-1}
            aria-label={incrementLabel}
            disabled={props.disabled}
            className={stepButton}
            onClick={() => step(1)}
          >
            <Plus />
          </button>
        )
      }
      {...props}
    />
  );
}
