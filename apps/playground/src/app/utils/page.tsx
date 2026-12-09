import { Stack, Text } from "@foundry-kit/ui";
import { formatDate, formatMoney, formatNumber, formatRelative, initials, slugify, truncate } from "@foundry-kit/utils";
import { Demo, Page, PageTitle } from "@/components/demo";

const now = Date.parse("2026-12-10");

const rows: [string, string][] = [
  ["formatMoney(123450)", formatMoney(123450)],
  ['formatMoney(123450, "PKR", "ur-PK")', formatMoney(123450, "PKR", "ur-PK")],
  ['formatMoney(1999, "USD", "en-US")', formatMoney(1999, "USD", "en-US")],
  ['formatNumber(1234567.8, "en-PK")', formatNumber(1234567.8, "en-PK")],
  ['formatDate("2026-12-10")', formatDate("2026-12-10")],
  ['formatDate("2026-12-10", "ur")', formatDate("2026-12-10", "ur")],
  ['formatRelative("2026-12-07", "en", now)', formatRelative("2026-12-07", "en", now)],
  ['slugify("Café Orders 2026")', slugify("Café Orders 2026")],
  ['initials("Ayesha Khan")', initials("Ayesha Khan")],
  ['truncate("FulfillX dashboard", 10)', truncate("FulfillX dashboard", 10)],
];

export default function UtilsPage() {
  return (
    <Page>
      <PageTitle title="Utils" description="@foundry-kit/utils: framework-free, runs on server and client." />
      <Demo title="Output">
        <Stack gap="sm">
          {rows.map(([call, result]) => (
            <Stack key={call} direction={{ base: "column", sm: "row" }} gap={{ base: "none", sm: "md" }}>
              <Text variant="code" className="sm:w-80 sm:shrink-0">
                {call}
              </Text>
              <Text variant="small">{result}</Text>
            </Stack>
          ))}
        </Stack>
      </Demo>
    </Page>
  );
}
