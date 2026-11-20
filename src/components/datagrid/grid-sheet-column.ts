import type { TableSheetColumn } from '../../parts/table/table-sheet-column';
import type { GridColumn } from './grid-column';

/** A column of a `GridSheet`: a visible, exportable column, in display order. */
export interface GridSheetColumn<T = any> extends TableSheetColumn {
  readonly field: string;
  readonly column: GridColumn<T>;
}
