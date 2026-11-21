import type { Worksheet } from 'exceljs';
import type { PivotGrid } from '../components/pivotgrid/PivotGrid';
import type { PivotGridLoadPanel } from '../components/pivotgrid/pivot-grid-load-panel';
import type { ExcelPivotCustomizeCellArgs } from './excel-pivot-customize-cell-args';

/** The options of `exportPivotGrid`. Every field except `component` and `worksheet` has a default. */
export interface ExcelPivotExportOptions<T = any> {
  /** The pivot to export. */
  component: PivotGrid<T>;
  /** The ExcelJS worksheet to write to (`workbook.addWorksheet('Sales')`); the sheets that continue it are added after it. */
  worksheet: Worksheet;
  /**
   * Where the first cell goes: `{ row, column }` from 1, or a reference such as `'B2'`. The sheets that continue the
   * table start at the same cell. The default is `{ row: 1, column: 1 }`.
   */
  topLeftCell?: { row: number; column: number } | string;
  /** Called for every written cell, after its value and style are set. */
  customizeCell?: (e: ExcelPivotCustomizeCellArgs<T>) => void;
  /** Keeps columns as wide as they are in the pivot. The default is `true`. */
  keepColumnWidths?: boolean;
  /** Writes the rows of column headers and the corner. The default is `true`. */
  headers?: boolean;
  /** Keeps the rows of column headers and the columns of row headers in view while the sheet scrolls. The default is `true`. */
  frozenHeader?: boolean;
  /** Merges a header over the lines and levels it covers. The default is `true`. */
  mergeHeaders?: boolean;
  /** In the tree layout, lets the rows of an open member be folded in Excel under its own (at most 7 levels). The default is `true`. */
  outline?: boolean;
  /** Gives number and date cells an Excel number format made from the format their cells show them with. The default is `true`. */
  numberFormats?: boolean;
  /** Prefixes text that a spreadsheet would run as a formula (`=`, `+`, `-`, `@`…) with `'`. The default is `false`. */
  encodeExecutableContent?: boolean;
  /**
   * Shows the panel over the table while a pivot read in parts is read, with its progress and a button that stops the
   * export. It is on by default.
   */
  loadPanel?: boolean | PivotGridLoadPanel;
  /** Called after each part of a pivot read in parts arrives, with the rows read and the rows there are. */
  onProgress?: (loaded: number, total: number) => void;
  /** Stops the export, and its promise rejects with an `AbortError`. */
  signal?: AbortSignal;
}
