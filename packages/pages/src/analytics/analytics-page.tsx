"use client";

import { Alert, AlertActions, AlertDescription, AlertTitle, toast } from "@tibeb-ui/feedback";
import { useControllableState, useNow } from "@tibeb-ui/hooks";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Skeleton,
  Spinner,
} from "@tibeb-ui/ui";
import { formatRelativeTime } from "@tibeb-ui/utils";
import { ChevronDown, Download, RefreshCw, RotateCcw } from "lucide-react";
import { useState, type ReactNode } from "react";
import { AppPage, AppPageHeader, type PageCrumb } from "../app/app-page.js";
import {
  AnalyticsSummary,
  MetricGrid,
  type AnalyticsInsight,
  type AnalyticsMetric,
} from "./analytics-sections.js";
import {
  defaultPeriodFilterLabels,
  PeriodFilter,
  type PeriodFilterLabels,
  type PeriodFilterProps,
} from "./period-filter.js";
import {
  comparisonRange,
  createPeriod,
  defaultPeriodPresets,
  formatRange,
  startOfDay,
  type AnalyticsPeriod,
  type ComparisonMode,
  type PeriodPreset,
} from "./period.js";

export interface AnalyticsExportAction {
  id: string;
  /** The menu item: "Download CSV", "Email PDF report". */
  label: string;
  icon?: ReactNode;
  /**
   * Produces the export for the period: build a file, call your API or queue an email. Return
   * a message to show when it is done, or throw an Error to show what went wrong.
   */
  onExport: (period: AnalyticsPeriod) => Promise<string | void> | string | void;
}

export interface AnalyticsLabels extends PeriodFilterLabels {
  /** Text after each change, per comparison. */
  comparedWith: Record<Exclude<ComparisonMode, "none">, string>;
  /** The line under the filters: "Nov 17 – Dec 16, 2026, compared with Oct 18 – Nov 16, 2026". */
  showing: (range: string, comparison: string | null) => string;
  metrics: string;
  summary: string;
  noData: string;
  export: string;
  exporting: string;
  exported: (label: string) => string;
  exportFailed: string;
  refresh: string;
  refreshing: string;
  updated: (relative: string) => string;
  updatedJustNow: string;
  updating: string;
  loading: string;
  error: string;
  retry: string;
}

export const defaultAnalyticsLabels: AnalyticsLabels = {
  ...defaultPeriodFilterLabels,
  comparedWith: { previous: "vs previous period", year: "vs same period last year" },
  showing: (range, comparison) => (comparison ? `${range}, compared with ${comparison}` : range),
  metrics: "Key figures",
  summary: "Highlights",
  noData: "No data",
  export: "Export",
  exporting: "Exporting…",
  exported: (label) => `${label}: done`,
  exportFailed: "The export didn't work. Try again in a moment.",
  refresh: "Refresh",
  refreshing: "Refreshing…",
  updated: (relative) => `Updated ${relative}`,
  updatedJustNow: "Updated just now",
  updating: "Updating…",
  loading: "Loading figures…",
  error: "The figures couldn't be loaded.",
  retry: "Try again",
};

export interface AnalyticsPageProps {
  title: ReactNode;
  description?: ReactNode;
  breadcrumbs?: readonly PageCrumb[];
  /** More buttons in the header, beside export. */
  actions?: ReactNode;

  /** The period shown. Leave it out (and use `defaultPeriod`) to let the page keep it. */
  period?: AnalyticsPeriod;
  defaultPeriod?: AnalyticsPeriod;
  /** Called with each new period: load its figures, then pass them back. */
  onPeriodChange?: (period: AnalyticsPeriod) => void;
  presets?: readonly PeriodPreset[];
  /** The last day of the presets and the latest day to pick. Defaults to today. */
  today?: Date;
  /** The earliest day with data. */
  minDate?: Date;
  /** What the period can be compared with. An empty list hides the choice. */
  comparisons?: readonly ComparisonMode[];
  /** Calendar options for the custom range, such as a `react-day-picker` locale. */
  datePickerProps?: PeriodFilterProps["datePickerProps"];
  /** Hide the period filter, for a page with a fixed period. */
  hidePeriodFilter?: boolean;

  /** Headline figures, compared with the comparison period. */
  metrics?: readonly AnalyticsMetric[];
  /** What stands out in the period, under the figures. */
  insights?: readonly AnalyticsInsight[];
  /** Ways to export the period's report, shown as an "Export" menu. */
  exportActions?: readonly AnalyticsExportAction[];
  /** When the figures were last loaded, shown as "Updated 5 minutes ago". */
  updatedAt?: Date;
  /** Reloads the figures. Shows a "Refresh" button. */
  onRefresh?: () => Promise<void> | void;

  /** The first load: figures and sections show placeholders. */
  loading?: boolean;
  /** A later load, such as after a period change: the current figures stay, marked busy. */
  updating?: boolean;
  /** The figures couldn't be loaded. Replaces the figures and sections. */
  error?: ReactNode;
  onRetry?: () => void;

  /** Charts, report tables and lists. Use container queries on `@container/page` for columns. */
  children?: ReactNode;
  locale?: string;
  labels?: Partial<AnalyticsLabels>;
  className?: string;
}

function errorMessage(error: unknown): string | undefined {
  return error instanceof Error && error.message ? error.message : undefined;
}

/**
 * An analytics page: a period filter with comparison, headline figures with their change, what
 * stands out, then your charts and reports. The page never loads data itself; it reports each
 * period through `onPeriodChange` and shows what you pass back, so any data source fits.
 *
 * @example
 * <AnalyticsPage
 *   title="Sales"
 *   period={period}
 *   onPeriodChange={(next) => { setPeriod(next); refetch(next); }}
 *   metrics={[{ id: "revenue", label: "Revenue", value: data.revenue, previous: data.before }]}
 *   updating={isFetching}
 * >
 *   <AreaChart … />
 * </AnalyticsPage>
 */
export function AnalyticsPage({
  title,
  description,
  breadcrumbs,
  actions,
  period: periodProp,
  defaultPeriod,
  onPeriodChange,
  presets = defaultPeriodPresets,
  today: todayProp,
  minDate,
  comparisons = ["previous", "year", "none"],
  datePickerProps,
  hidePeriodFilter = false,
  metrics,
  insights,
  exportActions = [],
  updatedAt,
  onRefresh,
  loading = false,
  updating = false,
  error,
  onRetry,
  children,
  locale,
  labels: labelsProp,
  className,
}: AnalyticsPageProps) {
  const labels = { ...defaultAnalyticsLabels, ...labelsProp };
  const [fallbackToday] = useState(() => startOfDay(new Date()));
  const today = todayProp ? startOfDay(todayProp) : fallbackToday;
  const [period, setPeriod] = useControllableState<AnalyticsPeriod>({
    value: periodProp,
    defaultValue:
      defaultPeriod ??
      createPeriod(
        presets[1]?.value ?? presets[0]?.value ?? "",
        today,
        comparisons[0] ?? "none",
        presets,
      ),
    onChange: onPeriodChange,
  });
  const [exporting, setExporting] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const now = useNow(30_000);

  const compareRange = comparisonRange(period);
  const comparisonLabel =
    period.comparison === "none" ? undefined : labels.comparedWith[period.comparison];
  const busy = updating || refreshing;

  function updatedText(at: Date) {
    // The clock ticks every 30 seconds, so anything newer reads "just now", never the future.
    const age = now - at.getTime();
    if (age < 60_000) return labels.updatedJustNow;
    return labels.updated(formatRelativeTime(at, { now, locale }));
  }

  async function runExport(action: AnalyticsExportAction) {
    setExporting(action.id);
    try {
      const message = await action.onExport(period);
      toast.success(message || labels.exported(action.label));
    } catch (failure) {
      toast.error(errorMessage(failure) ?? labels.exportFailed);
    } finally {
      setExporting(null);
    }
  }

  async function refresh() {
    if (!onRefresh) return;
    setRefreshing(true);
    try {
      await onRefresh();
    } catch (failure) {
      toast.error(errorMessage(failure) ?? labels.error);
    } finally {
      setRefreshing(false);
    }
  }

  const exportButton =
    exportActions.length === 0 ? null : exportActions.length === 1 ? (
      <Button
        variant="outline"
        startIcon={exportActions[0]!.icon ?? <Download />}
        loading={exporting !== null}
        loadingText={labels.exporting}
        onClick={() => void runExport(exportActions[0]!)}
      >
        {exportActions[0]!.label}
      </Button>
    ) : (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            startIcon={<Download />}
            endIcon={<ChevronDown />}
            loading={exporting !== null}
            loadingText={labels.exporting}
          >
            {labels.export}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {exportActions.map((action) => (
            <DropdownMenuItem key={action.id} onSelect={() => void runExport(action)}>
              {action.icon}
              {action.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );

  const headerActions =
    actions || exportButton ? (
      <>
        {actions}
        {exportButton}
      </>
    ) : undefined;

  return (
    <AppPage className={className}>
      <AppPageHeader
        title={title}
        {...(description ? { description } : {})}
        {...(breadcrumbs ? { breadcrumbs } : {})}
        {...(headerActions ? { actions: headerActions } : {})}
      />

      <div className="grid grid-cols-1 gap-3">
        {hidePeriodFilter ? null : (
          <PeriodFilter
            value={period}
            onValueChange={setPeriod}
            presets={presets}
            today={today}
            comparisons={comparisons}
            labels={labels}
            {...(minDate ? { minDate } : {})}
            {...(datePickerProps ? { datePickerProps } : {})}
          />
        )}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p
            role="status"
            data-slot="analytics-period"
            className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground"
          >
            <span>
              {labels.showing(
                formatRange(period.range, locale),
                compareRange ? formatRange(compareRange, locale) : null,
              )}
            </span>
            {updating ? (
              <span className="inline-flex items-center gap-1.5">
                <Spinner decorative size="sm" />
                {labels.updating}
              </span>
            ) : null}
          </p>
          {updatedAt || onRefresh ? (
            <div className="ms-auto flex items-center gap-2 text-sm text-muted-foreground">
              {updatedAt && !busy ? <span>{updatedText(updatedAt)}</span> : null}
              {onRefresh ? (
                <Button
                  variant="ghost"
                  size="sm"
                  startIcon={<RefreshCw />}
                  loading={refreshing}
                  loadingText={labels.refreshing}
                  onClick={() => void refresh()}
                >
                  {labels.refresh}
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {error ? (
        // It can replace the figures after a period change, so it is announced.
        <Alert tone="destructive" role="alert">
          <AlertTitle>
            {typeof error === "string" || typeof error === "number" ? error : labels.error}
          </AlertTitle>
          {error !== true && typeof error !== "string" && typeof error !== "number" ? (
            <AlertDescription>{error}</AlertDescription>
          ) : null}
          {onRetry ? (
            <AlertActions>
              <Button variant="outline" size="sm" startIcon={<RotateCcw />} onClick={onRetry}>
                {labels.retry}
              </Button>
            </AlertActions>
          ) : null}
        </Alert>
      ) : (
        <div
          data-slot="analytics-content"
          aria-busy={loading || busy || undefined}
          className="grid grid-cols-1 gap-6"
        >
          {loading ? (
            <p role="status" className="sr-only">
              {labels.loading}
            </p>
          ) : null}
          {metrics && metrics.length > 0 ? (
            <MetricGrid
              aria-label={labels.metrics}
              metrics={metrics}
              loading={loading}
              noDataLabel={labels.noData}
              {...(comparisonLabel ? { comparisonLabel } : {})}
              {...(locale ? { locale } : {})}
            />
          ) : null}
          {insights && insights.length > 0 && !loading ? (
            <AnalyticsSummary title={labels.summary} insights={insights} />
          ) : null}
          {loading ? (
            <div className="grid grid-cols-1 gap-4 @3xl/page:grid-cols-2">
              <Skeleton className="h-80 rounded-xl @3xl/page:col-span-2" />
              <Skeleton className="h-64 rounded-xl" />
              <Skeleton className="h-64 rounded-xl" />
            </div>
          ) : (
            children
          )}
        </div>
      )}
    </AppPage>
  );
}
