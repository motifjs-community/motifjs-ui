import type { PivotGridCellRange } from './pivot-grid-cell-range';

/** Occurs when the cell ranges change: by the user, or from code and as a new layout leaves a range without its corner. */
export interface PivotGridCellSelectionChangedEventArgs {
  readonly ranges: readonly PivotGridCellRange[];
  readonly byUser: boolean;
}
