import type { TableSheetCell } from '../../parts/table/table-sheet-cell';
import type { GridExportCell } from './grid-export-cell';

/** A cell of a `GridSheet`: its value, the text the grid displays for it, and the grid's cell. */
export interface GridSheetCell<T = any> extends TableSheetCell {
  readonly gridCell: GridExportCell<T>;
}
