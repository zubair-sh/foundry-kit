// Server-safe: no "use client". Read and write a data table's state as URL search params, on the server or client.

/** What a data table shows: search text, sort, filters and page. Pages count from 1. */
export type DataTableState = {
  search: string;
  /** Column id, `desc` for descending; `null` for the data's own order. */
  sort: { id: string; desc: boolean } | null;
  /** Column id → chosen option value. */
  filters: Record<string, string>;
  page: number;
  pageSize: number;
};

export const defaultTableState: DataTableState = { search: "", sort: null, filters: {}, page: 1, pageSize: 10 };

export type TableParamsOptions = {
  /** Ids of the columns with a filter; each is read from and written to a param of the same name. */
  filters?: string[];
  /** Defaults to 10. Pages of this size are left out of the URL. */
  pageSize?: number;
  /** Allowed page sizes; other values fall back to `pageSize`. */
  pageSizeOptions?: number[];
};

type ParamsInput = URLSearchParams | Record<string, string | string[] | undefined>;

const first = (params: ParamsInput, key: string) => {
  const value = params instanceof URLSearchParams ? params.get(key) : params[key];
  return (Array.isArray(value) ? value[0] : value) ?? undefined;
};

const positiveInt = (value: string | undefined) => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : undefined;
};

/**
 * Table state from URL params: `q` (search), `sort` (`total` or `-total` for descending), `page`, `size`,
 * and one param per filter column. Accepts Next.js `searchParams` or `URLSearchParams`.
 */
export function parseTableState(params: ParamsInput, options: TableParamsOptions = {}): DataTableState {
  const defaultSize = options.pageSize ?? defaultTableState.pageSize;
  const size = positiveInt(first(params, "size"));
  const sortParam = first(params, "sort");
  const filters: Record<string, string> = {};
  for (const id of options.filters ?? []) {
    const value = first(params, id);
    if (value) filters[id] = value;
  }

  return {
    search: first(params, "q") ?? "",
    sort: sortParam ? { id: sortParam.replace(/^-/, ""), desc: sortParam.startsWith("-") } : null,
    filters,
    page: positiveInt(first(params, "page")) ?? 1,
    pageSize: size && (!options.pageSizeOptions || options.pageSizeOptions.includes(size)) ? size : defaultSize,
  };
}

/** URL params for a table state, leaving out defaults. Pass the result to `router.replace(\`?\${params}\`)`. */
export function tableStateToParams(state: DataTableState, options: TableParamsOptions = {}): URLSearchParams {
  const params = new URLSearchParams();
  if (state.search) params.set("q", state.search);
  if (state.sort) params.set("sort", `${state.sort.desc ? "-" : ""}${state.sort.id}`);
  for (const [id, value] of Object.entries(state.filters)) if (value) params.set(id, value);
  if (state.page > 1) params.set("page", String(state.page));
  if (state.pageSize !== (options.pageSize ?? defaultTableState.pageSize)) params.set("size", String(state.pageSize));
  return params;
}

/* ---------------------------------- Date filters ---------------------------------- */

/** Ranges a date filter offers. Its value in the state (and URL) is the preset name, or `from..to` for a custom range. */
export const datePresets = [
  "today",
  "yesterday",
  "last7Days",
  "thisWeek",
  "lastWeek",
  "last30Days",
  "thisMonth",
  "lastMonth",
  "thisYear",
] as const;

export type DatePreset = (typeof datePresets)[number];

export type DateRangeOptions = {
  /** Time zone that decides where "today" starts, e.g. "Asia/Karachi". Defaults to the runtime's own zone. */
  timeZone?: string;
  /** 0 = Sunday, 1 = Monday (default). */
  weekStartsOn?: number;
  /** Defaults to now; pass a fixed date in tests. */
  now?: Date;
};

/** Calendar dates as "YYYY-MM-DD", both ends included. Either end can be missing for an open range. */
export type DateRange = { from?: string; to?: string };

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** A filter value for a custom range: `customDateRange("2026-12-01", "2026-12-15")` → "2026-12-01..2026-12-15". */
export function customDateRange(from?: string, to?: string): string {
  return `${from ?? ""}..${to ?? ""}`;
}

/** Today's calendar date in a time zone, as "YYYY-MM-DD". */
export function todayIn(timeZone?: string, now = new Date()): string {
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Calendar date of a moment in a time zone, as "YYYY-MM-DD" (for comparing with a DateRange). */
export function dateIn(value: Date | string | number, timeZone?: string): string {
  return todayIn(timeZone, value instanceof Date ? value : new Date(value));
}

// Calendar arithmetic on "YYYY-MM-DD", done in UTC so time zones and daylight saving can't shift a day.
const toUtc = (date: string) => new Date(`${date}T00:00:00Z`);
const fromUtc = (date: Date) => date.toISOString().slice(0, 10);
const addDays = (date: string, days: number) => {
  const d = toUtc(date);
  d.setUTCDate(d.getUTCDate() + days);
  return fromUtc(d);
};

/**
 * The calendar dates a date filter value covers: a preset ("thisWeek") or a custom range ("2026-12-01..2026-12-15").
 * Returns null for an unknown value. Use it on the server to build the query for a date filter.
 */
export function resolveDateRange(value: string, options: DateRangeOptions = {}): DateRange | null {
  if (value.includes("..")) {
    const [from, to] = value.split("..");
    const range: DateRange = {};
    if (from && ISO_DATE.test(from)) range.from = from;
    if (to && ISO_DATE.test(to)) range.to = to;
    return range.from || range.to ? range : null;
  }

  const today = todayIn(options.timeZone, options.now);
  const weekStartsOn = options.weekStartsOn ?? 1;
  const weekday = toUtc(today).getUTCDay();
  const weekStart = addDays(today, -((weekday - weekStartsOn + 7) % 7));
  const [year, month] = today.split("-");
  const monthStart = `${year}-${month}-01`;

  switch (value as DatePreset) {
    case "today":
      return { from: today, to: today };
    case "yesterday":
      return { from: addDays(today, -1), to: addDays(today, -1) };
    case "last7Days":
      return { from: addDays(today, -6), to: today };
    case "thisWeek":
      return { from: weekStart, to: addDays(weekStart, 6) };
    case "lastWeek":
      return { from: addDays(weekStart, -7), to: addDays(weekStart, -1) };
    case "last30Days":
      return { from: addDays(today, -29), to: today };
    case "thisMonth":
      return { from: monthStart, to: addDays(fromUtc(new Date(Date.UTC(+year!, +month!, 1))), -1) };
    case "lastMonth": {
      const lastMonthStart = fromUtc(new Date(Date.UTC(+year!, +month! - 2, 1)));
      return { from: lastMonthStart, to: addDays(monthStart, -1) };
    }
    case "thisYear":
      return { from: `${year}-01-01`, to: `${year}-12-31` };
    default:
      return null;
  }
}

/** Whether a calendar date ("YYYY-MM-DD") falls in a range. */
export function isInDateRange(date: string, range: DateRange): boolean {
  return (!range.from || date >= range.from) && (!range.to || date <= range.to);
}
