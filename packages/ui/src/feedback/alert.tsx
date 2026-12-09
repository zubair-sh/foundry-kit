import { cn } from "@foundry-kit/utils";
import { cva } from "class-variance-authority";
import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

export type AlertTone = "neutral" | "info" | "success" | "warning" | "destructive";

const alertVariants = cva("flex gap-3 rounded-lg border p-4 text-sm text-foreground", {
  variants: {
    tone: {
      neutral: "bg-card",
      info: "border-primary/30 bg-primary/5",
      success: "border-success/40 bg-success/10",
      warning: "border-warning/50 bg-warning/10",
      destructive: "border-destructive/40 bg-destructive/10",
    },
  },
  defaultVariants: { tone: "neutral" },
});

const iconTone: Record<AlertTone, string> = {
  neutral: "text-muted-foreground",
  info: "text-primary",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
};

const defaultIcons: Record<AlertTone, ReactNode> = {
  neutral: <Info />,
  info: <Info />,
  success: <CircleCheck />,
  warning: <TriangleAlert />,
  destructive: <CircleAlert />,
};

export type AlertRootProps = ComponentProps<"div"> & {
  tone?: AlertTone;
  /** Replace the tone's default icon, or `false` for none. */
  icon?: ReactNode | false;
};

/** Inline message about the content around it. Warning and destructive alerts are announced immediately. */
export function AlertRoot({ tone = "neutral", icon, className, children, ...props }: AlertRootProps) {
  const shownIcon = icon === false ? null : (icon ?? defaultIcons[tone]);
  return (
    <div
      data-slot="alert"
      data-tone={tone}
      role={tone === "warning" || tone === "destructive" ? "alert" : "status"}
      className={cn(alertVariants({ tone }), className)}
      {...props}
    >
      {shownIcon && (
        <span aria-hidden className={cn("mt-0.5 shrink-0 [&_svg]:size-4", iconTone[tone])}>
          {shownIcon}
        </span>
      )}
      <div className="grid min-w-0 flex-1 gap-1">{children}</div>
    </div>
  );
}

export function AlertTitle({ className, ...props }: ComponentProps<"p">) {
  return <p data-slot="alert-title" className={cn("leading-5 font-medium", className)} {...props} />;
}

export function AlertDescription({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="alert-description" className={cn("text-muted-foreground", className)} {...props} />;
}

export function AlertActions({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="alert-actions" className={cn("mt-2 flex flex-wrap gap-2", className)} {...props} />;
}
