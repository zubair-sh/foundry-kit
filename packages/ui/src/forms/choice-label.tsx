import type { ReactNode } from "react";
import { Label } from "./label";

/** Shared layout for checkbox, radio and switch: control, then label and description. */
export function ChoiceLabel({
  id,
  label,
  description,
  error,
  children,
}: {
  id: string;
  label?: ReactNode;
  description?: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  if (!label && !description && !error) return <>{children}</>;
  return (
    <div data-slot="choice" className="flex items-start gap-2.5">
      {children}
      <div className="grid gap-1">
        {label && (
          <Label htmlFor={id} className="leading-5 font-normal">
            {label}
          </Label>
        )}
        {description && (
          <p id={`${id}-description`} className="text-xs text-muted-foreground">
            {description}
          </p>
        )}
        {error && (
          <p id={`${id}-error`} role="alert" className="text-xs text-destructive">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

export function describedBy(id: string, description: ReactNode, existing?: string, error?: string) {
  return (
    [existing, description ? `${id}-description` : undefined, error ? `${id}-error` : undefined]
      .filter(Boolean)
      .join(" ") || undefined
  );
}
