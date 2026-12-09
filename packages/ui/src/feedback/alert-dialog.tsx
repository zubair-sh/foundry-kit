import { cn } from "@foundry-kit/utils";
import { CircleCheck, CircleHelp, CircleX, Info, LoaderCircle, TriangleAlert } from "lucide-react";
import { AlertDialog as AlertDialogPrimitive } from "radix-ui";
import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Button } from "../forms/button";

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export type AlertDialogTone = "success" | "error" | "warning" | "info" | "question";

export type AlertDialogOptions = {
  title: ReactNode;
  description?: ReactNode;
  /** Picks the icon and its color. Defaults to "info" (alerts) or "question" (confirms). */
  tone?: AlertDialogTone;
  /** Replace the tone's icon, or `false` for none. */
  icon?: ReactNode | false;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Show a cancel button. `alertDialog.confirm` turns this on. */
  showCancel?: boolean;
  /** Red confirm button; focus starts on Cancel instead of Confirm. */
  destructive?: boolean;
  /** Allow Escape to cancel. Defaults to true. */
  dismissible?: boolean;
  /**
   * Runs when the user confirms. The dialog stays open with a spinner until it settles;
   * if it throws, the error message is shown and the user can retry or cancel.
   */
  onConfirm?: () => unknown;
};

/* -------------------------------------------------------------------------------------------------
 * Store: a queue of pending dialogs, shown one at a time by <AlertDialogHost />.
 * -----------------------------------------------------------------------------------------------*/

type Entry = { id: number; options: AlertDialogOptions; resolve: (confirmed: boolean) => void };

const EMPTY: Entry[] = [];
let queue: Entry[] = EMPTY;
let nextId = 0;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function remove(id: number) {
  queue = queue.filter((entry) => entry.id !== id);
  emit();
}

function open(options: AlertDialogOptions): Promise<boolean> {
  if (listeners.size === 0) {
    console.warn("alertDialog was called but no <AlertDialogHost /> is mounted.");
  }
  return new Promise((resolve) => {
    queue = [...queue, { id: ++nextId, options, resolve }];
    emit();
  });
}

type Shorthand = (title: ReactNode, options?: Omit<AlertDialogOptions, "title" | "tone">) => Promise<boolean>;

const withTone =
  (tone: AlertDialogTone): Shorthand =>
  (title, options) =>
    open({ ...options, title, tone });

/**
 * SweetAlert-style dialogs. Each call resolves to `true` when confirmed, `false` when cancelled.
 *
 * ```ts
 * await alertDialog.success("Order saved");
 * if (await alertDialog.confirm({ title: "Delete order?", destructive: true })) { … }
 * ```
 */
export const alertDialog = Object.assign(open, {
  confirm: (options: AlertDialogOptions) => open({ tone: "question", showCancel: true, ...options }),
  success: withTone("success"),
  error: withTone("error"),
  warning: withTone("warning"),
  info: withTone("info"),
});

/* -------------------------------------------------------------------------------------------------
 * Host
 * -----------------------------------------------------------------------------------------------*/

const toneStyles: Record<AlertDialogTone, string> = {
  success: "bg-success/15 text-success",
  error: "bg-destructive/15 text-destructive",
  warning: "bg-warning/15 text-warning",
  info: "bg-primary/10 text-primary",
  question: "bg-muted text-muted-foreground",
};

const toneIcons: Record<AlertDialogTone, ReactNode> = {
  success: <CircleCheck />,
  error: <CircleX />,
  warning: <TriangleAlert />,
  info: <Info />,
  question: <CircleHelp />,
};

export type AlertDialogHostProps = {
  /** Default button labels; pass translated strings. Each call can override them. */
  labels?: {
    /** Confirm button of a plain alert. */
    ok?: string;
    /** Confirm button of `alertDialog.confirm`. */
    confirm?: string;
    cancel?: string;
  };
};

/** Renders dialogs opened with `alertDialog(…)`. Place once, inside <FoundryProvider>. */
export function AlertDialogHost({ labels }: AlertDialogHostProps) {
  const entries = useSyncExternalStore(
    subscribe,
    () => queue,
    () => EMPTY,
  );
  const current = entries[0];
  if (!current) return null;
  // key resets the view's state for each new dialog.
  return <AlertDialogView key={current.id} entry={current} labels={labels} />;
}

function AlertDialogView({ entry, labels }: { entry: Entry; labels: AlertDialogHostProps["labels"] }) {
  const { options } = entry;
  const {
    title,
    description,
    tone = options.showCancel ? "question" : "info",
    icon,
    showCancel = false,
    destructive = false,
    dismissible = true,
    onConfirm,
  } = options;
  const confirmLabel = options.confirmLabel ?? (showCancel ? (labels?.confirm ?? "Confirm") : (labels?.ok ?? "OK"));
  const cancelLabel = options.cancelLabel ?? labels?.cancel ?? "Cancel";

  const [isOpen, setIsOpen] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  function finish(confirmed: boolean) {
    setIsOpen(false);
    entry.resolve(confirmed);
    // Leave time for the close animation before showing the next dialog.
    setTimeout(() => remove(entry.id), 200);
  }

  async function handleConfirm() {
    if (!onConfirm) return finish(true);
    setPending(true);
    setError(null);
    try {
      await onConfirm();
      finish(true);
    } catch (err) {
      setPending(false);
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  const shownIcon = icon === false ? null : (icon ?? toneIcons[tone]);

  return (
    <AlertDialogPrimitive.Root
      open={isOpen}
      onOpenChange={(next) => {
        if (!next && !pending) finish(false);
      }}
    >
      <AlertDialogPrimitive.Portal>
        <AlertDialogPrimitive.Overlay
          data-slot="alert-dialog-overlay"
          className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
        >
          <AlertDialogPrimitive.Content
            data-slot="alert-dialog-content"
            data-tone={tone}
            // Without a description, tell Radix there is none instead of pointing at a missing element.
            {...(description ? {} : { "aria-describedby": undefined })}
            className="flex max-h-[calc(100dvh-2rem)] w-full max-w-md flex-col items-center gap-4 overflow-y-auto rounded-xl border bg-background p-6 text-center shadow-lg outline-none sm:p-8"
            onOpenAutoFocus={(event) => {
              // Radix focuses Cancel; for non-destructive dialogs start on the main action, like SweetAlert.
              if (!destructive) {
                event.preventDefault();
                confirmRef.current?.focus();
              }
            }}
            onEscapeKeyDown={(event) => {
              if (!dismissible || pending) event.preventDefault();
            }}
          >
            {shownIcon && (
              <div
                data-slot="alert-dialog-icon"
                aria-hidden
                className={cn("grid size-16 place-items-center rounded-full [&_svg]:size-8", toneStyles[tone])}
              >
                {shownIcon}
              </div>
            )}
            <div className="grid gap-2">
              <AlertDialogPrimitive.Title className="text-xl leading-tight font-semibold">
                {title}
              </AlertDialogPrimitive.Title>
              {description && (
                <AlertDialogPrimitive.Description className="text-sm text-muted-foreground">
                  {description}
                </AlertDialogPrimitive.Description>
              )}
            </div>
            {error && (
              <p role="alert" className="w-full rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </p>
            )}
            <div className="flex w-full flex-col-reverse gap-2 pt-2 sm:w-auto sm:flex-row sm:justify-center">
              {showCancel && (
                <AlertDialogPrimitive.Cancel asChild>
                  <Button variant="outline" disabled={pending} className="sm:min-w-24">
                    {cancelLabel}
                  </Button>
                </AlertDialogPrimitive.Cancel>
              )}
              <Button
                ref={confirmRef}
                variant={destructive ? "destructive" : "default"}
                disabled={pending}
                aria-busy={pending || undefined}
                className="sm:min-w-24"
                onClick={handleConfirm}
              >
                {pending && <LoaderCircle className="animate-spin" />}
                {confirmLabel}
              </Button>
            </div>
          </AlertDialogPrimitive.Content>
        </AlertDialogPrimitive.Overlay>
      </AlertDialogPrimitive.Portal>
    </AlertDialogPrimitive.Root>
  );
}
