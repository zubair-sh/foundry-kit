import { cn, formatMoney } from "@foundry-kit/utils";
import type { DataTableColumn } from "@foundry-kit/ui/data-table";
import { cityOptions, statusOptions, type Order, type Status } from "./orders";

const statusClasses: Record<Status, string> = {
  new: "bg-primary/10 text-primary",
  packed: "bg-warning/15 text-warning",
  shipped: "bg-secondary text-secondary-foreground",
  delivered: "bg-success/15 text-success",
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
    cell: (o) => (
      <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", statusClasses[o.status])}>
        {statusOptions.find((s) => s.value === o.status)?.label}
      </span>
    ),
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
