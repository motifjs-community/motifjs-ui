import type { TableSheet } from '../../parts/table/table-sheet';
import type { TableSheetCell } from '../../parts/table/table-sheet-cell';
import type { PivotGridExportCell } from './pivot-grid-export-cell';

/** A cell of a pivot's sheet: its value and text, and the cell of the pivot it stands for. */
export interface PivotGridSheetCell<T = any> extends TableSheetCell {
  readonly pivotCell: PivotGridExportCell<T>;
}

/**
 * The pivot laid out as rows of cells for a file writer (`exportSheet`): the rows of column headers first, the corner
 * over the columns of row headers, then a row per line of the table: every open member's, read whole where the pivot is
 * read in parts. A header over several lines is merged over them; a number keeps the format its cell shows it with, and
 * the cells of totals are bold.
 */
export interface PivotGridSheet<T = any> extends TableSheet<PivotGridSheetCell<T>> {
  /** The columns of row headers at the start. */
  readonly headerColumns: number;
  /** How the row headers are laid out: in the tree layout a row's outline level is its member's level. */
  readonly rowHeaderLayout: 'tree' | 'tabular';
}
