import { Button, HStack, Icon, Stack, Text } from "@foundry-kit/ui";
import { ArrowRight, Download, Pencil, Plus, Trash2 } from "lucide-react";
import { Demo, Page, PageTitle } from "@/components/demo";

const variants = ["default", "secondary", "outline", "ghost", "destructive", "link"] as const;

export default function ButtonPage() {
  return (
    <Page>
      <PageTitle title="Button" />
      <Demo title="Variants">
        <HStack wrap gap="sm">
          {variants.map((v) => (
            <Button key={v} variant={v}>
              {v}
            </Button>
          ))}
        </HStack>
      </Demo>

      <Demo title="startIcon and endIcon (switch to RTL: icons swap sides, the arrow flips)">
        <Stack gap="md">
          <HStack wrap gap="sm">
            <Button startIcon={<Plus />}>New order</Button>
            <Button variant="outline" startIcon={<Download />}>
              Export
            </Button>
            <Button
              variant="secondary"
              endIcon={
                <Icon flipRtl>
                  <ArrowRight />
                </Icon>
              }
            >
              Continue
            </Button>
            <Button variant="destructive" startIcon={<Trash2 />}>
              Delete
            </Button>
          </HStack>
          <HStack wrap gap="sm" align="center">
            <Button size="sm" startIcon={<Plus />}>
              Small
            </Button>
            <Button startIcon={<Plus />}>Default</Button>
            <Button size="lg" startIcon={<Plus />}>
              Large
            </Button>
          </HStack>
        </Stack>
      </Demo>

      <Demo title="Icon-only: icon-sm, icon, icon-lg (always give an aria-label)">
        <Stack gap="md">
          {(["default", "outline", "ghost"] as const).map((variant) => (
            <HStack key={variant} gap="sm" align="center">
              <Button variant={variant} size="icon-sm" aria-label="Edit">
                <Pencil />
              </Button>
              <Button variant={variant} size="icon" aria-label="Edit">
                <Pencil />
              </Button>
              <Button variant={variant} size="icon-lg" aria-label="Edit">
                <Pencil />
              </Button>
              <Text variant="caption" tone="muted">
                {variant}
              </Text>
            </HStack>
          ))}
        </Stack>
      </Demo>

      <Demo title="Sizes, disabled, asChild (icons work with asChild too)">
        <HStack wrap gap="sm" align="center">
          <Button size="sm">Small</Button>
          <Button>Default</Button>
          <Button size="lg">Large</Button>
          <Button disabled startIcon={<Plus />}>
            Disabled
          </Button>
          <Button asChild variant="outline" startIcon={<Download />}>
            <a href="#">Download as link</a>
          </Button>
        </HStack>
      </Demo>
    </Page>
  );
}
