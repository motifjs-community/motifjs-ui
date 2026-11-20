import type { TableSheetRow } from '../../parts/table/table-sheet-row';
import type { GridSheetCell } from './grid-sheet-cell';

/** A row of a `GridSheet`, one cell per column. */
export interface GridSheetRow<T = any> extends TableSheetRow<GridSheetCell<T>> {}
