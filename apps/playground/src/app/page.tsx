import { Box, Grid, Stack, Text } from "@foundry-kit/ui";
import Link from "next/link";
import { Page, PageTitle } from "@/components/demo";
import { pages } from "@/components/pages";

export default function Overview() {
  return (
    <Page>
      <PageTitle
        title="foundry-kit playground"
        description="Every component in light, dark and RTL. Use the header to switch theme and direction; collapse the sidebar or shrink the window to see the mobile drawer."
      />
      <Grid columns={{ base: 1, sm: 2, lg: 3 }}>
        {pages
          .filter((p) => p.href !== "/")
          .map((p) => (
            <Box
              key={p.href}
              asChild
              surface="card"
              border
              radius="lg"
              padding="lg"
              className="transition-colors hover:bg-accent"
            >
              <Link href={p.href}>
                <Stack gap="sm">
                  <span className="text-primary [&_svg]:size-5">{p.icon}</span>
                  <Text weight="medium">{p.label}</Text>
                  <Text variant="caption" tone="muted">
                    {p.group}
                  </Text>
                </Stack>
              </Link>
            </Box>
          ))}
      </Grid>
    </Page>
  );
}
