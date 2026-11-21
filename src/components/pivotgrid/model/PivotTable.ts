import type { PivotAxisWindow, PivotWindowHeader, PivotWindowLine } from './PivotAxisWindow';
import type { PivotCellWindow } from './PivotCellWindow';
import type { PivotFields } from './PivotFields';
import type { PivotHeaderCell } from './pivot-header-cell';
import type { PivotLayout, PivotLayoutOptions } from './PivotLayout';
import type { PivotLine } from './pivot-line';
import { placeKey } from './pivot-line-key';

type Axis = 'row' | 'column';

/** The lines of an axis as the table shows them, whether the whole axis is known or it is read in parts. */
export interface PivotAxisLines {
  readonly length: number;
  /** The line at a place. */
  at(i: number): PivotWindowLine;
  /** The place of the line a key names (`placeKey`); -1 for none known. */
  indexOf(key: string): number;
  /** The header cells over the lines from `first` up to `end`, each with all its lines. */
  headers(first: number, end: number): PivotWindowHeader[];
}

/** What the view draws: the lines of both axes, their headers and the values where they cross. */
export interface PivotTable<T> {
  readonly fields: PivotFields<T>;
  readonly options: PivotLayoutOptions;
  readonly rows: PivotAxisLines;
  readonly columns: PivotAxisLines;
  /** The levels of row headers; the rows of column headers. */
  readonly rowDepth: number;
  readonly columnDepth: number;
  /** Read in parts: the lines and values come as the view reaches them. */
  readonly parts: boolean;
  measuresOn(axis: Axis): boolean;
  /** The data field a cell shows: the row's, else the column's, else the only one; -1 without data fields. */
  measureOf(row: PivotWindowLine, column: PivotWindowLine): number;
  /** The value where two lines cross; `undefined` where no row falls, on a heading line, and while not read. */
  value(row: PivotWindowLine, column: PivotWindowLine): unknown;
  /** Whether the value where two lines cross is known (a heading line's is: it has none). */
  ready(row: PivotWindowLine, column: PivotWindowLine): boolean;
}

/** An axis whose lines are all known: those of a layout. */
class WholeAxis implements PivotAxisLines {
  private keys: Map<string, number> | null = null;

  constructor(
    private readonly lines: readonly PivotLine[],
    private readonly cells: readonly PivotHeaderCell[],
  ) {}

  get length(): number {
    return this.lines.length;
  }

  at(i: number): PivotWindowLine {
    return this.lines[i];
  }

  indexOf(key: string): number {
    this.keys ??= new Map(this.lines.map((l, i) => [placeKey(l), i]));
    return this.keys.get(key) ?? -1;
  }

  headers(first: number, end: number): PivotWindowHeader[] {
    return this.cells.filter((c) => c.line < end && c.line + c.span > first);
  }
}

/** A table of a whole result: a `PivotLayout`'s lines, headers and values. */
export class PivotWholeTable<T> implements PivotTable<T> {
  readonly rows: PivotAxisLines;
  readonly columns: PivotAxisLines;
  readonly parts = false;

  constructor(readonly layout: PivotLayout<T>) {
    this.rows = new WholeAxis(layout.rows, layout.rowHeaders);
    this.columns = new WholeAxis(layout.columns, layout.columnHeaders);
  }

  get fields(): PivotFields<T> {
    return this.layout.fields;
  }

  get options(): PivotLayoutOptions {
    return this.layout.options;
  }

  get rowDepth(): number {
    return this.layout.rowDepth;
  }

  get columnDepth(): number {
    return this.layout.columnDepth;
  }

  measuresOn(axis: Axis): boolean {
    return this.layout.measuresOn(axis);
  }

  measureOf(row: PivotWindowLine, column: PivotWindowLine): number {
    return this.layout.measureOf(row as PivotLine, column as PivotLine);
  }

  value(row: PivotWindowLine, column: PivotWindowLine): unknown {
    return this.layout.value(row as PivotLine, column as PivotLine);
  }

  ready(): boolean {
    return true;
  }
}

/** An axis read in parts, as the table shows it. */
class WindowAxis<T> implements PivotAxisLines {
  constructor(readonly window: PivotAxisWindow<T>) {}

  get length(): number {
    return this.window.length;
  }

  at(i: number): PivotWindowLine {
    return this.window.line(i);
  }

  indexOf(key: string): number {
    return this.window.indexOf(key);
  }

  headers(first: number, end: number): PivotWindowHeader[] {
    return this.window.headers(first, end);
  }
}

/**
 * A table read in parts: the lines of two axis windows and the values of a cell window. A new one is made each time an
 * axis changes how its lines stand (a member opens, a new layout); parts read keep the same one.
 */
export class PivotWindowTable<T> implements PivotTable<T> {
  readonly rows: PivotAxisLines;
  readonly columns: PivotAxisLines;
  readonly parts = true;

  constructor(
    readonly fields: PivotFields<T>,
    readonly options: PivotLayoutOptions,
    readonly rowWindow: PivotAxisWindow<T>,
    readonly columnWindow: PivotAxisWindow<T>,
    readonly cells: PivotCellWindow,
  ) {
    this.rows = new WindowAxis(rowWindow);
    this.columns = new WindowAxis(columnWindow);
  }

  get rowDepth(): number {
    return this.rowWindow.depth;
  }

  get columnDepth(): number {
    return this.columnWindow.depth;
  }

  measuresOn(axis: Axis): boolean {
    return this.fields.data.length > 1 && this.options.dataFieldArea === axis;
  }

  measureOf(row: PivotWindowLine, column: PivotWindowLine): number {
    if (row.measure >= 0) return row.measure;
    if (column.measure >= 0) return column.measure;
    return this.fields.data.length ? 0 : -1;
  }

  value(row: PivotWindowLine, column: PivotWindowLine): unknown {
    if (row.kind === 'header' || column.kind === 'header' || row.kind === 'loading' || column.kind === 'loading') return undefined;
    const measure = this.measureOf(row, column);
    return measure < 0 ? undefined : (this.cells.values(row.member.path, column.member.path) ?? undefined)?.[measure];
  }

  ready(row: PivotWindowLine, column: PivotWindowLine): boolean {
    if (row.kind === 'header' || column.kind === 'header') return true;
    if (row.kind === 'loading' || column.kind === 'loading') return false;
    return this.cells.values(row.member.path, column.member.path) !== undefined;
  }
}
