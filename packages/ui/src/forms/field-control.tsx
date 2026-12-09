import { Checkbox, type CheckboxGroupProps, type SingleCheckboxProps } from "./checkbox";
import { DateInput, DateTimeInput, TimeInput, type DateInputProps } from "./date-input";
import { FieldLayout, type FieldLayoutProps } from "./field";
import { FileInput, type FileInputProps } from "./file-input";
import { Input, type InputProps } from "./input";
import { NumberInput, type NumberInputProps } from "./number-input";
import { PasswordInput, type PasswordInputProps } from "./password-input";
import { PhoneInput, type PhoneInputProps } from "./phone-input";
import { RadioGroupRoot, type RadioGroupRootProps } from "./radio-group";
import { SelectRoot, type SelectRootProps } from "./select";
import { Switch, type SwitchProps } from "./switch";
import { Textarea, type TextareaProps } from "./textarea";

export type TextFieldType = "text" | "email" | "search" | "url";

/** Props of `<Field type="…">`, one entry per type. Each is the props of the control it renders. */
export type FieldTypeProps = {
  text: Omit<InputProps, "type">;
  email: Omit<InputProps, "type">;
  search: Omit<InputProps, "type">;
  url: Omit<InputProps, "type">;
  password: PasswordInputProps;
  tel: PhoneInputProps;
  number: NumberInputProps;
  date: DateInputProps;
  time: DateInputProps;
  datetime: DateInputProps;
  textarea: TextareaProps;
  select: SelectRootProps & { options: NonNullable<SelectRootProps["options"]> };
  radio: RadioGroupRootProps & { options: NonNullable<RadioGroupRootProps["options"]> };
  /** One checkbox, or with `options` a group whose value is a `string[]`. */
  checkbox: Omit<SingleCheckboxProps, "type"> | CheckboxGroupProps;
  switch: Omit<SwitchProps, "type">;
  file: Omit<FileInputProps, "type">;
};

export type FieldType = keyof FieldTypeProps;

export type FieldControlProps = { [T in FieldType]: { type: T } & FieldTypeProps[T] }[FieldType];

/** `<Field label="…">custom control</Field>`, or `<Field type="email" label="…" />` to render the control too. */
export type FieldProps = (FieldLayoutProps & { type?: undefined }) | FieldControlProps;

/**
 * One component for every field.
 *
 * ```tsx
 * <Field type="email" name="email" label="Email" hint="We'll send the receipt here." />
 * <Field type="select" name="city" label="City" placeholder="Choose a city" options={cities} />
 * <Field type="radio" name="payment" label="Payment" options={methods} defaultValue="cod" />
 * <Field type="checkbox" name="channels" label="Notify me by" options={channels} />
 * <Field label="Custom"><MyControl /></Field>
 * ```
 *
 * Without `type` it lays out a label, hint and error around its children.
 */
export function Field(props: FieldProps) {
  switch (props.type) {
    case undefined:
      return <FieldLayout {...props} />;
    case "text":
    case "email":
    case "search":
    case "url":
      return <Input {...props} />;
    case "password": {
      const { type: _, ...rest } = props;
      return <PasswordInput {...rest} />;
    }
    case "tel": {
      const { type: _, ...rest } = props;
      return <PhoneInput {...rest} />;
    }
    case "number": {
      const { type: _, ...rest } = props;
      return <NumberInput {...rest} />;
    }
    case "date": {
      const { type: _, ...rest } = props;
      return <DateInput {...rest} />;
    }
    case "time": {
      const { type: _, ...rest } = props;
      return <TimeInput {...rest} />;
    }
    case "datetime": {
      const { type: _, ...rest } = props;
      return <DateTimeInput {...rest} />;
    }
    case "textarea": {
      const { type: _, ...rest } = props;
      return <Textarea {...rest} />;
    }
    case "select": {
      const { type: _, ...rest } = props;
      return <SelectRoot {...rest} />;
    }
    case "radio": {
      const { type: _, ...rest } = props;
      return <RadioGroupRoot {...rest} />;
    }
    case "checkbox": {
      const { type: _, ...rest } = props;
      return <Checkbox {...rest} />;
    }
    case "switch": {
      const { type: _, ...rest } = props;
      return <Switch {...rest} />;
    }
    case "file": {
      const { type: _, ...rest } = props;
      return <FileInput {...rest} />;
    }
  }
}
