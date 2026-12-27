import type { Worksheet } from 'exceljs';
import type { CellRange } from './cell-range';
import type { ExcelExportOptions } from './excel-export-options';
import { writeSheet } from './write-sheet';

/**
 * Writes a DataGrid to an ExcelJS worksheet: the header row, the group rows ("Column: value", with
 * their summaries) with outline levels, the data rows in the grid's order with its filter, search and
 * grouping (every matching row, loaded in parts from a server), the group footers and the totals.
 * Numbers stay numbers with a number format created from the column's `Intl` format, dates stay dates,
 * yes/no cells are `TRUE` / `FALSE`, and lookup and list cells hold their text. A `TreeList`'s rows come in tree order,
 * each with its level as its outline level and the indent of its tree column's text. Provide your own ExcelJS:
 * create the workbook and the worksheet, then save the workbook when the promise resolves with the cells written.
 *
 * @example
 * onExporting={(e) => {
 *   if (e.format !== 'xlsx') return;
 *   const workbook = new ExcelJS.Workbook();
 *   exportDataGrid({ component: e.component, worksheet: workbook.addWorksheet('Orders'), selectedRowsOnly: e.selectedRowsOnly })
 *     .then(() => workbook.xlsx.writeBuffer())
 *     .then((buffer) => saveFile(new Blob([buffer]), 'Orders.xlsx'));
 * }}
 */
export function exportDataGrid<T = any>(options: ExcelExportOptions<T>): Promise<CellRange> {
  if (!options || typeof options !== 'object') return Promise.reject(new TypeError('exportDataGrid needs an options object.'));
  const { component, worksheet } = options;
  if (!component || typeof component.exportSheet !== 'function') return Promise.reject(new TypeError('exportDataGrid: `component` must be a DataGrid.'));
  if (!worksheet || typeof worksheet !== 'object') return Promise.reject(new TypeError('exportDataGrid: `worksheet` must be an ExcelJS worksheet.'));
  const start = topLeft(worksheet, options.topLeftCell);
  return component.exportSheet(
    {
      format: 'xlsx',
      selectedRowsOnly: options.selectedRowsOnly,
      headers: options.headers,
      groups: options.groups,
      summaries: options.summaries,
      collapsedRows: options.collapsedRows,
      pageSize: options.pageSize,
      onProgress: options.onProgress,
      signal: options.signal,
      loadPanel: options.loadPanel ?? true,
    },
    (sheet) => writeSheet(sheet, worksheet, start, options, options.customizeCell && ((cell, excelCell) => options.customizeCell!({ gridCell: cell.gridCell, excelCell }))),
  );
}

function topLeft(worksheet: Worksheet, given: ExcelExportOptions['topLeftCell']): { row: number; column: number } {
  if (typeof given === 'string') {
    const cell = worksheet.getCell(given);
    return { row: Number(cell.row), column: Number(cell.col) };
  }
  return { row: given?.row ?? 1, column: given?.column ?? 1 };
}
