import type { data } from '@motifx-community/data';

/** The rows a data cell sums up, as `drillDown` gives them. */
export interface PivotGridDrillDown<T = any> {
  /**
   * The rows as a filter of their fields: the cell's members on every level, through their intervals, and what the
   * fields' filters keep. A condition on a field read with `value` is no filter: `dataSource` keeps it in memory.
   */
  readonly filter: data.FilterExpression | null;
  /**
   * A data source of the rows, for a `DataGrid` or anything that reads one: over the pivot's own source and query where
   * its backend applies the filter, so a server reads them a part at a time; otherwise over the rows read and kept here.
   */
  readonly dataSource: data.DataSource<T, any>;
}
