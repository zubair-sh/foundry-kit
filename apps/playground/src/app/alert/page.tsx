import { Alert, Button, Stack, type AlertTone } from "@foundry-kit/ui";
import { Sparkles } from "lucide-react";
import { Demo, Page, PageTitle } from "@/components/demo";

const tones: { tone: AlertTone; title: string; text: string }[] = [
  { tone: "neutral", title: "Heads up", text: "Orders placed after 6 pm ship the next day." },
  { tone: "info", title: "New feature", text: "You can now print packing slips in bulk." },
  { tone: "success", title: "Payment received", text: "Order #1042 is paid and ready to pack." },
  { tone: "warning", title: "Low stock", text: "3 products have fewer than 5 units left." },
  { tone: "destructive", title: "Courier sync failed", text: "Tracking numbers could not be updated." },
];

export default function AlertPage() {
  return (
    <Page>
      <PageTitle
        title="Alert"
        description="Inline message about nearby content. Warning and destructive use role=alert; the rest role=status."
      />
      <Demo title="Tones">
        <Stack gap="sm">
          {tones.map(({ tone, title, text }) => (
            <Alert.Root key={tone} tone={tone}>
              <Alert.Title>{title}</Alert.Title>
              <Alert.Description>{text}</Alert.Description>
            </Alert.Root>
          ))}
        </Stack>
      </Demo>
      <Demo title="With actions, custom icon, no icon">
        <Stack gap="sm">
          <Alert.Root tone="destructive">
            <Alert.Title>Courier sync failed</Alert.Title>
            <Alert.Description>Tracking numbers could not be updated.</Alert.Description>
            <Alert.Actions>
              <Button size="sm" variant="outline">
                Retry
              </Button>
              <Button size="sm" variant="ghost">
                View log
              </Button>
            </Alert.Actions>
          </Alert.Root>
          <Alert.Root tone="info" icon={<Sparkles />}>
            <Alert.Description>Custom icon, description only.</Alert.Description>
          </Alert.Root>
          <Alert.Root icon={false}>
            <Alert.Description>No icon.</Alert.Description>
          </Alert.Root>
        </Stack>
      </Demo>
    </Page>
  );
}
