import type { Cell } from 'exceljs';
import type { PivotGridExportCell } from '../components/pivotgrid/pivot-grid-export-cell';

/** What `exportPivotGrid`'s `customizeCell` receives for each written cell: the pivot's cell and the ExcelJS cell, with its value and style set. */
export interface ExcelPivotCustomizeCellArgs<T = any> {
  readonly pivotCell: PivotGridExportCell<T>;
  /** Change its `value`, `numFmt`, `font`, `fill`, `alignment`, `border`… */
  readonly excelCell: Cell;
}
