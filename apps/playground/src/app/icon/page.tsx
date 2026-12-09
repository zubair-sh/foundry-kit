import { Button, HStack, Icon, Stack, Text } from "@foundry-kit/ui";
import { ArrowRight, Bell, ChevronLeft, CircleCheck, ShoppingCart, TriangleAlert } from "lucide-react";
import { Demo, Page, PageTitle } from "@/components/demo";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;
const tones = ["inherit", "muted", "primary", "success", "warning", "destructive"] as const;

export default function IconPage() {
  return (
    <Page>
      <PageTitle
        title="Icon"
        description="Wraps any SVG icon (lucide-react) with theme sizes and tones. Decorative by default; give a label when the icon stands alone."
      />

      <Demo title="Sizes">
        <HStack gap="lg" align="end">
          {sizes.map((size) => (
            <Stack key={size} gap="xs" align="center">
              <Icon size={size}>
                <ShoppingCart />
              </Icon>
              <Text variant="caption" tone="muted">
                {size}
              </Text>
            </Stack>
          ))}
        </HStack>
      </Demo>

      <Demo title="Tones">
        <HStack gap="lg" wrap>
          {tones.map((tone) => (
            <Stack key={tone} gap="xs" align="center">
              <Icon size="lg" tone={tone}>
                <Bell />
              </Icon>
              <Text variant="caption" tone="muted">
                {tone}
              </Text>
            </Stack>
          ))}
        </HStack>
      </Demo>

      <Demo title="flipRtl on directional icons (switch to RTL)">
        <HStack gap="lg">
          <HStack gap="xs">
            <Icon flipRtl>
              <ChevronLeft />
            </Icon>
            <Text variant="small">Back (flips)</Text>
          </HStack>
          <HStack gap="xs">
            <Icon>
              <ChevronLeft />
            </Icon>
            <Text variant="small">Back (no flip)</Text>
          </HStack>
        </HStack>
      </Demo>

      <Demo title="Meaningful vs decorative">
        <Stack gap="sm">
          <HStack gap="xs">
            <Icon tone="success" label="Paid">
              <CircleCheck />
            </Icon>
            <Text variant="small" tone="muted">
              Standalone status: has a label for screen readers
            </Text>
          </HStack>
          <HStack gap="xs">
            <Icon tone="warning">
              <TriangleAlert />
            </Icon>
            <Text variant="small">Low stock (text says it, so the icon is hidden)</Text>
          </HStack>
          <div>
            <Button>
              Continue
              <Icon flipRtl>
                <ArrowRight />
              </Icon>
            </Button>
          </div>
        </Stack>
      </Demo>
    </Page>
  );
}
