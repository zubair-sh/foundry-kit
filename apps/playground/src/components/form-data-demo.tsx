"use client";

import { Button, Stack, Text } from "@foundry-kit/ui";
import { formatBytes } from "@foundry-kit/utils";
import { useState, type ReactNode } from "react";

/** Wraps fields in a real <form> and shows what it would submit, files included. */
export function FormDataDemo({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<[string, string][] | null>(null);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setEntries(
          [...data.entries()].map(([key, value]) => [
            key,
            value instanceof File
              ? value.name
                ? `📎 ${value.name} (${formatBytes(value.size)})`
                : "(no file)"
              : value,
          ]),
        );
      }}
    >
      <Stack gap="lg">
        {children}
        <div>
          <Button type="submit">Submit</Button>
        </div>
        {entries && (
          <Stack gap="xs" className="rounded-md bg-muted p-3">
            <Text variant="caption" tone="muted">
              FormData sent by the browser:
            </Text>
            {entries.map(([key, value], i) => (
              <Text key={i} variant="code" className="bg-transparent p-0">
                {key}: {value}
              </Text>
            ))}
          </Stack>
        )}
      </Stack>
    </form>
  );
}
