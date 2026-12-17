---
"@tibeb/pages": minor
"@tibeb/ui": minor
"@tibeb/data-display": minor
"@tibeb/tables": minor
---

Analytics pages, a segmented control and change indicators.

- `@tibeb/pages`:
  - `AnalyticsPage`: a report for any period. Preset buttons (7D, 30D, 90D, 12M) and a
    calendar for a custom range, compared with the previous period, the same period last year
    or nothing. Headline figures show their change, worked out from `value` and `previous`
    (as a percentage, or in points for rates). Highlights, export actions that receive the
    period, "Updated 5 minutes ago" with Refresh, and loading, updating and error states. The
    page reports each period through `onPeriodChange` and never fetches, so any data source
    fits.
  - Building blocks that also work on their own: `PeriodFilter`, `MetricGrid`,
    `BreakdownList` (a ranked list with bars, shares and changes), `AnalyticsSummary` and
    `AnalyticsSection` (a titled panel for report tables).
  - Period helpers: `createPeriod`, `comparisonRange`, `lastDays`, `lastMonths`, `eachDay`,
    `daysInRange`, `isoDate`, `formatRange` and `defaultPeriodPresets`.
- `@tibeb/ui`: `SegmentedControl`, a row of options side by side built from native radio
  buttons, with sizes, full width, disabled options and `Field` support.
- `@tibeb/data-display`: `DeltaIndicator` shows a change with an arrow and a sign, colored by
  whether it is good; `relativeChange` works out the fraction from two figures. `StatCard`
  uses it, and its `delta` takes a `format`, such as points.
- `@tibeb/tables`: `DataTable` takes `pagination={false}` to show every row of a short report
  table without paging controls.
