import type { PivotGridCellContext } from './pivot-grid-cell-context';

/** Occurs when a data cell is clicked. */
export interface PivotGridCellClickEventArgs<T = any> extends PivotGridCellContext<T> {
  readonly event: MouseEvent;
}
