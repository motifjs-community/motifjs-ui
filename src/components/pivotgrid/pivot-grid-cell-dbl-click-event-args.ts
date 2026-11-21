import type { PivotGridCellContext } from './pivot-grid-cell-context';

/** Occurs when a data cell is double-clicked, or Enter is pressed on it: what drilling down into it starts from. */
export interface PivotGridCellDblClickEventArgs<T = any> extends PivotGridCellContext<T> {
  readonly event: MouseEvent | KeyboardEvent;
}
