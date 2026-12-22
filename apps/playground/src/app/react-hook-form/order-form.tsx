"use client";

import { RichTextEditor } from "@foundry-kit/ui/editor";
import { Form, FormField, useForm, type Validations } from "@foundry-kit/ui/form";
import { Button, Grid, HStack, Stack, Text, type Option } from "@foundry-kit/ui";
import { useState } from "react";

type OrderValues = {
  customer: string;
  email: string;
  phone: string;
  quantity?: number;
  deliverOn: string;
  city: string;
  payment: string;
  notes: string;
  attachments: File[];
  channels: string[];
  giftWrap: boolean;
  terms: boolean;
};

const defaultValues: OrderValues = {
  customer: "",
  email: "",
  phone: "",
  quantity: 1,
  deliverOn: "",
  city: "",
  payment: "cod",
  notes: "",
  attachments: [],
  channels: ["sms"],
  giftWrap: false,
  terms: false,
};

// Messages for the built-in rules come from <FormMessagesProvider> in the root layout;
// a rule can also carry its own message as its last item.
const validations: Validations<OrderValues> = {
  customer: ["required", ["minLength", 2]],
  email: ["required", "email"],
  phone: ["required", ["pattern", /^3\d{9}$/, "10 digits starting with 3, e.g. 3001234567"]],
  quantity: ["required", "integer", ["min", 1], ["max", 99]],
  deliverOn: ["required", ["min", "2026-12-10", "Choose today or later."]],
  city: ["required"],
  payment: ["required"],
  notes: ["required", ["maxLength", 5000]],
  attachments: [["maxLength", 3]],
  channels: [["minLength", 1, "Pick at least one."]],
  terms: [["required", "Accept the terms to continue."]],
};

const cities: Option[] = [
  { value: "lahore", label: "Lahore" },
  { value: "karachi", label: "Karachi" },
  { value: "islamabad", label: "Islamabad" },
];

const paymentMethods: Option[] = [
  { value: "cod", label: "Cash on delivery" },
  { value: "card", label: "Card" },
];

const channels: Option[] = [
  { value: "sms", label: "SMS" },
  { value: "email", label: "Email" },
  { value: "whatsapp", label: "WhatsApp" },
];

export function OrderForm() {
  const form = useForm({ defaultValues, validations, mode: "onTouched" });
  const [submitted, setSubmitted] = useState<string | null>(null);

  return (
    <Form
      form={form}
      onSubmit={(values) =>
        setSubmitted(
          JSON.stringify({ ...values, attachments: values.attachments.map((f) => `${f.name} (${f.size} B)`) }, null, 2),
        )
      }
    >
      <Stack gap="lg">
        <Grid columns={{ base: 1, md: 2 }} gap="lg">
          <FormField type="text" name="customer" label="Customer" autoComplete="name" />
          <FormField type="email" name="email" label="Email" />
          <FormField type="tel" name="phone" label="Phone" placeholder="3001234567" />
          <FormField type="number" name="quantity" label="Quantity" min={1} max={99} />
          <FormField type="date" name="deliverOn" label="Deliver on" min="2026-12-10" />
          <FormField type="select" name="city" label="City" placeholder="Choose a city" options={cities} />
          <FormField type="radio" name="payment" label="Payment" options={paymentMethods} />
          <FormField type="checkbox" name="channels" label="Notify me by" options={channels} />
          <FormField type="file" name="attachments" label="Attachments" hint="Up to 3 files." multiple />
        </Grid>

        <FormField
          name="notes"
          label="Notes"
          hint="Rich text, stored as HTML."
          component={RichTextEditor}
          placeholder="Anything the packer should know…"
          tools={["bold", "italic", "bulletList", "orderedList", "link"]}
        />

        <Stack gap="sm">
          <FormField type="switch" name="giftWrap" label="Gift wrap" description="Rs 150 extra." />
          <FormField type="checkbox" name="terms" label="I accept the terms of sale" />
        </Stack>

        <HStack gap="sm">
          <Button type="submit" disabled={form.formState.isSubmitting}>
            Place order
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              form.reset(defaultValues);
              setSubmitted(null);
            }}
          >
            Reset
          </Button>
        </HStack>

        {submitted && (
          <Stack gap="xs" className="rounded-md bg-muted p-3">
            <Text variant="caption" tone="muted">
              Parsed values passed to onSubmit:
            </Text>
            <pre className="overflow-x-auto font-mono text-xs">{submitted}</pre>
          </Stack>
        )}
      </Stack>
    </Form>
  );
}
