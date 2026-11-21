import type { Cell, Worksheet } from 'exceljs';
import type { PivotGridSheet, PivotGridSheetCell } from '../components/pivotgrid/pivot-grid-sheet';
import { sliceSheet } from '../parts/table/slice-sheet';
import type { CellRange } from './cell-range';
import type { ExcelPivotExportOptions } from './excel-pivot-export-options';
import type { ExcelPivotExportResult } from './excel-pivot-export-result';
import { writeSheet, type ExcelSheetOptions } from './write-sheet';

/** Excel's rows and columns in a worksheet. */
const EXCEL_LIMITS = { rows: 1_048_576, columns: 16_384 };
/** Excel's longest worksheet name. */
const NAME_LENGTH = 31;

/**
 * Writes a PivotGrid to an ExcelJS worksheet: the rows of column headers (merged over the columns they cover) and the
 * corner, then a row per line of the table with its row headers (merged down the lines they cover), every open member's
 * (read whole where the pivot is read in parts). Numbers stay numbers with the format their cells show them with, totals
 * are bold, and the headers stay in view. A table larger than a worksheet (1,048,576 rows, 16,384 columns) goes on in
 * worksheets added after it, each with the rows of column headers and the columns of row headers again. Provide your own
 * ExcelJS: create the workbook and the worksheet, then save the workbook when the promise resolves.
 *
 * @example
 * onExporting={(e) => {
 *   if (e.format !== 'xlsx') return;
 *   const workbook = new ExcelJS.Workbook();
 *   exportPivotGrid({ component: e.component, worksheet: workbook.addWorksheet('Sales') })
 *     .then(() => workbook.xlsx.writeBuffer())
 *     .then((buffer) => saveFile(new Blob([buffer]), 'Sales.xlsx'));
 * }}
 */
export function exportPivotGrid<T = any>(options: ExcelPivotExportOptions<T>): Promise<ExcelPivotExportResult> {
  if (!options || typeof options !== 'object') return Promise.reject(new TypeError('exportPivotGrid needs an options object.'));
  const { component, worksheet } = options;
  if (!component || typeof component.exportSheet !== 'function' || typeof component.chartData !== 'function') return Promise.reject(new TypeError('exportPivotGrid: `component` must be a PivotGrid.'));
  if (!worksheet || typeof worksheet !== 'object') return Promise.reject(new TypeError('exportPivotGrid: `worksheet` must be an ExcelJS worksheet.'));
  const start = topLeft(worksheet, options.topLeftCell);
  return component.exportSheet({ format: 'xlsx', headers: options.headers, onProgress: options.onProgress, signal: options.signal, loadPanel: options.loadPanel ?? true }, (sheet) => {
    const tree = sheet.rowHeaderLayout === 'tree';
    const customize = (cell: PivotGridSheetCell<T>, excelCell: Cell) => {
      // A member's header in the tree layout is indented by its level, as the pivot shows it.
      const p = cell.pivotCell;
      if (tree && p.area === 'row' && p.kind !== 'dataField' && (p.path?.length ?? 0) > 1) excelCell.alignment = { ...excelCell.alignment, indent: p.path!.length - 1 };
      options.customizeCell?.({ pivotCell: p, excelCell });
    };
    return writePivotSheets(sheet, worksheet, start, { ...options, autoFilterEnabled: false, booleanText: false }, customize);
  });
}

/**
 * Writes a pivot's sheet from `start` on a worksheet, and where it does not fit in one (`limits`), on worksheets added
 * after it: the rows by as many as fit, then the columns, each part under the rows of column headers and after the
 * columns of row headers again.
 */
export function writePivotSheets<T>(
  sheet: PivotGridSheet<T>,
  first: Worksheet,
  start: { row: number; column: number },
  options: ExcelSheetOptions,
  customize: (cell: PivotGridSheetCell<T>, excelCell: Cell) => void,
  limits: { rows: number; columns: number } = EXCEL_LIMITS,
): ExcelPivotExportResult {
  const head = sheet.headerRows;
  const side = sheet.headerColumns;
  const rowsEach = limits.rows - (start.row - 1) - head;
  const columnsEach = limits.columns - (start.column - 1) - side;
  if (rowsEach < 1 || columnsEach < 1) throw new RangeError('exportPivotGrid: the headers do not fit in a worksheet from `topLeftCell`.');
  const rowParts = Math.max(1, Math.ceil((sheet.rows.length - head) / rowsEach));
  const columnParts = Math.max(1, Math.ceil((sheet.columns.length - side) / columnsEach));
  const worksheets: Worksheet[] = [];
  let range: CellRange | null = null;
  for (let r = 0; r < rowParts; r++) {
    for (let c = 0; c < columnParts; c++) {
      const worksheet = worksheets.length ? addSheet(first, worksheets.length + 1) : first;
      const part = sliceSheet<PivotGridSheetCell<T>, PivotGridSheet<T>>(sheet, head + r * rowsEach, head + (r + 1) * rowsEach, side + c * columnsEach, side + (c + 1) * columnsEach);
      const written = writeSheet(part, worksheet, start, options, customize);
      range ??= written;
      worksheets.push(worksheet);
    }
  }
  return { ...range!, worksheets };
}

/** A worksheet after the first, named after it with its number: "Sales (2)". */
function addSheet(first: Worksheet, n: number): Worksheet {
  const workbook = first.workbook;
  const named = (k: number) => `${first.name.slice(0, NAME_LENGTH - String(k).length - 3)} (${k})`;
  let k = n;
  while (workbook.getWorksheet(named(k))) k++;
  return workbook.addWorksheet(named(k));
}

function topLeft(worksheet: Worksheet, given: ExcelPivotExportOptions['topLeftCell']): { row: number; column: number } {
  if (typeof given === 'string') {
    const cell = worksheet.getCell(given);
    return { row: Number(cell.row), column: Number(cell.col) };
  }
  return { row: given?.row ?? 1, column: given?.column ?? 1 };
}
