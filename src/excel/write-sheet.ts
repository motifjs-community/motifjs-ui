import type { Alignment, Cell, Worksheet } from 'exceljs';
import { guardFormula } from '../parts/table/formula-guard';
import type { TableSheet } from '../parts/table/table-sheet';
import type { TableSheetCell } from '../parts/table/table-sheet-cell';
import type { TableSheetColumn } from '../parts/table/table-sheet-column';
import type { TableSheetRow } from '../parts/table/table-sheet-row';
import type { CellRange } from './cell-range';
import { excelDateFormat } from './date-format';
import type { ExcelExportOptions } from './excel-export-options';
import { excelNumberFormat } from './number-format';

/** What the writer reads of an export's options. */
export type ExcelSheetOptions = Pick<ExcelExportOptions, 'keepColumnWidths' | 'numberFormats' | 'outline' | 'encodeExecutableContent' | 'frozenHeader' | 'autoFilterEnabled' | 'mergeHeaders' | 'booleanText'>;

/** Pixels of one character of Excel's default font (Calibri 11), which column widths count in. */
const DIGIT_WIDTH = 7;
/** Excel's widest column, in characters. */
const MAX_WIDTH = 255;
/** Excel's deepest outline. */
const MAX_LEVEL = 7;
/** Excel's largest indent of a cell's text. */
const MAX_INDENT = 250;

type RowType = TableSheetRow['rowType'];

/** How a column's cells are written: its number and date formats. */
interface ColumnWriter {
  number: Intl.NumberFormat | null;
  date: string | null;
  /** Number formats by the fraction digits a value shows. */
  numbers: Map<string, string | undefined>;
}

/**
 * Writes a sheet to an ExcelJS worksheet from `start`: the rows with their outline levels, numbers and dates with
 * formats made from their column's `Intl` options, the header frozen and merged as the sheet says. `customize` is
 * called for every written cell. The export functions of the components write their sheets with it.
 */
export function writeSheet<C extends TableSheetCell>(sheet: TableSheet<C>, worksheet: Worksheet, start: { row: number; column: number }, options: ExcelSheetOptions, customize?: (cell: C, excelCell: Cell) => void): CellRange {
  const cols = sheet.columns;
  const range: CellRange = { from: { ...start }, to: { row: start.row, column: start.column + Math.max(0, cols.length - 1) } };
  worksheet.properties.outlineProperties = { summaryBelow: false, summaryRight: false };
  if (options.keepColumnWidths !== false) {
    cols.forEach((col, j) => {
      if (col.width > 0) worksheet.getColumn(start.column + j).width = Math.min(MAX_WIDTH, Math.floor((col.width / DIGIT_WIDTH) * 100) / 100);
    });
  }
  const formats = options.numberFormats !== false;
  const writers = cols.map(
    (col): ColumnWriter => ({
      number: formats && col.numberFormat ? new Intl.NumberFormat(sheet.locale, col.numberFormat) : null,
      date: formats && col.dateFormat ? excelDateFormat(new Intl.DateTimeFormat(sheet.locale, col.dateFormat)) : null,
      numbers: new Map(),
    }),
  );
  // A cell with formats of its own has a writer per set of them.
  const own = new Map<string, ColumnWriter>();
  const writerOf = (cell: C, j: number): ColumnWriter => {
    if (!formats || (!cell.numberFormat && !cell.dateFormat)) return writers[j];
    const key = JSON.stringify([cell.numberFormat ?? null, cell.dateFormat ?? null]);
    let writer = own.get(key);
    if (!writer) {
      writer = { number: cell.numberFormat ? new Intl.NumberFormat(sheet.locale, cell.numberFormat) : null, date: cell.dateFormat ? excelDateFormat(new Intl.DateTimeFormat(sheet.locale, cell.dateFormat)) : null, numbers: new Map() };
      own.set(key, writer);
    }
    return writer;
  };
  sheet.rows.forEach((row, i) => {
    const excelRow = worksheet.getRow(start.row + i);
    if (row.rowType !== 'header' && options.outline !== false) excelRow.outlineLevel = Math.min(MAX_LEVEL, row.level);
    row.cells.forEach((cell, j) => {
      const excelCell = excelRow.getCell(start.column + j);
      writeCell(excelCell, cell, row.rowType, j, cols[j], writerOf(cell, j), sheet.rtl, options);
      customize?.(cell, excelCell);
      if (options.encodeExecutableContent && typeof excelCell.value === 'string') excelCell.value = guardFormula(excelCell.value);
    });
    range.to.row = start.row + i;
  });
  const view = { ...(worksheet.views[0] ?? {}) };
  if (sheet.rtl) view.rightToLeft = true;
  // The columns of row headers stay in view beside the header rows.
  const headerColumns = sheet.headerColumns ?? 0;
  if (headerColumns > 0 && options.frozenHeader !== false && !('state' in view)) {
    Object.assign(view, { state: 'frozen', xSplit: start.column + headerColumns - 1, ...(sheet.headerRows > 0 ? { ySplit: start.row + sheet.headerRows - 1 } : {}) });
  }
  if (sheet.headerRows > 0) {
    if (options.frozenHeader !== false && !('state' in view)) Object.assign(view, { state: 'frozen', ySplit: start.row + sheet.headerRows - 1 });
    if (options.autoFilterEnabled && !worksheet.autoFilter && sheet.rows.length > 0) worksheet.autoFilter = { from: { row: start.row + sheet.headerRows - 1, column: start.column }, to: { ...range.to } };
  }
  if (Object.keys(view).length) worksheet.views = [view];
  // A band's title over its columns, a column's title down the band rows above it.
  if (options.mergeHeaders !== false) {
    for (const m of sheet.merges ?? []) worksheet.mergeCells(start.row + m.row, start.column + m.column, start.row + m.row + m.rows - 1, start.column + m.column + m.columns - 1);
  }
  return range;
}

function writeCell(excelCell: Cell, cell: TableSheetCell, rowType: RowType, index: number, col: TableSheetColumn, writer: ColumnWriter, rtl: boolean, options: ExcelSheetOptions) {
  const value = cell.value;
  if (value instanceof Date) excelCell.value = excelDate(value);
  else if (typeof value === 'boolean' && options.booleanText) excelCell.value = cell.text;
  else excelCell.value = value;
  if (value === null) return;
  const header = rowType === 'header';
  const groupText = rowType === 'group' && index === 0;
  // Header, group, summary and total cells are bold; the header centered, a group's text at the start.
  if (rowType !== 'data' || cell.strong) excelCell.font = { ...excelCell.font, bold: true };
  const align = header ? 'center' : groupText ? 'start' : col.align;
  const alignment: Partial<Alignment> = { ...excelCell.alignment, horizontal: align === 'center' ? 'center' : (align === 'end') !== rtl ? 'right' : 'left', vertical: 'top' };
  // A text of more lines, and the data cells of a column that wraps on screen: Excel sizes the row to them.
  if (typeof value === 'string' && (value.includes('\n') || (rowType === 'data' && col.wrap))) alignment.wrapText = true;
  // A tree row's text sits in by its level (Excel indents from the side the text is aligned to).
  if (cell.indent && cell.indent > 0) alignment.indent = Math.min(MAX_INDENT, cell.indent);
  excelCell.alignment = alignment;
  if (rowType !== 'data') return;
  if (typeof value === 'number' && writer.number) {
    const numFmt = numberFormatOf(writer, value);
    if (numFmt) excelCell.numFmt = numFmt;
  } else if (value instanceof Date && writer.date) {
    excelCell.numFmt = writer.date;
  } else if (typeof value === 'string' && /^[@=+-]/.test(value)) {
    // Text, so Excel does not read it as a formula when the cell is edited.
    excelCell.numFmt = '@';
  }
}

function numberFormatOf(writer: ColumnWriter, value: number): string | undefined {
  // The format depends only on the fraction digits a value shows: calculated once per count.
  const shown = writer.number!.formatToParts(Math.abs(value));
  const key = `${shown.find((p) => p.type === 'fraction')?.value.length ?? 0}`;
  if (!writer.numbers.has(key)) writer.numbers.set(key, excelNumberFormat(writer.number!, value));
  return writer.numbers.get(key);
}

/** ExcelJS writes a date as UTC: the local day and time are moved there, so Excel shows what the grid shows. */
function excelDate(date: Date): Date {
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds()));
}
