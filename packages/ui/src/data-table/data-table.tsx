import { cn } from "@foundry-kit/utils";
import {
  columnFilteringFeature,
  createFilteredRowModel,
  createSortedRowModel,
  filterFn_equalsString,
  filterFn_includesString,
  globalFilteringFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnDef,
  type ColumnFiltersState,
  type FilterFn,
  type RowData,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown, Search } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Button,
  Icon,
  Input,
  SelectContent,
  SelectItem,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
} from "../client";
import {
  dateIn,
  defaultTableState,
  isInDateRange,
  resolveDateRange,
  type DataTableState,
  type DateRangeOptions,
} from "../data/table-state";
import { FilterChips, FilterDialog, englishFilterLabels, type ColumnFilter, type FilterLabels } from "./filters";

const features = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  filterFns: { includesString: filterFn_includesString, equalsString: filterFn_equalsString },
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text, basic: sortFn_basic, datetime: sortFn_datetime },
});

type Features = typeof features;

export type DataTableColumn<T extends RowData> = {
  /** Column id; also the sort and filter key (and URL param name for filters). */
  id: string;
  header: ReactNode;
  /** The value to search, sort and filter by. Defaults to `row[id]`. */
  value?: (row: T) => string | number | Date | null | undefined;
  /** What the cell shows. Defaults to the value. */
  cell?: (row: T) => ReactNode;
  sortable?: boolean;
  /** Include in the search box. Defaults to true. */
  searchable?: boolean;
  /**
   * Offer this column in the Filters dialog: `{ label, options }` keeps rows equal to the chosen option;
   * `{ type: "date", label }` keeps rows in a date range (today, this week, a custom range…).
   */
  filter?: ColumnFilter;
  align?: "start" | "center" | "end";
  className?: string;
};

export type DataTableLabels = FilterLabels & {
  search: string;
  noResults: string;
  rowsPerPage: string;
  previousPage: string;
  nextPage: string;
  /** "1–10 of 48" */
  range: (from: number, to: number, total: number) => string;
  /** "Page 1 of 5" */
  page: (page: number, pageCount: number) => string;
};

const englishLabels: DataTableLabels = {
  ...englishFilterLabels,
  search: "Search…",
  noResults: "No results.",
  rowsPerPage: "Rows per page",
  previousPage: "Previous page",
  nextPage: "Next page",
  range: (from, to, total) => (total === 0 ? "0 results" : `${from}–${to} of ${total}`),
  page: (page, pageCount) => `Page ${page} of ${pageCount}`,
};

export type DataTableProps<T extends RowData> = {
  /** All rows (client mode), or the current page from the server (server mode). */
  data: T[];
  columns: DataTableColumn<T>[];
  /** Stable row key. Defaults to the row index. */
  getRowId?: (row: T, index: number) => string;
  /**
   * "client" (default): the table searches, sorts, filters and pages `data` itself.
   * "server": `data` is already the requested page; read the state from `onStateChange` and pass `rowCount`.
   */
  mode?: "client" | "server";
  /** Total rows matching the current search and filters (server mode). */
  rowCount?: number;
  /** Dims the rows while the next page loads (server mode). */
  loading?: boolean;
  /** Show the search box. Defaults to true. */
  searchable?: boolean;
  /** Choices for rows per page. Defaults to [10, 20, 50]. */
  pageSizeOptions?: number[];
  /** Controlled state, e.g. read from the URL. Pair with `onStateChange`. */
  state?: DataTableState;
  /** Initial state when uncontrolled. */
  defaultState?: Partial<DataTableState>;
  onStateChange?: (state: DataTableState) => void;
  /** Extra controls at the end of the toolbar (export, "New order"…). */
  actions?: ReactNode;
  /** Shown instead of `labels.noResults` when there are no rows. */
  empty?: ReactNode;
  /** Text for the built-in controls; English by default. */
  labels?: Partial<DataTableLabels>;
  /** Where "today" starts for date filters, e.g. "Asia/Karachi". Defaults to the browser's zone. */
  timeZone?: DateRangeOptions["timeZone"];
  /** First day of the week for "this week" / "last week": 0 = Sunday, 1 = Monday (default). */
  weekStartsOn?: DateRangeOptions["weekStartsOn"];
  className?: string;
};

const alignClasses = { start: "text-start", center: "text-center", end: "text-end" };

/**
 * A table with search, sorting, filter dropdowns and pagination.
 *
 * ```tsx
 * <DataTable
 *   data={orders}
 *   columns={[
 *     { id: "id", header: "Order", sortable: true },
 *     { id: "status", header: "Status", cell: (o) => <Badge tone={toneFor(o.status)}>{o.status}</Badge>,
 *       filter: { label: "Status", options: statuses } },
 *     { id: "total", header: "Total", align: "end", sortable: true, cell: (o) => formatMoney(o.total) },
 *   ]}
 * />
 * ```
 */
export function DataTable<T extends RowData>({
  data,
  columns,
  getRowId,
  mode = "client",
  rowCount,
  loading,
  searchable = true,
  pageSizeOptions = [10, 20, 50],
  state: stateProp,
  defaultState,
  onStateChange,
  actions,
  empty,
  labels: labelsProp,
  timeZone,
  weekStartsOn,
  className,
}: DataTableProps<T>) {
  const labels = { ...englishLabels, ...labelsProp };
  const server = mode === "server";

  const [ownState, setOwnState] = useState<DataTableState>(() => ({
    ...defaultTableState,
    pageSize: pageSizeOptions[0] ?? defaultTableState.pageSize,
    ...defaultState,
  }));
  const state = stateProp ?? ownState;
  const update = (patch: Partial<DataTableState>) => {
    const next = { ...state, ...patch };
    if (stateProp === undefined) setOwnState(next);
    onStateChange?.(next);
  };

  // The search box updates the table after a short pause in typing.
  const [searchText, setSearchText] = useState(state.search);
  // Follow outside changes to the search (e.g. the URL), adjusting state during render.
  const [syncedSearch, setSyncedSearch] = useState(state.search);
  if (state.search !== syncedSearch) {
    setSyncedSearch(state.search);
    setSearchText(state.search);
  }
  useEffect(() => {
    if (searchText === state.search) return;
    const timer = setTimeout(() => update({ search: searchText, page: 1 }), 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only react to typing
  }, [searchText]);

  const columnDefs = useMemo<ColumnDef<Features, T>[]>(
    () =>
      columns.map((column) => ({
        id: column.id,
        accessorFn: (row: T) => (column.value ? column.value(row) : (row as Record<string, unknown>)[column.id]),
        enableSorting: Boolean(column.sortable),
        enableGlobalFilter: column.searchable ?? true,
        enableColumnFilter: Boolean(column.filter),
        filterFn: column.filter?.type === "date" ? dateFilterFn({ timeZone, weekStartsOn }) : "equalsString",
        sortFn: "auto",
      })) as ColumnDef<Features, T>[],
    [columns, timeZone, weekStartsOn],
  );

  const searchableIds = new Set(columns.filter((column) => column.searchable ?? true).map((column) => column.id));
  const sorting: SortingState = state.sort ? [state.sort] : [];
  const columnFilters: ColumnFiltersState = Object.entries(state.filters).map(([id, value]) => ({ id, value }));

  const table = useTable({
    features,
    columns: columnDefs,
    data,
    getRowId,
    // Sorting state is set by the header buttons below; the table only applies it.
    state: { sorting, columnFilters, globalFilter: state.search },
    globalFilterFn: "includesString",
    getColumnCanGlobalFilter: (column) => searchableIds.has(column.id),
    manualSorting: server,
    manualFiltering: server,
  });

  // Client mode pages the searched, filtered, sorted rows here; server mode shows `data` as the page.
  const matching = table.getRowModel().rows;
  const total = server ? (rowCount ?? matching.length) : matching.length;
  const pageCount = Math.max(1, Math.ceil(total / state.pageSize));
  // A search or filter can shrink the list below the current page; show the last page instead.
  const page = server ? state.page : Math.min(state.page, pageCount);
  const rows = server ? matching : matching.slice((page - 1) * state.pageSize, page * state.pageSize);
  const from = total === 0 ? 0 : (page - 1) * state.pageSize + 1;
  const to = Math.min(page * state.pageSize, total);
  const filterColumns = columns.flatMap((column) => (column.filter ? [{ id: column.id, filter: column.filter }] : []));
  const setFilters = (filters: Record<string, string>) => update({ filters, page: 1 });

  return (
    <div data-slot="data-table" className={cn("grid gap-3", className)}>
      {(searchable || filterColumns.length > 0 || actions) && (
        <div data-slot="data-table-toolbar" className="flex flex-wrap items-center gap-2">
          {searchable && (
            <Input
              type="search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder={labels.search}
              aria-label={labels.search}
              start={<Search />}
              className="w-full sm:w-64"
            />
          )}
          {filterColumns.length > 0 && (
            <FilterDialog columns={filterColumns} filters={state.filters} onApply={setFilters} labels={labels} />
          )}
          {actions && <div className="ms-auto flex items-center gap-2">{actions}</div>}
        </div>
      )}
      <FilterChips columns={filterColumns} filters={state.filters} onChange={setFilters} labels={labels} />

      <div className="rounded-lg border">
        <TableRoot>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {columns.map((column) => {
                const sorted = state.sort?.id === column.id ? (state.sort.desc ? "desc" : "asc") : false;
                return (
                  <TableHead
                    key={column.id}
                    aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}
                    className={cn(alignClasses[column.align ?? "start"], column.className)}
                  >
                    {column.sortable ? (
                      <button
                        type="button"
                        onClick={() =>
                          update({
                            // Ascending, then descending, then the data's own order.
                            sort: !sorted
                              ? { id: column.id, desc: false }
                              : sorted === "asc"
                                ? { id: column.id, desc: true }
                                : null,
                            page: 1,
                          })
                        }
                        className={cn(
                          "-mx-2 inline-flex items-center gap-1 rounded-md px-2 py-1 outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50",
                          sorted && "text-foreground",
                        )}
                      >
                        {column.header}
                        <Icon size="xs" className={cn(!sorted && "opacity-50")}>
                          {sorted === "asc" ? <ArrowUp /> : sorted === "desc" ? <ArrowDown /> : <ChevronsUpDown />}
                        </Icon>
                      </button>
                    ) : (
                      column.header
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody aria-busy={loading || undefined} className={cn(loading && "opacity-60 transition-opacity")}>
            {rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                  {empty ?? labels.noResults}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.id}>
                  {columns.map((column) => (
                    <TableCell key={column.id} className={cn(alignClasses[column.align ?? "start"], column.className)}>
                      {column.cell ? column.cell(row.original) : formatValue(row.getValue(column.id))}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </TableRoot>
      </div>

      <div data-slot="data-table-pagination" className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-muted-foreground tabular-nums" aria-live="polite">
          {labels.range(from, to, total)}
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">{labels.rowsPerPage}</span>
            <SelectRoot
              value={String(state.pageSize)}
              onValueChange={(value) => update({ pageSize: Number(value), page: 1 })}
            >
              <SelectTrigger aria-label={labels.rowsPerPage} className="h-8 w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {pageSizeOptions.map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </SelectRoot>
          </div>
          <span className="tabular-nums">{labels.page(page, pageCount)}</span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon-sm"
              aria-label={labels.previousPage}
              disabled={page <= 1}
              onClick={() => update({ page: page - 1 })}
            >
              <Icon flipRtl>
                <ChevronLeft />
              </Icon>
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label={labels.nextPage}
              disabled={page >= pageCount}
              onClick={() => update({ page: page + 1 })}
            >
              <Icon flipRtl>
                <ChevronRight />
              </Icon>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function formatValue(value: unknown): ReactNode {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toLocaleDateString();
  return String(value);
}

/** Keeps rows whose date (calendar day in `timeZone`) falls in the filter's range. */
function dateFilterFn(options: DateRangeOptions): FilterFn<Features, RowData> {
  return (row, columnId, filterValue) => {
    const range = resolveDateRange(String(filterValue), options);
    const value = row.getValue(columnId);
    if (!range) return true;
    if (value === null || value === undefined || value === "") return false;
    return isInDateRange(dateIn(value as Date | string | number, options.timeZone), range);
  };
}
