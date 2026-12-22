import { createContext, useContext, type ReactNode } from "react";
import {
  useForm as useReactHookForm,
  type FieldErrors,
  type FieldValues,
  type Resolver,
  type UseFormProps,
  type UseFormReturn,
} from "react-hook-form";
import { getPath, validateField, type ValidationMessages, type Validations } from "./validation";

const MessagesContext = createContext<Partial<ValidationMessages>>({});

/** Default validation messages for every `useForm` below. Wrap your app once, with your translated messages. */
export function FormMessagesProvider({
  messages,
  children,
}: {
  messages: Partial<ValidationMessages>;
  children: ReactNode;
}) {
  return <MessagesContext.Provider value={messages}>{children}</MessagesContext.Provider>;
}

export type UseFormOptions<TValues extends FieldValues, TContext = unknown, TTransformed = TValues> = UseFormProps<
  TValues,
  TContext,
  TTransformed
> & {
  /** Rules per field: `{ email: ["required", "email"], age: [["min", 18]] }`. */
  validations?: Validations<TValues>;
  /** Overrides the messages from `FormMessagesProvider` for this form. */
  messages?: Partial<ValidationMessages>;
};

export type UseFormResult<TValues extends FieldValues, TContext = unknown, TTransformed = TValues> = UseFormReturn<
  TValues,
  TContext,
  TTransformed
> & {
  /** The rules passed in; `Form` uses them to mark required fields. */
  validations?: Validations<TValues>;
};

function setPath(target: Record<string, unknown>, path: string, value: unknown) {
  const keys = path.split(".");
  let node = target;
  keys.slice(0, -1).forEach((key) => {
    node[key] ??= {};
    node = node[key] as Record<string, unknown>;
  });
  node[keys[keys.length - 1]!] = value;
}

/**
 * React Hook Form's `useForm`, plus `validations`: simple rule lists per field instead of a schema.
 *
 * ```tsx
 * const form = useForm({
 *   defaultValues: { name: "", email: "", qty: 1 },
 *   validations: {
 *     name: ["required", ["minLength", 2]],
 *     email: ["required", "email"],
 *     qty: ["required", "integer", ["min", 1], ["max", 99, "We can ship 99 at most."]],
 *   },
 * });
 * ```
 *
 * Fields with `"required"` get the asterisk automatically. A `resolver` (e.g. Zod) still works, alone or with
 * `validations`; when both report an error for a field, the rule's message is shown.
 */
export function useForm<TValues extends FieldValues = FieldValues, TContext = unknown, TTransformed = TValues>({
  validations,
  messages: messagesOption,
  resolver: userResolver,
  ...options
}: UseFormOptions<TValues, TContext, TTransformed> = {}): UseFormResult<TValues, TContext, TTransformed> {
  const providerMessages = useContext(MessagesContext);
  const messages = { ...providerMessages, ...messagesOption };

  const resolver: Resolver<TValues, TContext, TTransformed> | undefined = validations
    ? async (values, context, resolverOptions) => {
        const errors: Record<string, unknown> = {};
        const names = resolverOptions.names ?? Object.keys(validations);
        await Promise.all(
          names.map(async (name) => {
            const rules = validations[name as keyof typeof validations];
            if (!rules) return;
            const error = await validateField(getPath(values, name), rules, values, messages);
            if (error) setPath(errors, name, error);
          }),
        );

        if (userResolver) {
          const result = await userResolver(values, context, resolverOptions);
          const merged = { ...(result.errors as Record<string, unknown>), ...errors };
          return Object.keys(merged).length ? { values: {}, errors: merged as FieldErrors<TValues> } : result;
        }

        return Object.keys(errors).length
          ? { values: {}, errors: errors as FieldErrors<TValues> }
          : { values: values as unknown as TTransformed, errors: {} };
      }
    : userResolver;

  const form = useReactHookForm<TValues, TContext, TTransformed>({ ...options, resolver });
  return Object.assign(form, { validations });
}
