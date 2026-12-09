import { cn } from "@foundry-kit/utils";
import type { ComponentProps } from "react";
import { withField, type FieldShorthandProps } from "./field";
import { useFieldControl } from "./field-context";

export type TextareaProps = ComponentProps<"textarea"> &
  FieldShorthandProps & {
    /** Grow with the content instead of scrolling (browsers without support fall back to `rows`). */
    autoResize?: boolean;
  };

export function Textarea({ label, hint, error, fieldClassName, ...rest }: TextareaProps) {
  return withField({ label, hint, error, fieldClassName }, rest, () => <TextareaControl {...rest} />);
}

function TextareaControl({ className, autoResize, ...rest }: Omit<TextareaProps, keyof FieldShorthandProps>) {
  const props = useFieldControl(rest);
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex min-h-16 w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "aria-invalid:border-destructive aria-invalid:ring-destructive/20",
        autoResize && "field-sizing-content resize-none",
        className,
      )}
      {...props}
    />
  );
}
