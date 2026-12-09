import { Box, Stack, Text } from "@foundry-kit/ui";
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
    <Stack gap="sm">
      <Text variant="small" weight="medium" tone="muted">
        {title}
      </Text>
      <Box surface="card" border radius="lg" padding={{ base: "md", md: "lg" }}>
        {children}
      </Box>
    </Stack>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return (
    <Stack gap="xl" className="mx-auto max-w-5xl">
      {children}
    </Stack>
  );
}
