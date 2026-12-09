import { cn } from "@foundry-kit/utils";
import { cva } from "class-variance-authority";
import { X } from "lucide-react";
import { createContext, useCallback, useContext, useMemo, useState, type ComponentProps } from "react";

export type BannerTone = "neutral" | "primary" | "success" | "warning" | "destructive";

type BannerContextValue = { open: boolean; setOpen: (open: boolean) => void };

const BannerContext = createContext<BannerContextValue | null>(null);

function useBanner() {
  const ctx = useContext(BannerContext);
  if (!ctx) throw new Error("Banner parts must be used inside <Banner.Root>.");
  return ctx;
}

const bannerVariants = cva("flex w-full items-center gap-3 px-4 py-2 text-sm", {
  variants: {
    tone: {
      neutral: "border-b bg-muted text-foreground",
      primary: "bg-primary text-primary-foreground",
      success: "border-b border-success/40 bg-success/15 text-foreground",
      warning: "border-b border-warning/50 bg-warning/15 text-foreground",
      destructive: "border-b border-destructive/40 bg-destructive/15 text-foreground",
    },
  },
  defaultVariants: { tone: "neutral" },
});

export type BannerRootProps = ComponentProps<"div"> & {
  tone?: BannerTone;
  /** Controlled visibility; pair with onOpenChange (for example to remember a dismissal). */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

/** Full-width message about the whole app or page, usually at the very top. Dismissible with <Banner.Close>. */
export function BannerRoot({
  tone = "neutral",
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  className,
  ...props
}: BannerRootProps) {
  const [openState, setOpenState] = useState(defaultOpen);
  const open = openProp ?? openState;

  const setOpen = useCallback(
    (next: boolean) => {
      if (openProp === undefined) setOpenState(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );
  const value = useMemo(() => ({ open, setOpen }), [open, setOpen]);

  if (!open) return null;
  return (
    <BannerContext.Provider value={value}>
      <div
        data-slot="banner"
        data-tone={tone}
        role="region"
        aria-live="polite"
        className={cn(bannerVariants({ tone }), className)}
        {...props}
      />
    </BannerContext.Provider>
  );
}

export function BannerContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="banner-content"
      className={cn(
        "flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 [&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}

export function BannerActions({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="banner-actions" className={cn("flex shrink-0 items-center gap-2", className)} {...props} />;
}

export type BannerCloseProps = Omit<ComponentProps<"button">, "children"> & {
  /** Accessible label; pass a translated string. */
  label?: string;
};

export function BannerClose({ label = "Dismiss", className, onClick, ...props }: BannerCloseProps) {
  const { setOpen } = useBanner();
  return (
    <button
      type="button"
      data-slot="banner-close"
      aria-label={label}
      className={cn(
        "-me-1 grid size-7 shrink-0 place-items-center rounded-md opacity-70 transition-opacity outline-none hover:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setOpen(false);
      }}
      {...props}
    >
      <X className="size-4" />
    </button>
  );
}
