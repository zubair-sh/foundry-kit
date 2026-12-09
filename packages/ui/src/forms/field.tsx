import { cn } from "@foundry-kit/utils";
import { useId, type ReactNode } from "react";
import { FieldContext } from "./field-context";
import { Label } from "./label";

export type FieldLayoutProps = {
  /** id of the control inside. Optional: one is generated and passed to the control automatically. */
  id?: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  /** Marks the control required and shows an asterisk. */
  required?: boolean;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
};

/**
 * Label, control, hint and error message, laid out consistently (`<Field>` without `type`). All text comes from the app.
 * Controls from this kit inside a Field get their id, aria-describedby, aria-invalid, required and
 * disabled automatically.
 */
export function FieldLayout({
  id: idProp,
  label,
  hint,
  error,
  required,
  disabled,
  className,
  children,
}: FieldLayoutProps) {
  const autoId = useId();
  const id = idProp ?? `field${autoId.replace(/:/g, "")}`;
  const labelId = `${id}-label`;
  const hintId = hint && !error ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <FieldContext.Provider value={{ id, labelId, hintId, errorId, invalid: Boolean(error), required, disabled }}>
      <div data-slot="field" data-invalid={error ? true : undefined} className={cn("grid gap-1.5", className)}>
        <Label id={labelId} htmlFor={id}>
          {label}
          {required && (
            <span aria-hidden className="text-destructive">
              *
            </span>
          )}
        </Label>
        {children}
        {hintId && (
          <p id={hintId} className="text-xs text-muted-foreground">
            {hint}
          </p>
        )}
        {errorId && (
          <p id={errorId} role="alert" className="text-xs text-destructive">
            {error}
          </p>
        )}
      </div>
    </FieldContext.Provider>
  );
}

/** Label, hint and error props that every field control accepts as a shortcut for wrapping it in <Field>. */
export type FieldShorthandProps = {
  /** Wraps the control in a <Field> with this label. */
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  /** Class for the surrounding Field (when `label` is set). */
  fieldClassName?: string;
};

/**
 * Wrap `control` in a Field when the shorthand props ask for one.
 * Used by every control so `<Input label="Name" error={…} />` equals `<Field label="Name" error={…}><Input /></Field>`.
 */
export function withField(
  { label, hint, error, fieldClassName }: FieldShorthandProps,
  control: { id?: string; required?: boolean; disabled?: boolean },
  render: () => ReactNode,
) {
  if (label === undefined) return render();
  return (
    <FieldLayout
      id={control.id}
      label={label}
      hint={hint}
      error={error}
      required={control.required}
      disabled={control.disabled}
      className={fieldClassName}
    >
      {render()}
    </FieldLayout>
  );
}
