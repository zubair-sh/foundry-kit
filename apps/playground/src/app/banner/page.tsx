import { Banner, Box, Button, Link, Stack, type BannerTone } from "@foundry-kit/ui";
import { Megaphone } from "lucide-react";
import { Demo, Page, PageTitle } from "@/components/demo";

const tones: BannerTone[] = ["neutral", "primary", "success", "warning", "destructive"];

export default function BannerPage() {
  return (
    <Page>
      <PageTitle
        title="Banner"
        description="Full-width message for the whole app, usually above the header. Dismiss with Banner.Close; control with open/onOpenChange to remember it."
      />
      <Demo title="Tones (dismissible)">
        <Stack gap="sm">
          {tones.map((tone) => (
            <Box key={tone} border radius="md" className="overflow-hidden">
              <Banner.Root tone={tone}>
                <Banner.Content>
                  <Megaphone />
                  <span>
                    <strong className="font-medium capitalize">{tone}:</strong> Eid deliveries pause from 6 to 9 June.
                  </span>
                </Banner.Content>
                <Banner.Close />
              </Banner.Root>
            </Box>
          ))}
        </Stack>
      </Demo>
      <Demo title="With actions">
        <Box border radius="md" className="overflow-hidden">
          <Banner.Root tone="primary">
            <Banner.Content>Your trial ends in 3 days.</Banner.Content>
            <Banner.Actions>
              <Button size="sm" variant="secondary">
                Upgrade
              </Button>
              <Link href="#" variant="plain" underline="always" className="text-primary-foreground">
                Compare plans
              </Link>
            </Banner.Actions>
            <Banner.Close />
          </Banner.Root>
        </Box>
      </Demo>
    </Page>
  );
}
