import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "../components/button";

export type ThemeToggleProps = {
  /** Accessible label; pass a translated string. */
  label?: string;
  className?: string;
};

export function ThemeToggle({ label = "Toggle theme", className }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      className={className}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Sun className="size-4 dark:hidden" />
      <Moon className="hidden size-4 dark:block" />
    </Button>
  );
}
