import type { ReactNode } from "react";

/** One choice for `options` on Select, RadioGroup and Checkbox. */
export type Option<V extends string = string> = {
  value: V;
  label: ReactNode;
  /** Shown under the label (radio and checkbox only). */
  description?: ReactNode;
  disabled?: boolean;
};
