import type { Worksheet } from 'exceljs';
import type { CellRange } from './cell-range';

/** What `exportPivotGrid` wrote: the cells of the first worksheet, and every worksheet, the first and those that continue it. */
export interface ExcelPivotExportResult extends CellRange {
  readonly worksheets: readonly Worksheet[];
}
