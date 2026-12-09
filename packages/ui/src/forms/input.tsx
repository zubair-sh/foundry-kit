import { cn } from "@foundry-kit/utils";
import type { ComponentProps, ReactNode } from "react";
import { withField, type FieldShorthandProps } from "./field";
import { useFieldControl } from "./field-context";

/** Values that read left-to-right in every language (emails, phone numbers, URLs, numbers). */
const LTR_TYPES = new Set(["email", "tel", "url", "number"]);

export const inputBaseClasses = cn(
  "flex h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
  "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
  "aria-invalid:border-destructive aria-invalid:ring-destructive/20",
);

export type InputProps = ComponentProps<"input"> &
  FieldShorthandProps & {
    /** Content inside the field before the value: an icon, "+92", "Rs"… */
    start?: ReactNode;
    /** Content inside the field after the value: an icon, a unit, a button… */
    end?: ReactNode;
  };

/**
 * Text-like input. Emails, phone numbers, URLs and numbers always read left-to-right, even in RTL pages.
 * With `start` or `end`, the input sits in a group that looks like one field.
 */
export function Input({ label, hint, error, fieldClassName, ...rest }: InputProps) {
  return withField({ label, hint, error, fieldClassName }, rest, () => <InputControl {...rest} />);
}

function InputControl({ className, type, start, end, dir, ...rest }: Omit<InputProps, keyof FieldShorthandProps>) {
  const props = useFieldControl(rest);
  const textDir = dir ?? (type && LTR_TYPES.has(type) ? "ltr" : undefined);
  const grouped = Boolean(start || end);

  const input = (
    <input
      type={type}
      dir={grouped ? undefined : textDir}
      data-slot="input"
      className={cn(
        inputBaseClasses,
        grouped &&
          "h-full flex-1 rounded-none border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 aria-invalid:ring-0",
        !grouped && className,
      )}
      {...props}
    />
  );
  if (!grouped) return input;

  return (
    <div
      data-slot="input-group"
      dir={textDir}
      className={cn(
        "flex h-9 w-full min-w-0 items-center gap-2 rounded-md border border-input px-3 text-muted-foreground shadow-xs transition-[color,box-shadow]",
        "focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50",
        "has-[input:disabled]:opacity-50 has-[input[aria-invalid=true]]:border-destructive",
        "[&_svg]:size-4 [&_svg]:shrink-0 [&>input]:text-foreground",
        className,
      )}
    >
      {start && <span className="flex shrink-0 items-center text-sm">{start}</span>}
      {input}
      {end && <span className="flex shrink-0 items-center text-sm">{end}</span>}
    </div>
  );
}
