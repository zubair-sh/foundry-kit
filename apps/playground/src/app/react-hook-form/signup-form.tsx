"use client";

import { Form, FormField, useForm } from "@foundry-kit/ui/form";
import { Button, HStack, Stack, Text } from "@foundry-kit/ui";
import { useState } from "react";

export function SignupForm() {
  const form = useForm({
    defaultValues: { email: "", password: "", confirm: "" },
    validations: {
      email: ["required", "email"],
      password: ["required", ["minLength", 8]],
      confirm: ["required", ["matches", "password", "Passwords don't match."]],
    },
  });
  const [done, setDone] = useState<string | null>(null);

  return (
    <Form form={form} onSubmit={(values) => setDone(values.email)}>
      <Stack gap="lg">
        <FormField type="email" name="email" label="Email" />
        <FormField type="password" name="password" label="Password" hint="At least 8 characters." />
        <FormField type="password" name="confirm" label="Confirm password" />
        <HStack gap="sm">
          <Button type="submit">Create account</Button>
        </HStack>
        {done && (
          <Text variant="small" tone="success">
            Valid: {done}
          </Text>
        )}
      </Stack>
    </Form>
  );
}
