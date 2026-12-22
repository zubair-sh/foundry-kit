"use client";

import { tableStateToParams, type DataTableState } from "@foundry-kit/ui";
import { DataTable } from "@foundry-kit/ui/data-table";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { filterIds, orderColumns } from "./columns";
import { timeZone, type Order } from "./orders";

/** Shows one page from the server; changes go to the URL, which re-runs the server query. */
export function ServerOrdersTable({
  rows,
  rowCount,
  state,
}: {
  rows: Order[];
  rowCount: number;
  state: DataTableState;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  return (
    <DataTable
      mode="server"
      data={rows}
      rowCount={rowCount}
      loading={pending}
      columns={orderColumns}
      getRowId={(o) => o.id}
      timeZone={timeZone}
      state={state}
      onStateChange={(next) =>
        startTransition(() => {
          const params = tableStateToParams(next, { filters: filterIds }).toString();
          router.replace(params ? `${pathname}?${params}` : pathname, { scroll: false });
        })
      }
    />
  );
}
