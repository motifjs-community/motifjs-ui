import type { PivotGridField } from './pivot-grid-field';

/**
 * A cell as a data field's `calculateSummaryValue` reads it: where it stands, and the cells around it. A value is what
 * a data field shows before its display calculation: its summary, or with `runningTotal` the running total.
 */
export interface PivotGridSummaryCell<T = any> {
  /** The keys from the top row level down to the cell's row member; empty for the grand total. */
  readonly rowPath: readonly unknown[];
  readonly columnPath: readonly unknown[];
  readonly rowKind: 'member' | 'total' | 'grand';
  readonly columnKind: 'member' | 'total' | 'grand';
  /** The data field the cell shows. */
  readonly dataField: PivotGridField<T>;
  /**
   * The value of the cell's data field, or of another one (its `name`, `title`, `field` or place among the data fields);
   * `undefined` where no row falls.
   */
  value(dataField?: string | number): unknown;
  /** The cell of the member's parent on an axis: a top member's is the grand total's; `null` for the grand total. */
  parent(axis: 'row' | 'column'): PivotGridSummaryCell<T> | null;
  /** The cell of the member before it among its siblings on an axis; `null` for the first, or for the grand total. */
  previous(axis: 'row' | 'column'): PivotGridSummaryCell<T> | null;
  /** The cell of the member after it among its siblings on an axis; `null` for the last, or for the grand total. */
  next(axis: 'row' | 'column'): PivotGridSummaryCell<T> | null;
  /** The cell at the grand total of an axis, on the same line of the other: `total('column')` is the row's total. */
  total(axis: 'row' | 'column'): PivotGridSummaryCell<T>;
  /** The cell where both grand totals cross. */
  grandTotal(): PivotGridSummaryCell<T>;
}
