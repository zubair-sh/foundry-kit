import { Box, Grid, GridItem, HStack, Stack, Text, type Space } from "@foundry-kit/ui";
import { Demo, Page, PageTitle } from "@/components/demo";

const spaces: Space[] = ["xs", "sm", "md", "lg", "xl"];

function Tile({ label }: { label: string }) {
  return (
    <Box surface="muted" radius="md" padding="sm">
      <Text variant="small" align="center">
        {label}
      </Text>
    </Box>
  );
}

export default function LayoutPage() {
  return (
    <Page>
      <PageTitle
        title="Box, Stack, Grid"
        description="Layout primitives. Spacing uses one scale: none, xs, sm, md, lg, xl, 2xl."
      />

      <Demo title="Box: surface, border, radius, padding, shadow">
        <Grid columns={{ base: 1, sm: 2, lg: 4 }}>
          <Box padding="md" border radius="md">
            none + border
          </Box>
          <Box padding="md" surface="card" border radius="lg" shadow>
            card + shadow
          </Box>
          <Box padding="md" surface="muted" radius="xl">
            muted
          </Box>
          <Box padding="md" surface="primary" radius="xl">
            primary
          </Box>
        </Grid>
      </Demo>

      <Demo title="Stack: column (default) with each gap size">
        <Grid columns={{ base: 2, md: 5 }}>
          {spaces.map((gap) => (
            <Stack key={gap} gap={gap}>
              <Text variant="caption" tone="muted">
                gap=&quot;{gap}&quot;
              </Text>
              <Tile label="1" />
              <Tile label="2" />
              <Tile label="3" />
            </Stack>
          ))}
        </Grid>
      </Demo>

      <Demo title="HStack: row, justify between, wraps; flips in RTL">
        <HStack justify="between" wrap>
          <Tile label="start" />
          <Tile label="middle" />
          <Tile label="end" />
        </HStack>
      </Demo>

      <Demo title='Responsive Stack: direction={{ base: "column", md: "row" }}'>
        <Stack direction={{ base: "column", md: "row" }} gap={{ base: "sm", md: "lg" }}>
          <Tile label="column on mobile" />
          <Tile label="row from md" />
          <Tile label="gap grows too" />
        </Stack>
      </Demo>

      <Demo title="Grid: columns={{ base: 1, sm: 2, lg: 4 }}">
        <Grid columns={{ base: 1, sm: 2, lg: 4 }}>
          {Array.from({ length: 8 }, (_, i) => (
            <Tile key={i} label={`${i + 1}`} />
          ))}
        </Grid>
      </Demo>

      <Demo title="Grid with GridItem spans (12 columns)">
        <Grid columns={12} gap="sm">
          <GridItem span={{ base: 12, md: 8 }}>
            <Tile label="span 12 → 8" />
          </GridItem>
          <GridItem span={{ base: 12, md: 4 }}>
            <Tile label="span 12 → 4" />
          </GridItem>
          <GridItem span={4}>
            <Tile label="4" />
          </GridItem>
          <GridItem span={4}>
            <Tile label="4" />
          </GridItem>
          <GridItem span={4}>
            <Tile label="4" />
          </GridItem>
          <GridItem span="full">
            <Tile label="full" />
          </GridItem>
        </Grid>
      </Demo>

      <Demo title='Auto-fit grid: minChildWidth="12rem" (no breakpoints)'>
        <Grid minChildWidth="12rem" gap="sm">
          {Array.from({ length: 6 }, (_, i) => (
            <Tile key={i} label={`card ${i + 1}`} />
          ))}
        </Grid>
      </Demo>
    </Page>
  );
}
