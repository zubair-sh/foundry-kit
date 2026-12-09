import { createContext, useContext, type ComponentProps } from "react";
import { FormProvider, type FieldValues, type SubmitHandler, type UseFormReturn } from "react-hook-form";
import { hasRequiredRule, type Validations } from "./validation";

const ValidationsContext = createContext<Validations | undefined>(undefined);

/** Whether `useForm({ validations })` marks this field "required". */
export function useRequiredByValidations(name: string) {
  return hasRequiredRule(useContext(ValidationsContext)?.[name]);
}

export type FormProps<TValues extends FieldValues, TTransformed = TValues> = Omit<
  ComponentProps<"form">,
  "onSubmit"
> & {
  /** The object returned by `useForm(...)`. */
  form: UseFormReturn<TValues, unknown, TTransformed> & { validations?: Validations<TValues> };
  /** Called with the validated (and, with a Zod resolver, parsed) values. */
  onSubmit: SubmitHandler<TTransformed>;
};

/**
 * A <form> wired to React Hook Form: provides the form to every Form* field inside and validates on submit.
 *
 * ```tsx
 * const form = useForm({ defaultValues, validations: { email: ["required", "email"] } });
 * <Form form={form} onSubmit={save}>
 *   <FormField type="email" name="email" label="Email" />
 * </Form>
 * ```
 */
export function Form<TValues extends FieldValues, TTransformed = TValues>({
  form,
  onSubmit,
  noValidate = true,
  ...props
}: FormProps<TValues, TTransformed>) {
  return (
    <FormProvider {...form}>
      <ValidationsContext.Provider value={form.validations as Validations | undefined}>
        <form noValidate={noValidate} onSubmit={form.handleSubmit(onSubmit)} {...props} />
      </ValidationsContext.Provider>
    </FormProvider>
  );
}
