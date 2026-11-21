import type { ChartSeriesType } from '../chart/chart-series-type';

/** What `chartData` draws of a pivot. */
export interface PivotGridChartOptions {
  /** The axis whose lines stand along the chart's axis, a row of the chart each; the other axis's lines are the series. The default is `'row'`. */
  argumentAxis?: 'row' | 'column';
  /**
   * Draws the members of one level of the argument axis (0 is the top), every one of them, each with its summary, in
   * place of the lines the table shows; where the pivot is read in parts, the level is read whole.
   */
  level?: number;
  /** Draws the totals of open members too. The default is `false`. */
  totals?: boolean;
  /** Draws the grand totals too. The default is `false`. */
  grandTotals?: boolean;
  /** The data fields drawn, by their `name`, `title`, `field` or place; by default every one, a series each. */
  dataFields?: readonly (string | number)[];
  /** How the series draw. The default is `'bar'`. */
  type?: ChartSeriesType;
}
