import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { DirectionProvider, type TextDirection } from "./direction-provider";
import { ThemeProvider, type ThemeProviderProps } from "./theme-provider";

type TextDirectionContextValue = {
  dir: TextDirection;
  setDir: (dir: TextDirection) => void;
};

const TextDirectionContext = createContext<TextDirectionContextValue | null>(null);

/** Read and change the text direction set by <FoundryProvider>. */
export function useTextDirection() {
  const ctx = useContext(TextDirectionContext);
  if (!ctx) throw new Error("useTextDirection must be used inside <FoundryProvider>.");
  return ctx;
}

export type FoundryProviderProps = {
  children: ReactNode;
  /** Controlled direction, e.g. from the current locale. Render the same value as `dir` on <html> on the server. */
  dir?: TextDirection;
  /** Initial direction when uncontrolled. Defaults to "ltr". */
  defaultDir?: TextDirection;
  onDirChange?: (dir: TextDirection) => void;
  /** Options for the theme provider (defaultTheme, storageKey, forcedTheme…). */
  theme?: Omit<ThemeProviderProps, "children">;
};

/**
 * Every provider foundry-kit needs, in one place: theme (light/dark/system) and text direction.
 * Wrap the app once, inside <body>.
 */
export function FoundryProvider({
  children,
  dir: dirProp,
  defaultDir = "ltr",
  onDirChange,
  theme,
}: FoundryProviderProps) {
  const [dirState, setDirState] = useState<TextDirection>(defaultDir);
  const dir = dirProp ?? dirState;

  const setDir = useCallback(
    (next: TextDirection) => {
      if (dirProp === undefined) setDirState(next);
      onDirChange?.(next);
    },
    [dirProp, onDirChange],
  );

  // Keep <html dir> in sync so portaled content (drawers, menus) flips too.
  useEffect(() => {
    document.documentElement.dir = dir;
  }, [dir]);

  const value = useMemo(() => ({ dir, setDir }), [dir, setDir]);

  return (
    <ThemeProvider {...theme}>
      <TextDirectionContext.Provider value={value}>
        <DirectionProvider dir={dir}>{children}</DirectionProvider>
      </TextDirectionContext.Provider>
    </ThemeProvider>
  );
}
