import { Card, Page as KitPage, Stack } from "@foundry-kit/ui";
import type { ReactNode } from "react";

/** Page heading used by every playground page (the kit's Page.Heading). */
export function PageTitle({ title, description }: { title: string; description?: string }) {
  return (
    <KitPage.Heading>
      <KitPage.Title>{title}</KitPage.Title>
      {description && <KitPage.Description>{description}</KitPage.Description>}
    </KitPage.Heading>
  );
}

/** A titled card holding one example. */
export function Demo({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card.Root>
      <Card.Header>
        <Card.Title className="text-sm font-medium text-muted-foreground">{title}</Card.Title>
      </Card.Header>
      <Card.Content>{children}</Card.Content>
    </Card.Root>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return (
    <Stack gap="xl" className="mx-auto max-w-5xl">
      {children}
    </Stack>
  );
}
