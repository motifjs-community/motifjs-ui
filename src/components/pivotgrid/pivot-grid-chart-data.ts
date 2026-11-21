import type { ChartSeries } from '../chart/chart-series';

/** A row of a pivot's chart: a line of the argument axis, its text in `x` and its value in each series's field. */
export interface PivotGridChartRow {
  readonly x: string;
  readonly [field: string]: unknown;
}

/**
 * What `chartData` gives a `Chart`: its rows, the field of their place along its axis, and its series. `data` and
 * `series` are tracked functions: the chart follows the pivot as it loads, opens a member, scrolls or is arranged anew.
 */
export interface PivotGridChartData {
  readonly data: () => readonly PivotGridChartRow[];
  readonly xField: 'x';
  readonly series: () => readonly ChartSeries<PivotGridChartRow>[];
}
