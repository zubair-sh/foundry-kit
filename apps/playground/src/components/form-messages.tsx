"use client";

import { englishMessages, FormMessagesProvider } from "@foundry-kit/ui/form";
import type { ReactNode } from "react";

/** Validation messages for every form in the playground. A real app passes its translated messages here. */
export function FormMessages({ children }: { children: ReactNode }) {
  return <FormMessagesProvider messages={englishMessages}>{children}</FormMessagesProvider>;
}
