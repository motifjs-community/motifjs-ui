import type { TableSheetColumn } from '../../../parts/table/table-sheet-column';
import type { TableSheetMerge } from '../../../parts/table/table-sheet-merge';
import type { TableSheetRow } from '../../../parts/table/table-sheet-row';
import type { PivotGridExportCell } from '../pivot-grid-export-cell';
import type { PivotGridSheet, PivotGridSheetCell } from '../pivot-grid-sheet';
import type { PivotWindowHeader, PivotWindowLine } from './PivotAxisWindow';
import { computes } from './PivotDisplay';
import type { PivotTable } from './PivotTable';
import type { PivotTexts } from './PivotTexts';
import type { PivotLine } from './pivot-line';

type Axis = 'row' | 'column';
type Kind = 'member' | 'total' | 'grand';
type Value = PivotGridSheetCell['value'];

/** What a sheet is laid out with: its rows of column headers or none, the widths of its columns on screen, its locale and direction. */
export interface PivotSheetOptions {
  headers: boolean;
  /** The widths of the columns of row headers, in pixels. */
  headerWidths: readonly number[];
  /** The width of a data column, by its place, in pixels. */
  dataWidth(column: number): number;
  locale: string;
  rtl: boolean;
}

const kindOf = (line: PivotWindowLine): Kind => (line.kind === 'header' || line.kind === 'loading' ? 'member' : line.kind);

/** A value as a file writes it: a number, a date, text, yes or no, or `null` for none. */
function valueOf(v: unknown): Value {
  if (v === undefined || v === null || (typeof v === 'number' && Number.isNaN(v))) return null;
  if (typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean' || v instanceof Date) return v;
  return String(v);
}

/**
 * A pivot laid out as rows of cells for a file: the corner and the rows of column headers (`head`), then the lines of
 * the table, a run at a time (`add`): a pivot read in parts has each run's lines and values read first. A header over
 * several lines or levels is merged over them.
 */
export class PivotSheetBuilder<T> {
  private readonly head: TableSheetRow<PivotGridSheetCell<T>>[] = [];
  private readonly body: TableSheetRow<PivotGridSheetCell<T>>[] = [];
  private readonly merges: TableSheetMerge[] = [];
  private readonly headerRows: number;
  private readonly headerColumns: number;
  private readonly tree: boolean;
  private levels = 0;

  constructor(
    private readonly table: PivotTable<T>,
    private readonly texts: PivotTexts<T>,
    private readonly options: PivotSheetOptions,
  ) {
    this.headerRows = options.headers ? table.columnDepth : 0;
    this.headerColumns = table.rowDepth;
    this.tree = table.options.rowHeaderLayout === 'tree';
  }

  /** The rows of lines added. */
  get rows(): number {
    return this.body.length;
  }

  /** Writes the corner and the rows of column headers, once every column line is known. */
  writeHead() {
    if (!this.headerRows) return;
    const table = this.table;
    const depth = this.headerRows;
    const count = this.headerColumns;
    const width = count + table.columns.length;
    const grid = Array.from({ length: depth }, () => Array.from({ length: width }, (_, j) => this.empty(j < count ? 'corner' : 'column')));
    // The corner: the titles of the row fields along its last row, empty above.
    if (depth > 1) this.merge(0, 0, depth - 1, count);
    const fields = table.fields;
    const titles = this.tree ? [fields.rows.map((l) => fields.title(l.field)).filter((t, i, all) => all.indexOf(t) === i).join(' · ')] : fields.rows.map((l) => fields.title(l.field));
    for (let j = 0; j < count; j++) {
      const title = titles[j] ?? '';
      if (title) grid[depth - 1][j] = { value: title, text: title, pivotCell: { area: 'corner', value: title, text: title } };
    }
    for (const cell of table.columns.headers(0, table.columns.length)) {
      if (cell.depth >= depth) continue;
      grid[cell.depth][count + cell.line] = this.header('column', cell);
      if (cell.span > 1 || cell.depthSpan > 1) this.merge(cell.depth, count + cell.line, Math.min(cell.depthSpan, depth - cell.depth), cell.span);
    }
    for (const cells of grid) this.head.push({ rowType: 'header', level: 0, cells });
  }

  /** Adds the rows of the lines from `first` up to `end`: their row headers, and their values where they cross every column. */
  add(first: number, end: number) {
    const { table, texts } = this;
    const count = this.headerColumns;
    const columns = table.columns;
    const lines = Array.from({ length: columns.length }, (_, c) => columns.at(c));
    const computed = table.fields.data.map((f) => computes(f));
    // The row headers that start on these lines, read once: one from a line above is merged down over them.
    const starts = new Map<number, PivotWindowHeader[]>();
    for (const cell of table.rows.headers(first, end)) {
      if (cell.line < first || cell.depth >= count) continue;
      const list = starts.get(cell.line);
      if (list) list.push(cell);
      else starts.set(cell.line, [cell]);
    }
    for (let i = first; i < end; i++) {
      const line = table.rows.at(i);
      const kind = kindOf(line);
      const cells: PivotGridSheetCell<T>[] = [];
      for (let j = 0; j < count; j++) cells.push(this.empty('row', kind !== 'member'));
      for (const cell of starts.get(i) ?? []) {
        cells[cell.depth] = this.header('row', cell, kind !== 'member');
        if (cell.span > 1 || cell.depthSpan > 1) this.merge(this.headerRows + i, cell.depth, cell.span, Math.min(cell.depthSpan, count - cell.depth));
      }
      lines.forEach((column) => {
        const measure = table.measureOf(line, column);
        // A value not read is none; one worked out from other cells waits for all of them.
        const shown = line.kind === 'header' || (computed[measure] && !table.ready(line, column)) ? undefined : table.value(line, column);
        const value = valueOf(shown);
        const text = value === null ? '' : texts.value(measure, shown);
        const formats = value === null ? undefined : texts.valueFormat(measure, shown);
        const columnKind = kindOf(column);
        const pivotCell: PivotGridExportCell<T> = { area: 'data', rowPath: line.member.path, columnPath: column.member.path, rowKind: kind, columnKind, dataField: table.fields.data[measure], value, text };
        cells.push({ value, text, pivotCell, numberFormat: formats?.number, dateFormat: formats?.date, strong: kind !== 'member' || columnKind !== 'member' });
      });
      // In the tree layout a row's outline level is its member's: its children can be folded under it.
      const level = this.tree ? Math.max(0, line.member.path.length - 1) : 0;
      this.levels = Math.max(this.levels, level);
      this.body.push({ rowType: 'data', level, cells });
    }
  }

  /** The sheet of the head and the rows added. */
  sheet(): PivotGridSheet<T> {
    const { table, options } = this;
    const count = this.headerColumns;
    const titles = this.headerRows ? this.head[this.headerRows - 1].cells : [];
    const columns: TableSheetColumn[] = [];
    for (let j = 0; j < count; j++) columns.push({ title: titles[j]?.text ?? '', width: options.headerWidths[j] ?? 0, align: 'start' });
    for (let c = 0; c < table.columns.length; c++) columns.push({ title: this.texts.line('column', table.columns.at(c) as PivotLine, true), width: options.dataWidth(c), align: 'end' });
    return {
      columns,
      rows: [...this.head, ...this.body],
      headerRows: this.headerRows,
      headerColumns: count,
      merges: this.merges,
      groupLevels: this.levels,
      locale: options.locale,
      rtl: options.rtl,
      rowHeaderLayout: this.tree ? 'tree' : 'tabular',
    };
  }

  /** A header cell: a member, a total, the grand total or a data field's title, as the table shows it. */
  private header(axis: Axis, cell: PivotWindowHeader, strong = false): PivotGridSheetCell<T> {
    const { table, texts } = this;
    const measure = cell.kind === 'measure';
    const text = measure ? table.fields.title(table.fields.data[cell.measure]) : cell.kind === 'loading' ? '' : cell.kind === 'total' ? texts.total(axis, cell.member) : texts.member(axis, cell.member);
    const kind = measure ? 'dataField' : cell.kind === 'loading' ? 'member' : cell.kind;
    const pivotCell: PivotGridExportCell<T> = { area: axis, kind, path: cell.member.path, dataField: measure ? table.fields.data[cell.measure] : undefined, value: text, text };
    return { value: text || null, text, pivotCell, strong: strong || kind === 'total' || kind === 'grand' };
  }

  /** An empty cell, or the part of a merged header after its first; bold on a total's line. */
  private empty(area: PivotGridExportCell['area'], strong = false): PivotGridSheetCell<T> {
    return { value: null, text: '', pivotCell: { area, value: null, text: '' }, strong };
  }

  private merge(row: number, column: number, rows: number, columns: number) {
    if (rows > 1 || columns > 1) this.merges.push({ row, column, rows, columns });
  }
}
