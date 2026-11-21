import { writeDelimited } from '../../datagrid/model/delimited-text';
import { htmlTable } from '../../datagrid/model/html-table';
import type { PivotWindowLine } from './PivotAxisWindow';
import type { PivotLine } from './pivot-line';
import type { PivotAxisLines } from './PivotTable';
import type { PivotTexts } from './PivotTexts';

/** What Ctrl+C puts on the clipboard, and how many cells it took. */
export interface PivotCopy {
  text: string;
  html: string;
  cells: number;
}

/** The lines of both axes, as a table has them. */
interface Lines {
  readonly rows: PivotAxisLines;
  readonly columns: PivotAxisLines;
}

/**
 * The cells of the ranges with their headers, as Ctrl+C copies them: a first line with the name of each column taken
 * (`corner` before them), then a line per row taken that starts with the row's name; a cell outside every range is
 * empty. Tab-separated text and the same as an HTML table. `shown` is a cell's text as it shows it.
 */
export function copyCells<T>(lines: Lines, texts: PivotTexts<T>, cells: readonly { row: number; column: number }[], shown: (row: PivotWindowLine, column: PivotWindowLine) => string, corner: string): PivotCopy | null {
  if (!cells.length) return null;
  const rows = [...new Set(cells.map((c) => c.row))].sort((a, b) => a - b);
  const columns = [...new Set(cells.map((c) => c.column))].sort((a, b) => a - b);
  const taken = new Set(cells.map((c) => `${c.row}:${c.column}`));
  // The cells copied are read: their lines are members, totals and headings, none waiting.
  const line = (axis: 'row' | 'column', i: number) => (axis === 'row' ? lines.rows : lines.columns).at(i) as PivotLine;
  const head = [corner, ...columns.map((c) => texts.line('column', line('column', c), true))];
  const body = rows.map((r) => [texts.line('row', line('row', r), true), ...columns.map((c) => (taken.has(`${r}:${c}`) ? shown(line('row', r), line('column', c)) : ''))]);
  return { text: writeDelimited([head, ...body], '\t'), html: htmlTable(head, body), cells: cells.length };
}

/** One text alone, as Ctrl+C copies the active cell without ranges. */
export function copyText(text: string): PivotCopy {
  return { text, html: htmlTable(null, [[text]]), cells: 0 };
}
