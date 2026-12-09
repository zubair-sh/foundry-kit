import { HStack, Link, Stack, Text } from "@foundry-kit/ui";
import NextLink from "next/link";
import { Demo, Page, PageTitle } from "@/components/demo";

export default function LinkPage() {
  return (
    <Page>
      <PageTitle title="Link" description="Styled text link. Use asChild to render your router's link." />

      <Demo title="Variants">
        <HStack gap="lg" wrap>
          <Link href="#">Default</Link>
          <Link href="#" variant="muted">
            Muted
          </Link>
          <Link href="#" variant="plain">
            Plain
          </Link>
        </HStack>
      </Demo>

      <Demo title="Underline">
        <HStack gap="lg" wrap>
          <Link href="#" underline="hover">
            On hover (default)
          </Link>
          <Link href="#" underline="always">
            Always
          </Link>
          <Link href="#" underline="none">
            None
          </Link>
        </HStack>
      </Demo>

      <Demo title="External (new tab, safe rel, arrow flips in RTL)">
        <Link href="https://nextjs.org" external>
          Next.js docs
        </Link>
      </Demo>

      <Demo title="asChild with next/link, and inline in text">
        <Stack gap="sm">
          <Link asChild>
            <NextLink href="/button">Go to Button page</NextLink>
          </Link>
          <Text>
            Read the{" "}
            <Link href="#" underline="always">
              setup guide
            </Link>{" "}
            before you start.
          </Text>
        </Stack>
      </Demo>
    </Page>
  );
}
