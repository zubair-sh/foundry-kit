import { cn } from "@foundry-kit/utils";
import { Input, type InputProps } from "./input";

/*
 * Native date and time pickers: the browser's calendar and clock, the right keypad on mobile,
 * and values in ISO format (2026-12-10, 14:30, 2026-12-10T14:30) that forms submit as-is.
 */

export type DateInputProps = Omit<InputProps, "type">;

const pickerClasses =
  "[&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-60 hover:[&::-webkit-calendar-picker-indicator]:opacity-100";

/** Date (value: "YYYY-MM-DD"). Use min and max to limit the range. */
export function DateInput({ className, ...props }: DateInputProps) {
  return <Input type="date" className={cn(pickerClasses, className)} {...props} />;
}

/** Time (value: "HH:MM"; add step={1} for seconds). */
export function TimeInput({ className, ...props }: DateInputProps) {
  return <Input type="time" className={cn(pickerClasses, className)} {...props} />;
}

/** Date and time in the user's local time zone (value: "YYYY-MM-DDTHH:MM"). */
export function DateTimeInput({ className, ...props }: DateInputProps) {
  return <Input type="datetime-local" className={cn(pickerClasses, className)} {...props} />;
}
