import { writeDelimited } from '../../datagrid/model/delimited-text';
import { htmlTable } from '../../datagrid/model/html-table';
import type { PivotLine } from './pivot-line';
import type { PivotTexts } from './PivotTexts';

/** What Ctrl+C puts on the clipboard, and how many cells it took. */
export interface PivotCopy {
  text: string;
  html: string;
  cells: number;
}

/** The lines of both axes, as a layout has them. */
interface Lines {
  readonly rows: readonly PivotLine[];
  readonly columns: readonly PivotLine[];
}

/**
 * The cells of the ranges with their headers, as Ctrl+C copies them: a first line with the name of each column taken
 * (`corner` before them), then a line per row taken that starts with the row's name; a cell outside every range is
 * empty. Tab-separated text and the same as an HTML table. `shown` is a cell's text as it shows it.
 */
export function copyCells<T>(lines: Lines, texts: PivotTexts<T>, cells: readonly { row: number; column: number }[], shown: (row: PivotLine, column: PivotLine) => string, corner: string): PivotCopy | null {
  if (!cells.length) return null;
  const rows = [...new Set(cells.map((c) => c.row))].sort((a, b) => a - b);
  const columns = [...new Set(cells.map((c) => c.column))].sort((a, b) => a - b);
  const taken = new Set(cells.map((c) => `${c.row}:${c.column}`));
  const head = [corner, ...columns.map((c) => texts.line('column', lines.columns[c], true))];
  const body = rows.map((r) => [texts.line('row', lines.rows[r], true), ...columns.map((c) => (taken.has(`${r}:${c}`) ? shown(lines.rows[r], lines.columns[c]) : ''))]);
  return { text: writeDelimited([head, ...body], '\t'), html: htmlTable(head, body), cells: cells.length };
}

/** One text alone, as Ctrl+C copies the active cell without ranges. */
export function copyText(text: string): PivotCopy {
  return { text, html: htmlTable(null, [[text]]), cells: 0 };
}
