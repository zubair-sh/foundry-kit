"use client";

import { DataTable } from "@foundry-kit/ui/data-table";
import { orderColumns } from "./columns";
import { orders, timeZone } from "./orders";

export function ClientOrdersTable() {
  return <DataTable data={orders} columns={orderColumns} getRowId={(o) => o.id} timeZone={timeZone} />;
}
