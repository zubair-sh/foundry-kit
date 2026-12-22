// Server-safe: no "use client". Apps call defineTheme in server files (e.g. next to the root layout).
import type { ThemeProviderProps } from "./theme-provider";

/** The color tokens in styles.css, camelCased: `primaryForeground` is `--primary-foreground`. */
export type ThemeColorName =
  | "background"
  | "foreground"
  | "card"
  | "cardForeground"
  | "popover"
  | "popoverForeground"
  | "primary"
  | "primaryForeground"
  | "secondary"
  | "secondaryForeground"
  | "muted"
  | "mutedForeground"
  | "accent"
  | "accentForeground"
  | "destructive"
  | "success"
  | "warning"
  | "border"
  | "input"
  | "ring";

/** Any CSS color. One value for both modes, or a value per mode. */
export type ThemeColor = string | { light: string; dark: string };

/** Overrides for the kit's theme, plus light/dark behaviour. Everything is optional: unset tokens keep the kit's value. */
export type FoundryTheme = Omit<ThemeProviderProps, "children"> & {
  colors?: Partial<Record<ThemeColorName, ThemeColor>>;
  /** Corner radius of cards, inputs and buttons (`--radius`); smaller parts derive from it. */
  radius?: string;
  /** Body font (`--app-font-sans`), e.g. a next/font variable: `"var(--font-geist-sans)"`. */
  font?: string;
};

/**
 * Typed theme for `<FoundryProvider theme={…}>`. List only what differs from the kit.
 *
 * ```ts
 * export const theme = defineTheme({
 *   colors: { primary: { light: "oklch(0.55 0.13 175)", dark: "oklch(0.72 0.13 175)" } },
 *   radius: "0.5rem",
 *   storageKey: "my-app-theme",
 * });
 * ```
 */
export function defineTheme<const T extends FoundryTheme>(theme: T): T {
  return theme;
}

const toVar = (key: string) => `--${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

/** Values that could end the declaration or the <style> element are dropped. */
const safe = (value: string | undefined): value is string => typeof value === "string" && !/[<>{};]/.test(value);

/**
 * The CSS that applies a theme's overrides, or "" when there are none. FoundryProvider renders it for you;
 * use this directly only outside React. `html:root` / `html.dark` outrank the kit's `:root` / `.dark`
 * whatever order the styles load in.
 */
export function themeCss({ colors = {}, radius, font }: Pick<FoundryTheme, "colors" | "radius" | "font">): string {
  const light: string[] = [];
  const dark: string[] = [];
  if (safe(font)) light.push(`--app-font-sans:${font};`);
  if (safe(radius)) light.push(`--radius:${radius};`);

  for (const [name, color] of Object.entries(colors) as [ThemeColorName, ThemeColor | undefined][]) {
    if (color === undefined) continue;
    const [lightValue, darkValue] = typeof color === "string" ? [color, color] : [color.light, color.dark];
    if (safe(lightValue)) light.push(`${toVar(name)}:${lightValue};`);
    if (safe(darkValue)) dark.push(`${toVar(name)}:${darkValue};`);
  }

  return (light.length ? `html:root{${light.join("")}}` : "") + (dark.length ? `html.dark{${dark.join("")}}` : "");
}
