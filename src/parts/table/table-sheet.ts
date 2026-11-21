import type { TableSheetCell } from './table-sheet-cell';
import type { TableSheetColumn } from './table-sheet-column';
import type { TableSheetMerge } from './table-sheet-merge';
import type { TableSheetRow } from './table-sheet-row';

/**
 * A table laid out as rows of cells, for a writer to save in a file: the header rows first, then the rows in the
 * component's order. The Excel and PDF writers take one; each component's sheet adds what its own hooks pass on.
 */
export interface TableSheet<C extends TableSheetCell = TableSheetCell, K extends TableSheetColumn = TableSheetColumn> {
  readonly columns: readonly K[];
  readonly rows: readonly TableSheetRow<C>[];
  /** The header rows at the start, or 0 without a header. */
  readonly headerRows: number;
  /** The columns of row headers at the start, which a writer keeps in view as it does the header rows; 0 by default. */
  readonly headerColumns?: number;
  /** Merged cells, which a writer merges. */
  readonly merges: readonly TableSheetMerge[];
  /** The number of outline levels the rows go down to. */
  readonly groupLevels: number;
  /** The locale the component formats with. */
  readonly locale: string;
  /** Indicates that the component lays out right to left. */
  readonly rtl: boolean;
}
