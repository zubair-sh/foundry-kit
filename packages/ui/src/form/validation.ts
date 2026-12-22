import type { FieldPath, FieldValues } from "react-hook-form";

/** Rules that take no parameter. */
export type SimpleRuleName = "required" | "email" | "url" | "integer";

/**
 * One validation rule:
 * - a name: `"required"`, `"email"`, `"url"`, `"integer"`
 * - a name with a custom message: `["required", "Tell us your name"]`
 * - a rule with a parameter (and optional message): `["minLength", 2]`, `["max", 99, "Too many"]`,
 *   `["pattern", /^3\d{9}$/]`, `["matches", "password"]`
 * - a function returning an error message, or nothing when the value is fine (may be async)
 *
 * `minLength`/`maxLength` count characters in strings and items in lists (checkbox groups, files).
 * `min`/`max` compare numbers, and ISO date/time strings ("2026-12-10").
 */
export type ValidationRule<TValues extends FieldValues = FieldValues> =
  | SimpleRuleName
  | readonly [SimpleRuleName, string]
  | readonly ["minLength" | "maxLength", number, string?]
  | readonly ["min" | "max", number | string, string?]
  | readonly ["pattern", RegExp, string?]
  | readonly ["matches", FieldPath<TValues>, string?]
  | ((value: unknown, values: TValues) => string | null | undefined | void | Promise<string | null | undefined | void>);

/** Rules per field. Keys are field names, dot paths included ("address.city"). */
export type Validations<TValues extends FieldValues = FieldValues> = Partial<
  Record<FieldPath<TValues>, readonly ValidationRule<TValues>[]>
>;

/**
 * Error messages for the built-in rules. `{min}` and `{max}` are replaced with the rule's parameter.
 * The kit ships no wording of its own: pass your (translated) messages, or start from `englishMessages`.
 */
export type ValidationMessages = {
  required: string;
  email: string;
  url: string;
  integer: string;
  /** Strings shorter than {min}. */
  minLength: string;
  maxLength: string;
  /** Lists (checkbox groups, files) with fewer than {min} items. */
  minItems: string;
  maxItems: string;
  min: string;
  max: string;
  pattern: string;
  matches: string;
};

/** English messages, ready to pass to `FormMessagesProvider` or `useForm({ messages })`. */
export const englishMessages: ValidationMessages = {
  required: "This field is required.",
  email: "Enter a valid email address.",
  url: "Enter a valid URL.",
  integer: "Enter a whole number.",
  minLength: "Enter at least {min} characters.",
  maxLength: "Enter at most {max} characters.",
  minItems: "Choose at least {min}.",
  maxItems: "Choose at most {max}.",
  min: "Must be {min} or more.",
  max: "Must be {max} or less.",
  pattern: "Enter a valid value.",
  matches: "This doesn't match.",
};

const SIMPLE_RULES: readonly string[] = ["required", "email", "url", "integer"] satisfies SimpleRuleName[];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isEmpty(value: unknown) {
  return (
    value === undefined ||
    value === null ||
    value === false ||
    (typeof value === "string" && value.trim() === "") ||
    (Array.isArray(value) && value.length === 0) ||
    (typeof value === "number" && Number.isNaN(value))
  );
}

function format(template: string | undefined, key: string, params: Record<string, unknown> = {}) {
  // No message configured: fall back to the rule name so the field is still marked invalid.
  if (template === undefined) return key;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => (name in params ? String(params[name]) : match));
}

function compare(value: unknown, limit: number | string) {
  if (typeof limit === "number") {
    const n = typeof value === "number" ? value : Number(value);
    return Number.isNaN(n) ? undefined : n - limit;
  }
  return String(value).localeCompare(limit);
}

export function getPath(values: unknown, path: string): unknown {
  return path
    .split(".")
    .reduce<unknown>((obj, key) => (obj == null ? undefined : (obj as Record<string, unknown>)[key]), values);
}

/** Whether a field's rules include "required". */
export function hasRequiredRule(rules: readonly unknown[] | undefined) {
  return Boolean(rules?.some((rule) => rule === "required" || (Array.isArray(rule) && rule[0] === "required")));
}

/** Run one field's rules; resolves to the first error message, or undefined. */
export async function validateField<TValues extends FieldValues>(
  value: unknown,
  rules: readonly ValidationRule<TValues>[],
  values: TValues,
  messages: Partial<ValidationMessages>,
): Promise<{ type: string; message: string } | undefined> {
  const empty = isEmpty(value);

  for (const rule of rules) {
    if (typeof rule === "function") {
      if (empty && !hasRequiredRule(rules)) continue;
      const message = await rule(value, values);
      if (typeof message === "string" && message) return { type: "custom", message };
      continue;
    }

    const [name, param, custom] = (typeof rule === "string" ? [rule] : rule) as [string, unknown?, string?];
    // A simple rule's second element is its message.
    const message = (key: string, params?: Record<string, unknown>) =>
      SIMPLE_RULES.includes(name) && typeof param === "string"
        ? param
        : (custom ?? format(messages[key as keyof ValidationMessages], key, params));

    if (name === "required") {
      if (empty) return { type: name, message: message("required") };
      continue;
    }
    // Other rules only check values that are present; combine with "required" to forbid empty.
    if (empty) continue;

    switch (name) {
      case "email":
        if (!EMAIL.test(String(value))) return { type: name, message: message("email") };
        break;
      case "url":
        try {
          new URL(String(value));
        } catch {
          return { type: name, message: message("url") };
        }
        break;
      case "integer":
        if (!Number.isInteger(typeof value === "number" ? value : Number(value)))
          return { type: name, message: message("integer") };
        break;
      case "minLength":
      case "maxLength": {
        const limit = param as number;
        const isList = Array.isArray(value);
        const length = isList ? (value as unknown[]).length : String(value).length;
        const tooShort = name === "minLength" && length < limit;
        const tooLong = name === "maxLength" && length > limit;
        if (tooShort || tooLong) {
          const key = isList ? (tooShort ? "minItems" : "maxItems") : name;
          return { type: name, message: message(key, tooShort ? { min: limit } : { max: limit }) };
        }
        break;
      }
      case "min":
      case "max": {
        const diff = compare(value, param as number | string);
        if (diff === undefined) break;
        if (name === "min" && diff < 0) return { type: name, message: message("min", { min: param }) };
        if (name === "max" && diff > 0) return { type: name, message: message("max", { max: param }) };
        break;
      }
      case "pattern":
        if (!(param as RegExp).test(String(value))) return { type: name, message: message("pattern") };
        break;
      case "matches":
        if (value !== getPath(values, param as string)) return { type: name, message: message("matches") };
        break;
    }
  }
  return undefined;
}
