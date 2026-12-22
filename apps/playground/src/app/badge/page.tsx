import { Badge, HStack, Table, type BadgeTone } from "@foundry-kit/ui";
import { Truck } from "lucide-react";
import { Demo, Page, PageTitle } from "@/components/demo";

const tones: { tone: BadgeTone; label: string }[] = [
  { tone: "neutral", label: "Shipped" },
  { tone: "info", label: "New" },
  { tone: "success", label: "Delivered" },
  { tone: "warning", label: "Packed" },
  { tone: "destructive", label: "Returned" },
];

export default function BadgePage() {
  return (
    <Page>
      <PageTitle
        title="Badge"
        description="Short status label with the same tones as Alert. The text keeps the foreground color and the dot and tint carry the tone, so every tone stays readable."
      />
      <Demo title="Tones">
        <HStack gap="sm" wrap>
          {tones.map(({ tone, label }) => (
            <Badge key={tone} tone={tone}>
              {label}
            </Badge>
          ))}
        </HStack>
      </Demo>
      <Demo title="Without dot, with an icon, as a link">
        <HStack gap="sm" wrap>
          <Badge tone="info" dot={false}>
            3 new
          </Badge>
          <Badge tone="warning" dot={false}>
            <Truck /> In transit
          </Badge>
          <Badge tone="success" asChild>
            <a href="#">Paid</a>
          </Badge>
        </HStack>
      </Demo>
      <Demo title="In a table">
        <Table.Root>
          <Table.Header>
            <Table.Row className="hover:bg-transparent">
              <Table.Head>Order</Table.Head>
              <Table.Head>Status</Table.Head>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {tones.map(({ tone, label }, i) => (
              <Table.Row key={tone}>
                <Table.Cell className="font-medium">#{1048 - i}</Table.Cell>
                <Table.Cell>
                  <Badge tone={tone}>{label}</Badge>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      </Demo>
    </Page>
  );
}
