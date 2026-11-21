import type { PivotGridColumn } from './pivot-grid-column';

/** Occurs after a column was resized: by the user's drag or keys (`byUser`), or by `resizeColumn`. */
export interface PivotGridColumnResizedEventArgs<T = any> {
  readonly column: PivotGridColumn<T>;
  /** Its new width, in pixels. */
  readonly width: number;
  readonly byUser: boolean;
}
