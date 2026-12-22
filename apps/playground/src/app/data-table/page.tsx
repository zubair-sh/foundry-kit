import { parseTableState } from "@foundry-kit/ui";
import { Suspense } from "react";
import { Demo, Page, PageTitle } from "@/components/demo";
import { ClientOrdersTable } from "./client-table";
import { filterIds } from "./columns";
import { queryOrders } from "./orders";
import { ServerOrdersTable } from "./server-table";

export default function DataTablePage({ searchParams }: PageProps<"/data-table">) {
  return (
    <Page>
      <PageTitle
        title="Data table"
        description="@foundry-kit/ui/data-table (needs @tanstack/react-table): search, sortable columns, filter dropdowns and pagination. Table.Root, Header, Row, Head, Cell from the main entry for plain tables."
      />
      <Demo title="Client mode: all 87 rows passed in, the table does the work">
        <ClientOrdersTable />
      </Demo>
      <Demo title="Server mode: state in the URL (?q=&sort=&status=&placed=thisWeek&page=), the server returns one page">
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
          <ServerOrders searchParams={searchParams} />
        </Suspense>
      </Demo>
    </Page>
  );
}

async function ServerOrders({ searchParams }: { searchParams: PageProps<"/data-table">["searchParams"] }) {
  const state = parseTableState(await searchParams, { filters: filterIds });
  const { rows, rowCount } = await queryOrders(state);
  return <ServerOrdersTable rows={rows} rowCount={rowCount} state={state} />;
}
