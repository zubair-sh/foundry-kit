import { Stack, Text } from "@foundry-kit/ui";
import { Demo, Page, PageTitle } from "@/components/demo";

export default function TextPage() {
  return (
    <Page>
      <PageTitle
        title="Text"
        description="variant sets the look, as sets the HTML element. Defaults: h1 → <h1>, body → <p>, caption → <span>."
      />

      <Demo title="Variants">
        <Stack gap="sm">
          <Text variant="display">Display</Text>
          <Text variant="h1">Heading 1</Text>
          <Text variant="h2">Heading 2</Text>
          <Text variant="h3">Heading 3</Text>
          <Text variant="h4">Heading 4</Text>
          <Text variant="lead">Lead paragraph for introductions.</Text>
          <Text>Body text, the default.</Text>
          <Text variant="small">Small text</Text>
          <Text variant="caption">Caption text</Text>
          <Text variant="code">pnpm add @foundry-kit/ui</Text>
        </Stack>
      </Demo>

      <Demo title="Tones">
        <Stack gap="xs">
          <Text tone="default">default</Text>
          <Text tone="muted">muted</Text>
          <Text tone="primary">primary</Text>
          <Text tone="success">success</Text>
          <Text tone="warning">warning</Text>
          <Text tone="destructive">destructive</Text>
        </Stack>
      </Demo>

      <Demo title="Weight, alignment (logical: start/end flip in RTL), truncate">
        <Stack gap="xs">
          <Text weight="normal">normal</Text>
          <Text weight="medium">medium</Text>
          <Text weight="semibold">semibold</Text>
          <Text weight="bold">bold</Text>
          <Text align="start">align start</Text>
          <Text align="center">align center</Text>
          <Text align="end">align end</Text>
          <Text truncate className="max-w-64">
            This long sentence is truncated with an ellipsis when it runs out of room.
          </Text>
        </Stack>
      </Demo>

      <Demo title="Urdu sample (switch to RTL)">
        <Stack gap="xs">
          <Text variant="h3" lang="ur">
            آرڈر کی تفصیلات
          </Text>
          <Text lang="ur" tone="muted">
            آپ کا آرڈر کل تک پہنچ جائے گا۔
          </Text>
        </Stack>
      </Demo>
    </Page>
  );
}
