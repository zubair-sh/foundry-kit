---
"@foundry-kit/ui": minor
---

Add tables. `Table.Root`, `Header`, `Body`, `Footer`, `Row`, `Head`, `Cell` and `Caption` style plain tables. The new `@foundry-kit/ui/data-table` subpath (optional peer `@tanstack/react-table`) adds `DataTable`: search, sortable columns, a Filters dialog with option filters and date-range filters (today, yesterday, this week, last week, this month… or a custom range), removable filter chips, and pagination. It works on all rows in the browser or, with `mode="server"`, on one page fetched per state. `parseTableState`, `tableStateToParams` and `resolveDateRange` keep that state in the URL and turn date filters into calendar ranges on the server.
