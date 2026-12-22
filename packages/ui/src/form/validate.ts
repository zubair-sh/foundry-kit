// Server-safe: no React, no "use client". The same rule lists as useForm({ validations }), for server actions.
import { englishMessages, getPath, validateField, type ValidationMessages, type Validations } from "./validation";

/**
 * Check values against the same `validations` your form uses, e.g. again in a server action (browser checks
 * can be bypassed). Returns the first error message per field; empty when everything passes.
 *
 * ```ts
 * const errors = await validate(values, { email: ["required", "email"], password: ["required", ["minLength", 8]] });
 * if (Object.keys(errors).length) return { errors };
 * ```
 */
export async function validate<TValues extends Record<string, unknown>>(
  values: TValues,
  validations: Validations<TValues>,
  messages: Partial<ValidationMessages> = englishMessages,
): Promise<Partial<Record<keyof TValues & string, string>>> {
  const errors: Record<string, string> = {};
  await Promise.all(
    Object.entries(validations).map(async ([name, rules]) => {
      if (!rules) return;
      const error = await validateField(getPath(values, name), rules as never, values, {
        ...englishMessages,
        ...messages,
      });
      if (error) errors[name] = error.message;
    }),
  );
  return errors as Partial<Record<keyof TValues & string, string>>;
}
