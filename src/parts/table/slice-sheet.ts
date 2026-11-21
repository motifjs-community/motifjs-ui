import type { TableSheet } from './table-sheet';
import type { TableSheetCell } from './table-sheet-cell';
import type { TableSheetMerge } from './table-sheet-merge';

/**
 * A part of a sheet, for a file that cannot hold all of it on one sheet or page: its header rows and header columns
 * with the rows from `rowFrom` up to `rowTo` and the columns from `columnFrom` up to `columnTo`. A merge cut by the part
 * is merged over what it keeps of it, its text at its new first cell.
 */
export function sliceSheet<C extends TableSheetCell, S extends TableSheet<C>>(sheet: S, rowFrom: number, rowTo: number, columnFrom: number, columnTo: number): S {
  const head = sheet.headerRows;
  const side = sheet.headerColumns ?? 0;
  if (rowFrom <= head && rowTo >= sheet.rows.length && columnFrom <= side && columnTo >= sheet.columns.length) return sheet;
  const rows = [...sheet.rows.slice(0, head), ...sheet.rows.slice(rowFrom, rowTo)].map((row) => ({ ...row, cells: [...row.cells.slice(0, side), ...row.cells.slice(columnFrom, columnTo)] }));
  // A place in the part: header rows and columns stay where they are, the others follow them.
  const along = (at: number, fixed: number, from: number) => (at < fixed ? at : fixed + at - from);
  const merges: TableSheetMerge[] = [];
  for (const m of sheet.merges) {
    const top = m.row < head ? m.row : Math.max(m.row, rowFrom);
    const bottom = m.row < head ? m.row + m.rows : Math.min(m.row + m.rows, rowTo);
    const left = m.column < side ? m.column : Math.max(m.column, columnFrom);
    const right = m.column < side ? m.column + m.columns : Math.min(m.column + m.columns, columnTo);
    if (bottom <= top || right <= left) continue;
    const row = along(top, head, rowFrom);
    const column = along(left, side, columnFrom);
    if (top !== m.row || left !== m.column) rows[row].cells[column] = sheet.rows[m.row].cells[m.column];
    if (bottom - top > 1 || right - left > 1) merges.push({ row, column, rows: bottom - top, columns: right - left });
  }
  return { ...sheet, columns: [...sheet.columns.slice(0, side), ...sheet.columns.slice(columnFrom, columnTo)], rows, merges };
}
