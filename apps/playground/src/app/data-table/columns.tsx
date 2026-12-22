import { Badge, type BadgeTone } from "@foundry-kit/ui";
import { formatMoney } from "@foundry-kit/utils";
import type { DataTableColumn } from "@foundry-kit/ui/data-table";
import { cityOptions, statusOptions, type Order, type Status } from "./orders";

const statusTones: Record<Status, BadgeTone> = {
  new: "info",
  packed: "warning",
  shipped: "neutral",
  delivered: "success",
};

/** Defined once, outside components, so the table doesn't rebuild its models on every render. */
export const orderColumns: DataTableColumn<Order>[] = [
  { id: "id", header: "Order", sortable: true, className: "font-medium" },
  { id: "customer", header: "Customer", sortable: true },
  {
    id: "city",
    header: "City",
    sortable: true,
    filter: { label: "City", options: cityOptions },
  },
  {
    id: "status",
    header: "Status",
    searchable: false,
    filter: { label: "Status", options: statusOptions },
    cell: (o) => <Badge tone={statusTones[o.status]}>{statusOptions.find((s) => s.value === o.status)?.label}</Badge>,
  },
  {
    id: "placed",
    header: "Placed",
    sortable: true,
    searchable: false,
    filter: { type: "date", label: "Placed" },
    value: (o) => new Date(o.placed),
    cell: (o) =>
      new Date(o.placed).toLocaleString("en-PK", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
        timeZone: "Asia/Karachi",
      }),
  },
  {
    id: "total",
    header: "Total",
    align: "end",
    sortable: true,
    searchable: false,
    cell: (o) => <span className="tabular-nums">{formatMoney(o.total, "PKR", "en-PK")}</span>,
  },
];

export const filterIds = orderColumns.filter((c) => c.filter).map((c) => c.id);
