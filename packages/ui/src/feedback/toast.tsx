import { useTheme } from "next-themes";
import { Direction } from "radix-ui";
import type { CSSProperties } from "react";
import { Toaster as Sonner, toast, type ToasterProps } from "sonner";

export type { ToasterProps };

/**
 * Renders toasts. Place once, inside <FoundryProvider>. Follows the app theme and text direction.
 * Show toasts from client code with `toast("Saved")`, `toast.success(…)`, `toast.error(…)`, `toast.promise(…)`.
 */
export function Toaster(props: ToasterProps) {
  const { resolvedTheme } = useTheme();
  const dir = Direction.useDirection();
  return (
    <Sonner
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      dir={dir}
      position="bottom-right"
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as CSSProperties
      }
      {...props}
    />
  );
}

export { toast };
