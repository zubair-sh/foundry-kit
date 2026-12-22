import {
  Checkbox,
  CheckboxGroup,
  DateInput,
  DateTimeInput,
  FieldLayout,
  FileInput,
  Input,
  NumberInput,
  PasswordInput,
  PhoneInput,
  RadioGroupRoot,
  SelectContent,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  Switch,
  Textarea,
  TimeInput,
  type CheckboxGroupProps,
  type DateInputProps,
  type FieldShorthandProps,
  type FileInputProps,
  type InputProps,
  type NumberInputProps,
  type PasswordInputProps,
  type PhoneInputProps,
  type RadioGroupRootProps,
  type SelectRootProps,
  type SingleCheckboxProps,
  type SwitchProps,
  type TextareaProps,
} from "../client";
import type { ComponentProps, ComponentType, ReactNode } from "react";
import {
  get,
  useController,
  useFormContext,
  type ControllerFieldState,
  type ControllerRenderProps,
  type FieldValues,
  type RegisterOptions,
} from "react-hook-form";
import { useRequiredByValidations } from "./form";

/** The error message React Hook Form (or your Zod schema) produced for a field, if any. */
export function useFieldError(name: string): string | undefined {
  const { formState } = useFormContext();
  const error = get(formState.errors, name) as { message?: unknown } | undefined;
  return typeof error?.message === "string" ? error.message : undefined;
}

type Named = {
  /** Field name in the form values; dot paths work ("address.city", "items.0.qty"). */
  name: string;
  /** Extra React Hook Form rules; usually not needed with a Zod resolver. */
  rules?: RegisterOptions;
};

/* -------------------------------------------------------------------------------------------------
 * Native inputs: registered (uncontrolled, fast).
 * -----------------------------------------------------------------------------------------------*/

/** Props of a registered field: the control's props, with `name` (and `rules`) instead of value handling. */
export type RegisteredFieldProps<P> = Omit<P, "name" | "error"> & Named;

function createRegisteredField<P extends object>(
  Component: ComponentType<P>,
  displayName: string,
  defaultRules?: RegisterOptions,
) {
  function RegisteredField({ name, rules, ...props }: RegisteredFieldProps<P>) {
    const { register } = useFormContext();
    const error = useFieldError(name);
    const required = useRequiredByValidations(name);
    const registered = register(name, { ...defaultRules, ...rules } as RegisterOptions);
    return (
      <Component
        {...(props as P)}
        {...registered}
        required={(props as { required?: boolean }).required ?? (required || undefined)}
        error={error}
      />
    );
  }
  RegisteredField.displayName = displayName;
  return RegisteredField;
}

export const FormInput = createRegisteredField<InputProps>(Input, "FormInput");
export const FormTextarea = createRegisteredField<TextareaProps>(Textarea, "FormTextarea");
export const FormPasswordInput = createRegisteredField<PasswordInputProps>(PasswordInput, "FormPasswordInput");
export const FormPhoneInput = createRegisteredField<PhoneInputProps>(PhoneInput, "FormPhoneInput");
export const FormDateInput = createRegisteredField<DateInputProps>(DateInput, "FormDateInput");
export const FormTimeInput = createRegisteredField<DateInputProps>(TimeInput, "FormTimeInput");
export const FormDateTimeInput = createRegisteredField<DateInputProps>(DateTimeInput, "FormDateTimeInput");
/** Empty input becomes `undefined` (not 0), so Zod can tell "missing" from zero. */
export const FormNumberInput = createRegisteredField<NumberInputProps>(NumberInput, "FormNumberInput", {
  setValueAs: (value: unknown) => (value === "" || value === null || value === undefined ? undefined : Number(value)),
});

/* -------------------------------------------------------------------------------------------------
 * Custom controls: controlled through useController.
 * -----------------------------------------------------------------------------------------------*/

export type FormSelectProps = Omit<SelectRootProps, "name" | "value" | "defaultValue" | "onValueChange" | "error"> &
  Named & {
    placeholder?: ReactNode;
    /** Select.Item, Select.Group… Not needed with `options`. */
    children?: ReactNode;
  };

export function FormSelect({ name, rules, placeholder, options, triggerProps, children, ...props }: FormSelectProps) {
  const {
    field: { ref, value, onChange, onBlur, disabled },
  } = useController({ name, rules });
  const error = useFieldError(name);
  const required = useRequiredByValidations(name);
  const trigger = { ...triggerProps, ref, onBlur };
  return (
    <SelectRoot
      {...props}
      name={name}
      value={value ?? ""}
      onValueChange={onChange}
      disabled={props.disabled ?? disabled}
      required={props.required ?? (required || undefined)}
      error={error}
      options={options}
      placeholder={placeholder}
      triggerProps={trigger}
    >
      {options ? null : (
        <>
          <SelectTrigger {...trigger}>
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>{children}</SelectContent>
        </>
      )}
    </SelectRoot>
  );
}

export type FormRadioGroupProps = Omit<
  RadioGroupRootProps,
  "name" | "value" | "defaultValue" | "onValueChange" | "error"
> &
  Named;

export function FormRadioGroup({ name, rules, ...props }: FormRadioGroupProps) {
  const {
    field: { ref, value, onChange, onBlur, disabled },
  } = useController({ name, rules });
  const error = useFieldError(name);
  const required = useRequiredByValidations(name);
  return (
    <RadioGroupRoot
      {...props}
      disabled={props.disabled ?? disabled}
      ref={ref}
      name={name}
      value={value ?? ""}
      onValueChange={onChange}
      onBlur={onBlur}
      required={props.required ?? (required || undefined)}
      error={error}
    />
  );
}

export type FormCheckboxProps =
  | (Omit<SingleCheckboxProps, "name" | "checked" | "defaultChecked" | "onCheckedChange" | "error"> & Named)
  | (Omit<CheckboxGroupProps, "name" | "value" | "defaultValue" | "onValueChange" | "error"> & Named);

/**
 * One checkbox: value is a boolean (`true` when ticked).
 * With `options`: value is a `string[]` of the ticked options; validate with `z.array(z.enum([...]))`.
 */
export function FormCheckbox({ name, rules, ...props }: FormCheckboxProps) {
  const {
    field: { ref, value, onChange, onBlur, disabled },
  } = useController({ name, rules });
  const error = useFieldError(name);
  const required = useRequiredByValidations(name);

  if ("options" in props && props.options) {
    const group = props as CheckboxGroupProps;
    return (
      <CheckboxGroup
        {...group}
        disabled={group.disabled ?? disabled}
        name={name}
        value={Array.isArray(value) ? value : []}
        onValueChange={onChange}
        onBlur={onBlur}
        required={group.required ?? (required || undefined)}
        error={error}
      />
    );
  }

  const single = props as SingleCheckboxProps;
  return (
    <Checkbox
      {...single}
      disabled={single.disabled ?? disabled}
      ref={ref}
      name={name}
      checked={value === true}
      onCheckedChange={(checked) => onChange(checked === true)}
      onBlur={onBlur}
      required={single.required ?? (required || undefined)}
      error={error}
    />
  );
}

export type FormSwitchProps = Omit<SwitchProps, "name" | "checked" | "defaultChecked" | "onCheckedChange" | "error"> &
  Named;

/** Boolean value. */
export function FormSwitch({ name, rules, ...props }: FormSwitchProps) {
  const {
    field: { ref, value, onChange, onBlur, disabled },
  } = useController({ name, rules });
  const error = useFieldError(name);
  const required = useRequiredByValidations(name);
  return (
    <Switch
      {...props}
      disabled={props.disabled ?? disabled}
      ref={ref}
      name={name}
      checked={value === true}
      onCheckedChange={onChange}
      onBlur={onBlur}
      required={props.required ?? (required || undefined)}
      error={error}
    />
  );
}

export type FormFileInputProps = Omit<FileInputProps, "name" | "value" | "defaultValue" | "onFilesChange" | "error"> &
  Named;

/** Value is a `File[]` (also with a single file). Validate with `z.array(z.instanceof(File))`. */
export function FormFileInput({ name, rules, ...props }: FormFileInputProps) {
  const {
    field: { value, onChange, onBlur, disabled },
  } = useController({ name, rules });
  const error = useFieldError(name);
  const required = useRequiredByValidations(name);
  return (
    <FileInput
      {...props}
      disabled={props.disabled ?? disabled}
      name={name}
      value={Array.isArray(value) ? value : []}
      onFilesChange={onChange}
      onBlur={onBlur}
      required={props.required ?? (required || undefined)}
      error={error}
    />
  );
}

/* -------------------------------------------------------------------------------------------------
 * Anything else: render prop.
 * -----------------------------------------------------------------------------------------------*/

/** Props of `<FormField type="…">`, one entry per type. */
export type FormFieldTypeProps = {
  text: Omit<RegisteredFieldProps<InputProps>, "type">;
  email: Omit<RegisteredFieldProps<InputProps>, "type">;
  search: Omit<RegisteredFieldProps<InputProps>, "type">;
  url: Omit<RegisteredFieldProps<InputProps>, "type">;
  password: RegisteredFieldProps<PasswordInputProps>;
  tel: RegisteredFieldProps<PhoneInputProps>;
  /** Value is a number, or `undefined` when empty. */
  number: RegisteredFieldProps<NumberInputProps>;
  date: RegisteredFieldProps<DateInputProps>;
  time: RegisteredFieldProps<DateInputProps>;
  datetime: RegisteredFieldProps<DateInputProps>;
  textarea: RegisteredFieldProps<TextareaProps>;
  select: FormSelectProps & { options: NonNullable<FormSelectProps["options"]> };
  radio: FormRadioGroupProps & { options: NonNullable<FormRadioGroupProps["options"]> };
  /** Boolean, or `string[]` with `options`. */
  checkbox: DistributiveOmit<FormCheckboxProps, "type">;
  /** Boolean. */
  switch: Omit<FormSwitchProps, "type">;
  /** `File[]`. */
  file: Omit<FormFileInputProps, "type">;
};

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export type FormFieldType = keyof FormFieldTypeProps;

export type FormFieldRenderProps = Named &
  Omit<FieldShorthandProps, "error" | "fieldClassName"> & {
    type?: undefined;
    className?: string;
    required?: boolean;
    /** Receives React Hook Form's field (value, onChange, onBlur, ref…) and state. */
    children: (field: ControllerRenderProps<FieldValues, string>, state: ControllerFieldState) => ReactNode;
  };

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- any controlled component's props
type AnyControlled = ComponentType<any>;

/** `<FormField name="…" component={RichTextEditor} …its props />` */
export type FormFieldComponentProps<C extends AnyControlled> = Named &
  Omit<FieldShorthandProps, "error" | "fieldClassName"> & {
    type?: undefined;
    /**
     * Any control that takes `value`, `onChange(value)` and `onBlur`, e.g. `RichTextEditor` from
     * `@foundry-kit/ui/editor`. Its other props go on FormField too.
     */
    component: C;
    className?: string;
    required?: boolean;
    children?: undefined;
  } & Omit<
    ComponentProps<C>,
    "name" | "value" | "defaultValue" | "onChange" | "onBlur" | "label" | "hint" | "error" | "required" | "className"
  >;

export type FormFieldProps =
  FormFieldRenderProps | { [T in FormFieldType]: { type: T } & FormFieldTypeProps[T] }[FormFieldType];

/**
 * One component for every form field. Give it a `type`, or render any other control through `children`.
 *
 * ```tsx
 * <FormField type="email" name="email" label="Email" />
 * <FormField type="select" name="city" label="City" placeholder="Choose a city" options={cities} />
 * <FormField type="checkbox" name="channels" label="Notify me by" options={channels} />
 * <FormField name="description" label="Description" component={RichTextEditor} placeholder="Describe it…" />
 * <FormField name="range" label="Dates">
 *   {(field) => <DateRangePicker value={field.value} onSelect={field.onChange} />}
 * </FormField>
 * ```
 */
export function FormField<C extends AnyControlled>(props: FormFieldProps | FormFieldComponentProps<C>) {
  switch (props.type) {
    case undefined:
      if ("component" in props && props.component) return <FormFieldComponent {...props} />;
      return <FormFieldRender {...(props as FormFieldRenderProps)} />;
    case "text":
    case "email":
    case "search":
    case "url":
      return <FormInput {...props} />;
    case "password": {
      const { type: _, ...rest } = props;
      return <FormPasswordInput {...rest} />;
    }
    case "tel": {
      const { type: _, ...rest } = props;
      return <FormPhoneInput {...rest} />;
    }
    case "number": {
      const { type: _, ...rest } = props;
      return <FormNumberInput {...rest} />;
    }
    case "date": {
      const { type: _, ...rest } = props;
      return <FormDateInput {...rest} />;
    }
    case "time": {
      const { type: _, ...rest } = props;
      return <FormTimeInput {...rest} />;
    }
    case "datetime": {
      const { type: _, ...rest } = props;
      return <FormDateTimeInput {...rest} />;
    }
    case "textarea": {
      const { type: _, ...rest } = props;
      return <FormTextarea {...rest} />;
    }
    case "select": {
      const { type: _, ...rest } = props;
      return <FormSelect {...rest} />;
    }
    case "radio": {
      const { type: _, ...rest } = props;
      return <FormRadioGroup {...rest} />;
    }
    case "checkbox": {
      const { type: _, ...rest } = props;
      return <FormCheckbox {...(rest as FormCheckboxProps)} />;
    }
    case "switch": {
      const { type: _, ...rest } = props;
      return <FormSwitch {...rest} />;
    }
    case "file": {
      const { type: _, ...rest } = props;
      return <FormFileInput {...rest} />;
    }
  }
}

function FormFieldRender({ name, rules, label, hint, required, className, children }: FormFieldRenderProps) {
  const { field, fieldState } = useController({ name, rules });
  const error = useFieldError(name);
  const requiredByRules = useRequiredByValidations(name);
  if (label === undefined) return <>{children(field, fieldState)}</>;
  return (
    <FieldLayout label={label} hint={hint} error={error} required={required ?? requiredByRules} className={className}>
      {children(field, fieldState)}
    </FieldLayout>
  );
}

function FormFieldComponent<C extends AnyControlled>({
  name,
  rules,
  label,
  hint,
  required,
  className,
  component,
  ...props
}: FormFieldComponentProps<C>) {
  const Component = component as AnyControlled;
  const {
    field: { value, onChange, onBlur, disabled },
  } = useController({ name, rules });
  const error = useFieldError(name);
  const requiredByRules = useRequiredByValidations(name);
  const isRequired = required ?? requiredByRules;
  const control = (
    <Component
      {...props}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      disabled={(props as { disabled?: boolean }).disabled ?? disabled}
      required={isRequired || undefined}
    />
  );
  if (label === undefined) return control;
  return (
    <FieldLayout label={label} hint={hint} error={error} required={isRequired} className={className}>
      {control}
    </FieldLayout>
  );
}
