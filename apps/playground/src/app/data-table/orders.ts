import { dateIn, isInDateRange, resolveDateRange, type DataTableState } from "@foundry-kit/ui";

/** Shop time zone: "today" and "this week" follow Pakistan time on the server and in the browser. */
export const timeZone = "Asia/Karachi";

export type Order = { id: string; customer: string; city: string; status: Status; total: number; placed: string };
export type Status = "new" | "packed" | "shipped" | "delivered";

export const statusOptions: { value: Status; label: string }[] = [
  { value: "new", label: "New" },
  { value: "packed", label: "Packed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
];

export const cityOptions = ["Lahore", "Karachi", "Islamabad", "Faisalabad", "Multan", "Peshawar"].map((city) => ({
  value: city,
  label: city,
}));

const names = [
  "Ayesha Khan",
  "Bilal Ahmed",
  "Sana Malik",
  "Usman Tariq",
  "Hira Shah",
  "Zain Ali",
  "Fatima Noor",
  "Omar Farooq",
  "Maryam Iqbal",
  "Hamza Butt",
];
const statuses: Status[] = ["new", "packed", "shipped", "delivered"];

// Orders count back from the start of today (UTC), so the date presets always have matches.
const now = new Date();
const startOfToday = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 12);

/** 87 sample orders over the last ~5 weeks, newest first; no randomness. */
export const orders: Order[] = Array.from({ length: 87 }, (_, i) => ({
  id: `#${1100 - i}`,
  customer: names[(i * 7) % names.length]!,
  city: cityOptions[(i * 5) % cityOptions.length]!.value,
  status: statuses[(i * 3) % statuses.length]!,
  total: 150_000 + ((i * 7919) % 1_200_000),
  placed: new Date(startOfToday - i * 9 * 3_600_000).toISOString(),
}));

/** Stands in for a database query: search, filter, sort and page on the "server". */
export async function queryOrders(state: DataTableState) {
  await new Promise((resolve) => setTimeout(resolve, 300));
  const q = state.search.toLowerCase();
  let rows = orders.filter(
    (o) =>
      (!q || [o.id, o.customer, o.city].some((v) => v.toLowerCase().includes(q))) &&
      Object.entries(state.filters).every(([id, value]) => {
        if (id === "placed") {
          // A real query would turn the range into `placed >= from AND placed < to + 1 day` in the shop's zone.
          const range = resolveDateRange(value, { timeZone });
          return !range || isInDateRange(dateIn(o.placed, timeZone), range);
        }
        return String(o[id as keyof Order]) === value;
      }),
  );
  if (state.sort) {
    const { id, desc } = state.sort;
    rows = [...rows].sort((a, b) => {
      const x = a[id as keyof Order];
      const y = b[id as keyof Order];
      return (x < y ? -1 : x > y ? 1 : 0) * (desc ? -1 : 1);
    });
  }
  const start = (state.page - 1) * state.pageSize;
  return { rows: rows.slice(start, start + state.pageSize), rowCount: rows.length };
}
