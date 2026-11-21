import type { PivotGridField } from './pivot-grid-field';

/** A cell of the pivot where a row and a column cross: what `cellTemplate`, `cellClass` and `onCellClick` receive. */
export interface PivotGridCellContext<T = any> {
  /** The keys from the top row level down to the cell's row member; empty for the grand total. */
  readonly rowPath: readonly unknown[];
  readonly columnPath: readonly unknown[];
  /** Whether the row is a member, the total of an open member, or the grand total. */
  readonly rowKind: 'member' | 'total' | 'grand';
  readonly columnKind: 'member' | 'total' | 'grand';
  /** The data field the cell shows; `undefined` without data fields. */
  readonly dataField: PivotGridField<T> | undefined;
  /**
   * The value the cell shows: the summary, or what its data field's display calculation makes of it (a share as a
   * fraction, `0.25` for 25%); `undefined` when no row falls in both, or the calculation gives nothing.
   */
  readonly value: unknown;
  /** The value as the cell shows it. */
  readonly text: string;
}
