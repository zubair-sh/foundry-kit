import { Card, Stack, Text } from "@foundry-kit/ui";
import type { ReactNode } from "react";

/** Page heading used by every playground page. */
export function PageTitle({ title, description }: { title: string; description?: string }) {
  return (
    <Stack gap="xs">
      <Text variant="h2">{title}</Text>
      {description && <Text tone="muted">{description}</Text>}
    </Stack>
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
