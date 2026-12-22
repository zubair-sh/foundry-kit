import { SlidersHorizontal, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  Button,
  DateInput,
  DialogContent,
  DialogBody,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
  FieldLayout,
  SelectContent,
  SelectItem,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  type Option,
} from "../client";
import { customDateRange, datePresets, resolveDateRange, type DatePreset } from "../data/table-state";

/** Keeps rows whose value equals the chosen option. */
export type SelectFilter = { type?: "select"; label: string; options: Option[] };

/** Keeps rows whose date falls in a preset range (today, this week…) or a custom from–to range. */
export type DateFilter = {
  type: "date";
  label: string;
  /** Presets to offer, in order. Defaults to all of them. */
  presets?: DatePreset[];
};

export type ColumnFilter = SelectFilter | DateFilter;

export type FilterLabels = {
  filters: string;
  apply: string;
  clearAll: string;
  any: string;
  customRange: string;
  from: string;
  to: string;
  /** Accessible name of a chip's remove button. */
  removeFilter: (label: string) => string;
  datePresets: Record<DatePreset, string>;
  /** Chip text for a custom range; dates are "YYYY-MM-DD", either may be missing. */
  dateRange: (from: string | undefined, to: string | undefined) => string;
};

export const englishFilterLabels: FilterLabels = {
  filters: "Filters",
  apply: "Apply",
  clearAll: "Clear all",
  any: "Any",
  customRange: "Custom range",
  from: "From",
  to: "To",
  removeFilter: (label) => `Remove filter: ${label}`,
  datePresets: {
    today: "Today",
    yesterday: "Yesterday",
    last7Days: "Last 7 days",
    thisWeek: "This week",
    lastWeek: "Last week",
    last30Days: "Last 30 days",
    thisMonth: "This month",
    lastMonth: "Last month",
    thisYear: "This year",
  },
  dateRange: (from, to) => `${from ?? "…"} – ${to ?? "…"}`,
};

/** Values Radix Select uses for "no filter" and "custom range" (it does not allow an empty string). */
const ANY = "__any";
const CUSTOM = "__custom";

type FilterableColumn = { id: string; filter: ColumnFilter };

/** Text describing a filter's current value, for the chips. */
function describe(filter: ColumnFilter, value: string, labels: FilterLabels): ReactNode {
  if (filter.type === "date") {
    if (value in labels.datePresets) return labels.datePresets[value as DatePreset];
    const range = resolveDateRange(value);
    return labels.dateRange(range?.from, range?.to);
  }
  return filter.options.find((option) => option.value === value)?.label ?? value;
}

/** "Filters" button with the number of active filters; opens a dialog to choose them, applied together. */
export function FilterDialog({
  columns,
  filters,
  onApply,
  labels,
}: {
  columns: FilterableColumn[];
  filters: Record<string, string>;
  onApply: (filters: Record<string, string>) => void;
  labels: FilterLabels;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(filters);
  const active = columns.filter((column) => filters[column.id]).length;

  const set = (id: string, value: string | undefined) =>
    setDraft((current) => {
      const next = { ...current };
      if (value) next[id] = value;
      else delete next[id];
      return next;
    });

  return (
    <DialogRoot
      open={open}
      onOpenChange={(next) => {
        // Start from the applied filters each time the dialog opens.
        if (next) setDraft(filters);
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" startIcon={<SlidersHorizontal />}>
          {labels.filters}
          {active > 0 && (
            <span className="ms-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-xs text-primary-foreground tabular-nums">
              {active}
            </span>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent size="md">
        <DialogHeader>
          <DialogTitle>{labels.filters}</DialogTitle>
        </DialogHeader>
        <DialogBody className="grid gap-4">
          {columns.map(({ id, filter }) =>
            filter.type === "date" ? (
              <DateFilterField
                key={id}
                filter={filter}
                value={draft[id]}
                onChange={(v) => set(id, v)}
                labels={labels}
              />
            ) : (
              <FieldLayout key={id} label={filter.label}>
                <SelectRoot value={draft[id] ?? ANY} onValueChange={(v) => set(id, v === ANY ? undefined : v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ANY}>{labels.any}</SelectItem>
                    {filter.options.map((option) => (
                      <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </SelectRoot>
              </FieldLayout>
            ),
          )}
        </DialogBody>
        <DialogFooter>
          <Button
            variant="ghost"
            onClick={() => {
              onApply({});
              setOpen(false);
            }}
          >
            {labels.clearAll}
          </Button>
          <Button
            onClick={() => {
              onApply(draft);
              setOpen(false);
            }}
          >
            {labels.apply}
          </Button>
        </DialogFooter>
      </DialogContent>
    </DialogRoot>
  );
}

function DateFilterField({
  filter,
  value,
  onChange,
  labels,
}: {
  filter: DateFilter;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  labels: FilterLabels;
}) {
  const custom = value?.includes("..");
  const [from, to] = custom ? value!.split("..") : [];

  return (
    <div className="grid gap-3">
      <FieldLayout label={filter.label}>
        <SelectRoot
          value={custom ? CUSTOM : (value ?? ANY)}
          onValueChange={(v) => onChange(v === ANY ? undefined : v === CUSTOM ? customDateRange() : v)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>{labels.any}</SelectItem>
            {(filter.presets ?? datePresets).map((preset) => (
              <SelectItem key={preset} value={preset}>
                {labels.datePresets[preset]}
              </SelectItem>
            ))}
            <SelectItem value={CUSTOM}>{labels.customRange}</SelectItem>
          </SelectContent>
        </SelectRoot>
      </FieldLayout>
      {custom && (
        <div className="grid grid-cols-2 gap-3">
          <DateInput
            label={labels.from}
            value={from}
            max={to || undefined}
            onChange={(event) => onChange(customDateRange(event.target.value, to))}
          />
          <DateInput
            label={labels.to}
            value={to}
            min={from || undefined}
            onChange={(event) => onChange(customDateRange(from, event.target.value))}
          />
        </div>
      )}
    </div>
  );
}

/** One removable chip per active filter, under the toolbar. */
export function FilterChips({
  columns,
  filters,
  onChange,
  labels,
}: {
  columns: FilterableColumn[];
  filters: Record<string, string>;
  onChange: (filters: Record<string, string>) => void;
  labels: FilterLabels;
}) {
  const active = columns.filter((column) => filters[column.id]);
  if (active.length === 0) return null;

  return (
    <div data-slot="data-table-filter-chips" className="flex flex-wrap items-center gap-2">
      {active.map(({ id, filter }) => (
        <span key={id} className="inline-flex h-7 items-center gap-1 rounded-full border bg-muted/50 ps-3 pe-1 text-xs">
          <span className="text-muted-foreground">{filter.label}:</span>
          <span className="font-medium">{describe(filter, filters[id]!, labels)}</span>
          <button
            type="button"
            aria-label={labels.removeFilter(filter.label)}
            onClick={() => {
              const next = { ...filters };
              delete next[id];
              onChange(next);
            }}
            className="grid size-5 place-items-center rounded-full text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
      <Button variant="link" size="sm" className="h-7 px-1 text-xs" onClick={() => onChange({})}>
        {labels.clearAll}
      </Button>
    </div>
  );
}
