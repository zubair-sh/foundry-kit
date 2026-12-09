import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ComponentProps } from "react";

export type ThemeProviderProps = ComponentProps<typeof NextThemesProvider>;

/** Light, dark and system themes via a `dark` class on <html>. */
export function ThemeProvider(props: ThemeProviderProps) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange {...props} />
  );
}

export { useTheme } from "next-themes";
