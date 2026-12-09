import { Accordion, Grid, HStack, Icon, Text, type AccordionVariant } from "@foundry-kit/ui";
import { CreditCard, Package, Truck } from "lucide-react";
import { Demo, Page, PageTitle } from "@/components/demo";

const faqs = [
  {
    id: "shipping",
    q: "How long does delivery take?",
    a: "Orders inside Lahore, Karachi and Islamabad arrive in 1–2 working days; elsewhere in 3–5.",
  },
  {
    id: "cod",
    q: "Do you offer cash on delivery?",
    a: "Yes, on all orders under Rs 50,000. The courier collects the amount at the door.",
  },
  {
    id: "returns",
    q: "Can I return an item?",
    a: "Within 7 days of delivery, unused and in its original packaging. Refunds go back to the original payment method.",
  },
];

const variants: AccordionVariant[] = ["plain", "contained", "separated"];

export default function AccordionPage() {
  return (
    <Page>
      <PageTitle
        title="Accordion"
        description="Radix Accordion: arrow keys move between headers, Home/End jump. single opens one at a time; multiple opens any number."
      />

      <Demo title='type="single" collapsible (default first item open)'>
        <Accordion.Root type="single" collapsible defaultValue="shipping">
          {faqs.map((f) => (
            <Accordion.Item key={f.id} value={f.id}>
              <Accordion.Trigger>{f.q}</Accordion.Trigger>
              <Accordion.Content>{f.a}</Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </Demo>

      <Demo title="Variants">
        <Grid columns={{ base: 1, lg: 3 }} gap="lg">
          {variants.map((variant) => (
            <div key={variant} className="grid content-start gap-2">
              <Text variant="caption" tone="muted">
                variant=&quot;{variant}&quot;
              </Text>
              <Accordion.Root type="single" collapsible variant={variant}>
                {faqs.map((f) => (
                  <Accordion.Item key={f.id} value={f.id}>
                    <Accordion.Trigger>{f.q}</Accordion.Trigger>
                    <Accordion.Content>{f.a}</Accordion.Content>
                  </Accordion.Item>
                ))}
              </Accordion.Root>
            </div>
          ))}
        </Grid>
      </Demo>

      <Demo title='type="multiple", icons in triggers, a disabled item'>
        <Accordion.Root type="multiple" variant="contained" defaultValue={["payment"]}>
          <Accordion.Item value="payment">
            <Accordion.Trigger>
              <HStack gap="sm">
                <Icon tone="muted">
                  <CreditCard />
                </Icon>
                Payment methods
              </HStack>
            </Accordion.Trigger>
            <Accordion.Content>Cash on delivery, JazzCash, Easypaisa and cards.</Accordion.Content>
          </Accordion.Item>
          <Accordion.Item value="couriers">
            <Accordion.Trigger>
              <HStack gap="sm">
                <Icon tone="muted">
                  <Truck />
                </Icon>
                Couriers
              </HStack>
            </Accordion.Trigger>
            <Accordion.Content>TCS, Leopards and M&amp;P are connected.</Accordion.Content>
          </Accordion.Item>
          <Accordion.Item value="packaging" disabled>
            <Accordion.Trigger>
              <HStack gap="sm">
                <Icon tone="muted">
                  <Package />
                </Icon>
                Packaging (coming soon)
              </HStack>
            </Accordion.Trigger>
            <Accordion.Content>Not available yet.</Accordion.Content>
          </Accordion.Item>
        </Accordion.Root>
      </Demo>
    </Page>
  );
}
