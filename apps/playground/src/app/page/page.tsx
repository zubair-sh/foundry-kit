import { Button, Card, Grid, Page, Text, ThemeToggle } from "@foundry-kit/ui";
import { Plus } from "lucide-react";
import { Demo, Page as DemoPage, PageTitle } from "@/components/demo";

export default function PageDemo() {
  return (
    <DemoPage>
      <PageTitle
        title="Page"
        description="Page.Root, Header, Main, Section, Footer, Container for full pages (landing, sign-in); Page.Heading, Title, Description, Actions for the top of any page, dashboard pages included."
      />

      <Demo title="Heading with actions (dashboard page)">
        <Page.Heading>
          <Page.Title asChild>
            <h2>Orders</h2>
          </Page.Title>
          <Page.Description>Everything placed in the last 30 days.</Page.Description>
          <Page.Actions>
            <Button variant="outline">Export</Button>
            <Button startIcon={<Plus />}>New order</Button>
          </Page.Actions>
        </Page.Heading>
      </Demo>

      <Demo title="Full page frame (landing)">
        <div className="overflow-hidden rounded-lg border">
          <Page.Root className="min-h-0">
            <Page.Header sticky>
              <Text weight="semibold">Brand</Text>
              <ThemeToggle />
            </Page.Header>
            <Page.Main>
              <Page.Section spacing="md" width="md" className="grid gap-2 text-center">
                <Text variant="h2" as="h3" align="center">
                  Hero section
                </Text>
                <Text tone="muted" align="center">
                  Centered in a medium-width container.
                </Text>
              </Page.Section>
              <Page.Section id="features" tone="muted" bordered spacing="md">
                <Grid columns={{ base: 1, sm: 3 }} gap="md">
                  {["One", "Two", "Three"].map((item) => (
                    <Card.Root key={item}>
                      <Card.Header>
                        <Card.Title>{item}</Card.Title>
                      </Card.Header>
                    </Card.Root>
                  ))}
                </Grid>
              </Page.Section>
            </Page.Main>
            <Page.Footer>
              <Text variant="caption" tone="muted">
                © Brand
              </Text>
            </Page.Footer>
          </Page.Root>
        </div>
      </Demo>

      <Demo title="Centered page (sign-in)">
        <div className="overflow-hidden rounded-lg border">
          <Page.Root tone="muted" className="min-h-96">
            <Page.Header bordered={false} width="full">
              <Button variant="ghost" size="sm">
                Back
              </Button>
              <ThemeToggle />
            </Page.Header>
            <Page.Main align="center">
              <Card.Root className="w-full max-w-sm">
                <Card.Header>
                  <Card.Title>Sign in</Card.Title>
                  <Card.Description>The card sits in the middle of the remaining space.</Card.Description>
                </Card.Header>
              </Card.Root>
            </Page.Main>
          </Page.Root>
        </div>
      </Demo>
    </DemoPage>
  );
}
