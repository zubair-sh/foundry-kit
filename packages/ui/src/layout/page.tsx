import { cn } from "@foundry-kit/utils";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";

/* -------------------------------------------------------------------------------------------------
 * Page frame: Root, Header, Main, Section, Footer, Container. For full pages (landing, sign-in…).
 * Inside a Dashboard, use only the heading parts below.
 * -----------------------------------------------------------------------------------------------*/

export type PageWidth = "sm" | "md" | "lg" | "xl" | "full";

const widthClasses: Record<PageWidth, string> = {
  sm: "max-w-sm",
  md: "max-w-3xl",
  lg: "max-w-5xl",
  xl: "max-w-6xl",
  full: "max-w-none",
};

export type PageContainerProps = ComponentProps<"div"> & {
  /** Maximum content width. Defaults to "xl". */
  width?: PageWidth;
  asChild?: boolean;
};

/** Centered column with side padding. Header, Section and Footer use it inside; use it alone for custom blocks. */
export function PageContainer({ width = "xl", asChild, className, ...props }: PageContainerProps) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp data-slot="page-container" className={cn("mx-auto w-full px-4", widthClasses[width], className)} {...props} />
  );
}

export type PageRootProps = ComponentProps<"div"> & {
  /** Page background: "default", or "muted" for a quiet backdrop behind cards (sign-in pages). */
  tone?: "default" | "muted";
};

/** Full-height page: Header on top, Main filling the space, Footer at the bottom. */
export function PageRoot({ tone = "default", className, ...props }: PageRootProps) {
  return (
    <div
      data-slot="page"
      className={cn("flex min-h-svh flex-col", tone === "muted" && "bg-muted/40", className)}
      {...props}
    />
  );
}

export type PageHeaderProps = ComponentProps<"header"> & {
  /** Stays at the top while scrolling, over a translucent background. */
  sticky?: boolean;
  /** Line under the header. Defaults to true. */
  bordered?: boolean;
  /** Width of the content row. Defaults to "xl". */
  width?: PageWidth;
};

/** Top bar: put a logo at the start and actions at the end; they are spread apart and vertically centered. */
export function PageHeader({ sticky, bordered = true, width = "xl", className, children, ...props }: PageHeaderProps) {
  return (
    <header
      data-slot="page-header"
      className={cn(
        bordered && "border-b",
        sticky && "sticky top-0 z-10 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60",
        className,
      )}
      {...props}
    >
      <PageContainer width={width} className="flex h-16 items-center justify-between gap-4">
        {children}
      </PageContainer>
    </header>
  );
}

export type PageMainProps = ComponentProps<"main"> & {
  /** "center" centers the content in the remaining space (on small screens it stays near the top). */
  align?: "start" | "center";
};

export function PageMain({ align = "start", className, ...props }: PageMainProps) {
  return (
    <main
      data-slot="page-main"
      className={cn(
        "flex-1",
        align === "center" && "flex flex-col items-center justify-start px-4 pt-8 pb-16 sm:justify-center sm:pt-0",
        className,
      )}
      {...props}
    />
  );
}

export type PageSectionProps = ComponentProps<"section"> & {
  /** Background: "default" or "muted" (alternate sections). */
  tone?: "default" | "muted";
  /** Line above the section. */
  bordered?: boolean;
  /** Vertical padding. Defaults to "lg". */
  spacing?: "sm" | "md" | "lg";
  /** Content width. Defaults to "xl". */
  width?: PageWidth;
};

const spacingClasses = { sm: "py-8", md: "py-12", lg: "py-16 sm:py-20" };

/** A band of the page with centered content. Give it an `id` to link to it; it clears a sticky header. */
export function PageSection({
  tone = "default",
  bordered,
  spacing = "lg",
  width = "xl",
  className,
  children,
  ...props
}: PageSectionProps) {
  return (
    <section
      data-slot="page-section"
      className={cn("scroll-mt-16", tone === "muted" && "bg-muted/40", bordered && "border-t")}
      {...props}
    >
      <PageContainer width={width} className={cn(spacingClasses[spacing], className)}>
        {children}
      </PageContainer>
    </section>
  );
}

export type PageFooterProps = ComponentProps<"footer"> & {
  /** Width of the content row. Defaults to "xl". */
  width?: PageWidth;
};

/** Bottom bar with a line above; content is spread apart like the header. */
export function PageFooter({ width = "xl", className, children, ...props }: PageFooterProps) {
  return (
    <footer data-slot="page-footer" className="border-t" {...props}>
      <PageContainer
        width={width}
        className={cn("flex min-h-16 flex-wrap items-center justify-between gap-4 py-4", className)}
      >
        {children}
      </PageContainer>
    </footer>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Page heading: Heading, Title, Description, Actions. The top of any page, dashboard pages included.
 * -----------------------------------------------------------------------------------------------*/

/** Title and description, with Actions at the end on wider screens (below them on phones). */
export function PageHeading({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="page-heading"
      className={cn("grid gap-x-4 gap-y-1.5 sm:has-data-[slot=page-actions]:grid-cols-[1fr_auto]", className)}
      {...props}
    />
  );
}

export type PageTitleProps = ComponentProps<"h1"> & {
  /** Render a different element, e.g. `<Page.Title asChild><h2>…</h2></Page.Title>`. */
  asChild?: boolean;
};

export function PageTitle({ asChild, className, ...props }: PageTitleProps) {
  const Comp = asChild ? Slot.Root : "h1";
  return <Comp data-slot="page-title" className={cn("text-2xl font-semibold tracking-tight", className)} {...props} />;
}

export function PageDescription({ className, ...props }: ComponentProps<"p">) {
  return <p data-slot="page-description" className={cn("text-muted-foreground", className)} {...props} />;
}

/** Buttons for the page (e.g. "New order"). */
export function PageActions({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="page-actions"
      className={cn(
        "mt-2 flex flex-wrap items-center gap-2 sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:mt-0 sm:self-start",
        className,
      )}
      {...props}
    />
  );
}
