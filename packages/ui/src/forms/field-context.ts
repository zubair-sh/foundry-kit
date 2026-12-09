import { createContext, useContext, type AriaAttributes } from "react";

export type FieldContextValue = {
  /** id of the control; the label points at it. */
  id: string;
  /** id of the label element, for controls labelled with aria-labelledby (radio groups). */
  labelId: string;
  hintId?: string;
  errorId?: string;
  invalid: boolean;
  required?: boolean;
  disabled?: boolean;
};

export const FieldContext = createContext<FieldContextValue | null>(null);

/** The surrounding <Field>, if any. Use it to wire up custom controls. */
export function useFieldContext() {
  return useContext(FieldContext);
}

type ControlProps = {
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: AriaAttributes["aria-invalid"];
  required?: boolean;
  disabled?: boolean;
};

/**
 * Fill in a control's id, aria-describedby, aria-invalid, required and disabled from the surrounding <Field>.
 * Props passed directly always win. Pass `{ required: false }` for elements that don't support `required` (buttons).
 */
export function useFieldControl<P extends ControlProps>(props: P, options: { required?: boolean } = {}): P {
  const field = useContext(FieldContext);
  if (!field) return props;
  const describedBy = [props["aria-describedby"], field.errorId ?? field.hintId].filter(Boolean).join(" ") || undefined;
  return {
    ...props,
    id: props.id ?? field.id,
    "aria-describedby": describedBy,
    "aria-invalid": props["aria-invalid"] ?? (field.invalid || undefined),
    ...(options.required === false ? {} : { required: props.required ?? field.required }),
    disabled: props.disabled ?? field.disabled,
  };
}
