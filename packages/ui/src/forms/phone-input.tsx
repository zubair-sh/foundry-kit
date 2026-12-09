import { Input, type InputProps } from "./input";

export type PhoneInputProps = Omit<InputProps, "type" | "start"> & {
  /** Dialling code shown before the number. Defaults to Pakistan (+92); pass `null` to hide it. */
  countryCode?: string | null;
};

/**
 * Phone number field: numeric keypad on mobile, browser autofill, and always left-to-right.
 * The value is the number as typed; combine it with `countryCode` when you save it.
 */
export function PhoneInput({ countryCode = "+92", ...props }: PhoneInputProps) {
  return (
    <Input
      type="tel"
      inputMode="tel"
      autoComplete={countryCode ? "tel-national" : "tel"}
      start={countryCode ? <span className="text-foreground/70 tabular-nums">{countryCode}</span> : undefined}
      {...props}
    />
  );
}
