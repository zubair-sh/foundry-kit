import { Button, EmptyState, Grid, Separator, Stack, Stat, Text } from "@foundry-kit/ui";
import { Inbox, Plus } from "lucide-react";
import { Demo, Page, PageTitle } from "@/components/demo";

export default function StatPage() {
  return (
    <Page>
      <PageTitle
        title="Stat, EmptyState, Separator"
        description="Dashboard figures with their change, what to show when there is nothing yet, and a line between content (optionally with a label)."
      />
      <Demo title="Stat">
        <Grid columns={{ base: 1, sm: 2, lg: 4 }} gap="md">
          <Stat label="Orders today" value="48" change={{ value: "+12%", trend: "up" }} hint="vs yesterday" />
          <Stat label="Waiting to pack" value="17" hint="5 overdue" />
          <Stat label="Returns" value="6" change={{ value: "+2", trend: "up", positive: "down" }} hint="this week" />
          <Stat label="COD to collect" value="Rs 184,575" change={{ value: "−4%", trend: "down" }} />
        </Grid>
      </Demo>
      <Demo title="EmptyState">
        <EmptyState
          bordered
          icon={<Inbox />}
          title="No orders yet"
          description="Orders from your store, WhatsApp and phone calls will appear here."
          actions={<Button startIcon={<Plus />}>Add an order</Button>}
        />
      </Demo>
      <Demo title="Separator">
        <Stack gap="md">
          <Text>Above the line</Text>
          <Separator />
          <Separator label="or" />
          <div className="flex h-6 items-center gap-3">
            <Text>Left</Text>
            <Separator orientation="vertical" />
            <Text>Right</Text>
          </div>
        </Stack>
      </Demo>
    </Page>
  );
}
