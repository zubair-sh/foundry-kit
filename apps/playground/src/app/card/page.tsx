import { Badge } from "@/components/badge";
import { Button, Card, Grid, HStack, Stack, Text } from "@foundry-kit/ui";
import { MoreHorizontal } from "lucide-react";
import NextLink from "next/link";
import { Page, PageTitle } from "@/components/demo";

const stats = [
  { label: "Orders today", value: "128", note: "+12% vs yesterday" },
  { label: "Pending shipments", value: "34", note: "8 overdue" },
  { label: "Revenue", value: "Rs 412,300", note: "This week" },
];

export default function CardPage() {
  return (
    <Page>
      <PageTitle
        title="Card"
        description="Card.Root, Header, Title, Description, Action, Content, Footer. Every playground demo is a Card."
      />

      <Grid columns={{ base: 1, md: 3 }}>
        {stats.map((s) => (
          <Card.Root key={s.label}>
            <Card.Header>
              <Card.Description>{s.label}</Card.Description>
              <Card.Title className="text-2xl">{s.value}</Card.Title>
            </Card.Header>
            <Card.Footer>
              <Text variant="caption" tone="muted">
                {s.note}
              </Text>
            </Card.Footer>
          </Card.Root>
        ))}
      </Grid>

      <Grid columns={{ base: 1, md: 2 }}>
        <Card.Root>
          <Card.Header>
            <Card.Title>Order #1042</Card.Title>
            <Card.Description>Placed by Ayesha Khan · 3 items</Card.Description>
            <Card.Action>
              <Button variant="ghost" size="icon" aria-label="More actions">
                <MoreHorizontal />
              </Button>
            </Card.Action>
          </Card.Header>
          <Card.Content>
            <Stack gap="xs">
              <Text variant="small">Ship to: House 12, Street 4, Lahore</Text>
              <Text variant="small" tone="muted">
                Courier: TCS · Cash on delivery
              </Text>
            </Stack>
          </Card.Content>
          <Card.Footer className="justify-end">
            <Button variant="outline">Print slip</Button>
            <Button>Mark shipped</Button>
          </Card.Footer>
        </Card.Root>

        <Card.Root asChild className="transition-colors hover:bg-accent">
          <NextLink href="/dialog">
            <Card.Header>
              <Card.Title>Clickable card</Card.Title>
              <Card.Description>Card.Root asChild renders the link as the card.</Card.Description>
            </Card.Header>
            <Card.Content>
              <HStack gap="xs">
                <Badge>asChild</Badge>
                <Text variant="small" tone="muted">
                  Goes to the Dialog page
                </Text>
              </HStack>
            </Card.Content>
          </NextLink>
        </Card.Root>
      </Grid>
    </Page>
  );
}
