import { reactive, type Component, type ComponentBase } from '@motifx/core';
import type { data } from '@motifx-community/data';
import { glyphPart, part, removePart } from '../../../core/draw-parts';
import { focusOn, holdsFocus } from '../../../core/focus';
import { isRtl, scrollTo } from '../../../core/measure';
import { orderControls } from '../../../core/order-controls';
import { css, mark, put, text } from '../../../core/part-writes';
import { OffsetList } from '../../../parts/table/OffsetList';
import { ScrollGeometry } from '../../../parts/table/ScrollGeometry';
import type { PivotGridCellContext } from '../pivot-grid-cell-context';
import type { PivotHeaderCell } from '../model/pivot-header-cell';
import type { PivotLayout } from '../model/PivotLayout';
import type { PivotLine } from '../model/pivot-line';
import type { PivotTexts } from '../model/PivotTexts';

/** Lines drawn past each edge of the view, so a short scroll shows cells already drawn. */
const EXTRA_ROWS = 4;
const EXTRA_COLUMNS = 2;
/** Widths in pixels where a field gives none: a data column, a column of row headers, the column of data field titles. */
const DATA_WIDTH = 120;
const HEADER_WIDTH = 160;
const TITLE_WIDTH = 120;

/** What the view asks of the pivot it draws. */
export interface PivotViewHost<T> {
  emptyText(): string;
  cellTemplate(): ((ctx: PivotGridCellContext<T>) => unknown) | undefined;
  cellClass(): ((ctx: PivotGridCellContext<T>) => string | undefined) | undefined;
  toggle(axis: 'row' | 'column', member: data.PivotMember): void;
  cellClick(ctx: PivotGridCellContext<T>, event: MouseEvent): void;
  /** A data cell's name: its row, its column, its data field and its value, as the kit's language puts them. */
  cellLabel(row: string, column: string, field: string, value: string): string;
}

type Context<T> = { -readonly [K in keyof PivotGridCellContext<T>]: PivotGridCellContext<T>[K] };

interface Cell<T> {
  part: Component<HTMLDivElement>;
  /** Given to `cellTemplate` and the class function; its fields are written in place, so a template's getters follow. */
  ctx: Context<T>;
  content: ComponentBase | null;
  className: string;
}

/** A header cell: its part, the arrow and text of a member that opens, and the part of its text. */
interface Head {
  part: Component<HTMLDivElement>;
  toggle: Component<HTMLSpanElement> | null;
  label: Component<HTMLSpanElement>;
}

interface Row<T> {
  part: Component<HTMLDivElement>;
  line: PivotLine;
  heads: Map<string, Head>;
  cells: Map<string, Cell<T>>;
}

/** Where a part of the table stands, as the active cell names it; a data cell's own, a title's text. */
interface Place<T> {
  row: string;
  column: string;
  cell?: Cell<T>;
  text?: string;
}

/**
 * What the table's menu opens on (`menuAt`): a row or column header with its text, a title of the corner (its row level
 * in the tabular layout, else -1), or a data cell.
 */
export type PivotMenuPlace<T> =
  | { area: 'row' | 'column'; header: PivotHeaderCell; text: string }
  | { area: 'corner'; level: number; text: string }
  | { area: 'data'; cell: PivotGridCellContext<T> };

const lineKey = (l: PivotLine) => `${l.kind}|${JSON.stringify(l.member.path)}|${l.measure}`;
/** A line as the active cell remembers it: a member keeps it when it opens or closes (its line's kind changes). */
const placeKey = (l: PivotLine) => `${l.kind === 'total' || l.kind === 'grand' ? l.kind : 'member'}|${JSON.stringify(l.member.path)}|${l.measure}`;
const headKey = (c: PivotHeaderCell) => `${c.kind}|${c.depth}|${JSON.stringify(c.member.path)}|${c.measure}`;

/**
 * The table of a pivot: the column headers in one grid that stays at the top, and the rows of the body placed where
 * they scroll to, only those in view (with a few more), each on the same columns as the headers, its row headers kept
 * at the start. Columns in view only get cells too; the room of the others is kept by two spacer columns. Rows, header
 * cells and cells are kept by their line, so a scroll makes only those that come into view and drops those that leave,
 * and a new result writes the texts of those that stay. In the tabular layout a row header over several rows is drawn
 * in the first of them in view, as tall as the rows left, so its text stays in view.
 */
export class PivotView<T> {
  private layout: PivotLayout<T> | null = null;
  private texts: PivotTexts<T> | null = null;
  private rowHeight = 36;
  /** The viewport: its scroll from the top and from the inline start, its room. */
  private top = 0;
  private start = 0;
  private width = 0;
  private height = 0;
  /** The header's height as laid out (its lines included); 0 until it is read. */
  private headSize = 0;
  private headerWidths: number[] = [];
  /** The widths of the data columns. */
  private sizes: number[] = [];
  private columns = new OffsetList([]);
  /**
   * The cell with the Tab stop: its row (`h0`, `h1` … a header row, else its line's `placeKey`) and its column (`r0`,
   * `r1` … a column of row headers, else its line's `placeKey`). It stays drawn wherever the view scrolls.
   */
  private active: { row: string; column: string } | null = null;
  /** Where the active cell was last found: it stays near there when its row or column goes. */
  private at = { row: 0, column: 0 };
  private tabStop: Component | null = null;
  private window = { first: 0, end: 0 };
  private readonly heads = new Map<string, Head>();
  private readonly corners = new Map<string, Component<HTMLDivElement>>();
  /** A row of header cells per level, which places nothing itself: its cells are on the header's grid. */
  private headRows: Component<HTMLDivElement>[] = [];
  private readonly rows = new Map<string, Row<T>>();
  /** The places of the corner's cells, the headers and the data cells, for the menu. */
  private readonly places = new WeakMap<ComponentBase, Place<T>>();

  constructor(
    private readonly viewport: Component<HTMLDivElement>,
    private readonly head: Component<HTMLDivElement>,
    private readonly body: Component<HTMLDivElement>,
    private readonly host: PivotViewHost<T>,
  ) {}

  /** Draws a new layout: the widths, the header and the rows in view; what stays is written in place. */
  draw(layout: PivotLayout<T>, texts: PivotTexts<T>) {
    this.layout = layout;
    this.texts = texts;
    const fields = layout.fields;
    // A column of row headers per row level (and one of data field titles), or one in the tree layout.
    const levels = layout.options.rowHeaderLayout === 'tree' ? [] : fields.rows;
    this.headerWidths = levels.length ? levels.map((l) => l.field.width ?? HEADER_WIDTH) : [Math.max(HEADER_WIDTH, ...fields.rows.map((l) => l.field.width ?? 0))];
    if (layout.measuresOn('row')) this.headerWidths.push(TITLE_WIDTH);
    // A column of one data field takes its width; with the data fields down the rows, or none, the default.
    const only = fields.data.length === 1 ? 0 : -1;
    this.sizes = layout.columns.map((c) => fields.data[c.measure >= 0 ? c.measure : only]?.width ?? DATA_WIDTH);
    this.columns = new OffsetList(this.sizes);
    // The roles come with the first layout: a grid and its row groups have rows, and an empty one is no grid.
    put(this.viewport, 'role', 'grid');
    put(this.head, 'role', 'rowgroup');
    put(this.body, 'role', 'rowgroup');
    put(this.viewport, 'aria-rowcount', String(layout.columnDepth + layout.rows.length));
    put(this.viewport, 'aria-colcount', String(this.headerWidths.length + layout.columns.length));
    // A cell that had focus and went (its member opened) gives it to the active cell in its place.
    const focused = holdsFocus(this.viewport);
    this.place();
    if (focused && !holdsFocus(this.viewport)) this.focusActive(false);
  }

  /**
   * A key on the table: the arrows, Home and End (with Ctrl, to the first and last rows), Page Up and Page Down move the
   * active cell, over a cell that spans several; Enter and Space open or close the member of a header. Whether it was
   * used.
   */
  key(e: KeyboardEvent): boolean {
    const layout = this.layout;
    if (!layout || e.altKey || e.shiftKey) return false;
    const depth = layout.columnDepth;
    const rows = depth + layout.rows.length;
    const columns = this.headerWidths.length + layout.columns.length;
    let { row, column } = this.position();
    const from = this.cellAt(row, column);
    const step = (dr: number, dc: number) => {
      let r = row;
      let c = column;
      do {
        r += dr;
        c += dc;
      } while (r >= 0 && r < rows && c >= 0 && c < columns && this.cellAt(r, c) === from);
      if (r < 0 || r >= rows || c < 0 || c >= columns) return;
      row = r;
      column = c;
    };
    const rtl = isRtl(this.viewport);
    const ctrl = e.ctrlKey || e.metaKey;
    switch (e.key) {
      case 'ArrowRight':
        step(0, rtl ? -1 : 1);
        break;
      case 'ArrowLeft':
        step(0, rtl ? 1 : -1);
        break;
      case 'ArrowDown':
        step(1, 0);
        break;
      case 'ArrowUp':
        step(-1, 0);
        break;
      case 'Home':
        column = 0;
        if (ctrl) row = 0;
        break;
      case 'End':
        column = columns - 1;
        if (ctrl) row = rows - 1;
        break;
      case 'PageDown':
        row = Math.min(rows - 1, Math.max(row, depth) + this.pageRows());
        break;
      case 'PageUp':
        if (row >= depth) row = Math.max(depth, row - this.pageRows());
        break;
      case 'Enter':
      case ' ': {
        const head = this.headerAt(row, column);
        if (!head || head.cell.open === null) return false;
        this.host.toggle(head.axis, head.cell.member);
        return true;
      }
      default:
        return false;
    }
    this.setActive(row, column);
    this.focusActive(true);
    return true;
  }

  /**
   * What the table's menu opens on: the header, the title of the corner or the data cell `part` is (or is inside), which
   * becomes the active cell; `null` outside them.
   */
  menuAt(part: ComponentBase | null): PivotMenuPlace<T> | null {
    let at = part;
    let place = at ? this.places.get(at) : undefined;
    while (at && !place && at !== this.viewport) {
      at = at.parent ?? null;
      place = at ? this.places.get(at) : undefined;
    }
    const layout = this.layout;
    if (!place || !layout) return null;
    this.took(place.row, place.column);
    const { row, column } = this.at;
    const head = this.headerAt(row, column);
    if (head) return { area: head.axis, header: head.cell, text: this.headerText(head.cell, head.axis) };
    if (place.cell) return { area: 'data', cell: { ...place.cell.ctx } };
    const tabular = layout.options.rowHeaderLayout !== 'tree';
    return { area: 'corner', level: tabular && row === layout.columnDepth - 1 && column < layout.fields.rows.length ? column : -1, text: place.text ?? '' };
  }

  /** Focuses the active cell (drawn first); with `reveal`, scrolls it into view. */
  focusActive(reveal: boolean) {
    if (!this.layout) return;
    this.place();
    const part = this.partAt(this.at.row, this.at.column);
    if (part) focusOn(part, { preventScroll: true });
    if (reveal) this.reveal(this.at.row, this.at.column);
  }

  /** The viewport scrolled or changed its size; the rows and columns in view are drawn. `head` is the header's height. */
  viewed(top: number, start: number, width: number, height: number, head: number) {
    this.top = top;
    this.start = start;
    this.width = width;
    this.height = height;
    this.headSize = head;
    this.place();
  }

  setRowHeight(height: number) {
    if (height <= 0 || height === this.rowHeight) return;
    this.rowHeight = height;
    this.place();
  }

  /** Where the rows of the body start in the viewport: under the header as laid out, or its rows until it is read. */
  private get headHeight(): number {
    return this.headSize > 0 ? this.headSize : (this.layout?.columnDepth ?? 1) * this.rowHeight;
  }

  /** The header rows go, with their cells. */
  private clearHead() {
    for (const r of this.headRows) removePart(r);
    this.headRows = [];
    this.heads.clear();
    this.corners.clear();
  }

  /** Where a column of row headers starts: the widths of those before it. */
  private atOf(column: number): number {
    let x = 0;
    for (let i = 0; i < column; i++) x += this.headerWidths[i] ?? 0;
    return x;
  }

  private geometry(): ScrollGeometry {
    return new ScrollGeometry(this.layout?.rows.length ?? 0, this.rowHeight, Math.max(0, this.height - this.headHeight));
  }

  private place() {
    const layout = this.layout;
    if (!layout) return;
    const fixed = this.headerWidths.reduce((a, w) => a + w, 0);
    this.window = this.columns.range(this.start, Math.max(0, this.width - fixed), EXTRA_COLUMNS);
    // Every column has its track: a cell is placed on its own, the active one too wherever the view is.
    css(this.viewport, '--_columns', [...this.headerWidths, ...this.sizes].map((w) => `${w}px`).join(' '));
    css(this.viewport, '--_row-px', `${this.rowHeight}px`);
    css(this.head, '--_depth', String(layout.columnDepth));
    this.position();
    this.placeHead(layout);
    this.placeRows(layout);
    this.syncTabStop();
  }

  /** The active cell's data column, kept drawn; -1 for a column of row headers. */
  private get keptColumn(): number {
    return this.at.column - this.headerWidths.length;
  }

  /** The active cell's line, kept drawn; -1 in the header. */
  private get keptLine(): number {
    return this.layout ? this.at.row - this.layout.columnDepth : -1;
  }

  /** The data columns drawn: those in view, with a few more, and the active cell's. */
  private shownColumns(): number[] {
    const out: number[] = [];
    for (let c = this.window.first; c < this.window.end; c++) out.push(c);
    const kept = this.keptColumn;
    if (kept >= 0 && kept < this.sizes.length && (kept < this.window.first || kept >= this.window.end)) out.push(kept);
    return out;
  }

  /** Where the active cell is now: found by its row and column, else near where it was; the first cell at first. */
  private position(): { row: number; column: number } {
    const layout = this.layout!;
    const depth = layout.columnDepth;
    const count = this.headerWidths.length;
    const rows = depth + layout.rows.length;
    const columns = count + layout.columns.length;
    const a = this.active;
    let row = -1;
    let column = -1;
    if (a) {
      if (/^h\d+$/.test(a.row)) row = Number(a.row.slice(1)) < depth ? Number(a.row.slice(1)) : -1;
      else {
        // Where it was first, else looked for.
        const i = this.at.row - depth;
        if (i >= 0 && i < layout.rows.length && placeKey(layout.rows[i]) === a.row) row = this.at.row;
        else {
          const found = layout.rows.findIndex((l) => placeKey(l) === a.row);
          row = found >= 0 ? depth + found : -1;
        }
      }
      if (/^r\d+$/.test(a.column)) column = Number(a.column.slice(1)) < count ? Number(a.column.slice(1)) : -1;
      else {
        const c = this.at.column - count;
        if (c >= 0 && c < layout.columns.length && placeKey(layout.columns[c]) === a.column) column = this.at.column;
        else {
          const found = layout.columns.findIndex((l) => placeKey(l) === a.column);
          column = found >= 0 ? count + found : -1;
        }
      }
    }
    if (row < 0) row = a ? Math.min(this.at.row, rows - 1) : layout.rows.length ? depth : 0;
    if (column < 0) column = a ? Math.min(this.at.column, columns - 1) : layout.columns.length ? count : 0;
    this.at = { row: Math.max(0, row), column: Math.max(0, column) };
    if (!a) this.setActive(this.at.row, this.at.column);
    return this.at;
  }

  private setActive(row: number, column: number) {
    const layout = this.layout!;
    const depth = layout.columnDepth;
    const count = this.headerWidths.length;
    this.active = {
      row: row < depth ? `h${row}` : placeKey(layout.rows[row - depth]),
      column: column < count ? `r${column}` : placeKey(layout.columns[column - count]),
    };
    this.at = { row, column };
  }

  /** A cell took focus (a click, a key): it becomes the active cell. */
  private took(row: string, column: string) {
    this.active = { row, column };
    if (this.layout) this.position();
    this.syncTabStop();
  }

  /** The active cell is the one Tab stop of the table; without cells, the viewport is, so its scroll can be reached. */
  private syncTabStop() {
    const part = this.layout ? this.partAt(this.at.row, this.at.column) : null;
    if (part === this.tabStop) return;
    if (this.tabStop && !this.tabStop.isDisposed) put(this.tabStop, 'tabindex', '-1');
    this.tabStop = part;
    if (part) put(part, 'tabindex', '0');
    put(this.viewport, 'tabindex', part ? null : '0');
  }

  /** What stands at a place of the table, the same for every place a cell spans. */
  private cellAt(row: number, column: number): string {
    const head = this.headerAt(row, column);
    if (head) return `${head.axis}|${headKey(head.cell)}`;
    const depth = this.layout!.columnDepth;
    if (row < depth) return row < depth - 1 ? 'corner' : `title${column}`;
    return `${row}:${column}`;
  }

  /** The column header or row header at a place, with its axis; `null` for the corner and the data cells. */
  private headerAt(row: number, column: number): { axis: 'row' | 'column'; cell: PivotHeaderCell } | null {
    const layout = this.layout!;
    const depth = layout.columnDepth;
    const count = this.headerWidths.length;
    if (row < depth && column >= count) {
      const c = column - count;
      const cell = layout.columnHeaders.find((h) => h.depth <= row && row < h.depth + h.depthSpan && h.line <= c && c < h.line + h.span);
      return cell ? { axis: 'column', cell } : null;
    }
    if (row >= depth && column < count) {
      const i = row - depth;
      const cell = layout.rowHeaders.find((h) => h.depth <= column && column < h.depth + h.depthSpan && h.line <= i && i < h.line + h.span);
      return cell ? { axis: 'row', cell } : null;
    }
    return null;
  }

  /** The part drawn for a place of the table. */
  private partAt(row: number, column: number): Component | null {
    const layout = this.layout!;
    const depth = layout.columnDepth;
    const count = this.headerWidths.length;
    const head = this.headerAt(row, column);
    if (head) {
      const key = headKey(head.cell);
      if (head.axis === 'column') return this.heads.get(key)?.part ?? null;
      for (const r of this.rows.values()) {
        const h = r.heads.get(key);
        if (h) return h.part;
      }
      return null;
    }
    if (row < depth) return this.corners.get(row < depth - 1 ? 'corner' : `title${column}`) ?? null;
    const line = layout.rows[row - depth];
    const column_ = layout.columns[column - count];
    return line && column_ ? (this.rows.get(lineKey(line))?.cells.get(lineKey(column_))?.part ?? null) : null;
  }

  /** The rows a page key moves: those the body shows, less one. */
  private pageRows(): number {
    return Math.max(1, Math.floor(Math.max(0, this.height - this.headHeight) / this.rowHeight) - 1);
  }

  /** Scrolls a place of the table into view: its line under the header, its column past the row headers. */
  private reveal(row: number, column: number) {
    const layout = this.layout!;
    const place: { top?: number; start?: number } = {};
    const i = row - layout.columnDepth;
    if (i >= 0) {
      const geometry = this.geometry();
      const top = Math.max(0, Math.min(this.top, geometry.spacerHeight - geometry.viewport));
      const to = geometry.scrollFromVirtual(geometry.revealRow(geometry.virtualFromScroll(top), i));
      if (to !== top) place.top = to;
    }
    const c = column - this.headerWidths.length;
    if (c >= 0) {
      const room = Math.max(0, this.width - this.atOf(this.headerWidths.length));
      const start = this.columns.offsetOf(c);
      const end = start + this.columns.sizeOf(c);
      if (start < this.start) place.start = start;
      else if (end > this.start + room) place.start = Math.min(start, end - room);
    }
    if (place.top !== undefined || place.start !== undefined) scrollTo(this.viewport, place);
  }

  /** The corner and the column headers in the columns in view. */
  private placeHead(layout: PivotLayout<T>) {
    const texts = this.texts!;
    const seen = new Set<string>();
    const depth = layout.columnDepth;
    const count = this.headerWidths.length;
    // Another number of header rows: they are made again.
    if (this.headRows.length !== depth) {
      this.clearHead();
      for (let i = 0; i < depth; i++) {
        const r = part<HTMLDivElement>(this.head, 'div', 'mx-pivot-grid__head-row');
        r.attr.add({ role: 'row' });
        put(r, 'aria-rowindex', String(i + 1));
        this.headRows.push(r);
      }
    }
    const order: { at: number; part: ComponentBase }[][] = this.headRows.map(() => []);
    // The corner: the titles of the row fields along its last row, empty above.
    if (depth > 1) order[0].push({ at: -1, part: this.corner('corner', 1, depth - 1, 1, count, '', seen) });
    const titles = layout.options.rowHeaderLayout === 'tree' ? [layout.fields.rows.map((l) => layout.fields.title(l.field)).filter((t, i, all) => all.indexOf(t) === i).join(' · ')] : layout.fields.rows.map((l) => layout.fields.title(l.field));
    for (let i = 0; i < count; i++) order[depth - 1].push({ at: i - count, part: this.corner(`title${i}`, depth, 1, i + 1, 1, titles[i] ?? '', seen) });
    const { first, end } = this.window;
    const kept = this.keptColumn;
    for (const cell of layout.columnHeaders) {
      // The part in view of a header over several columns, so its text shows; else the active column's.
      let from = Math.max(cell.line, first);
      let to = Math.min(cell.line + cell.span, end);
      if (from >= to && kept >= cell.line && kept < cell.line + cell.span) {
        from = kept;
        to = kept + 1;
      }
      if (from >= to) continue;
      const key = headKey(cell);
      seen.add(key);
      let c = this.heads.get(key);
      if (!c) {
        c = this.headerCell(this.headRows[cell.depth], cell, 'column', `h${cell.depth}`, placeKey(layout.columns[cell.line]));
        this.heads.set(key, c);
      }
      order[cell.depth].push({ at: from, part: c.part });
      this.writeHeader(c, cell, 'column', texts);
      css(c.part, 'grid-column', `${count + 1 + from} / span ${to - from}`);
      css(c.part, 'grid-row', `${cell.depth + 1} / span ${cell.depthSpan}`);
      put(c.part, 'aria-colindex', String(count + 1 + cell.line));
      put(c.part, 'aria-colspan', cell.span > 1 ? String(cell.span) : null);
    }
    for (const [key, c] of this.heads) {
      if (!seen.has(key)) {
        removePart(c.part);
        this.heads.delete(key);
      }
    }
    for (const [key, c] of this.corners) {
      if (!seen.has(key)) {
        removePart(c);
        this.corners.delete(key);
      }
    }
    // The cells of a row in the order they show: what reads them goes from the start to the end.
    this.headRows.forEach((r, i) => orderControls(r, order[i].sort((a, b) => a.at - b.at).map((e) => e.part)));
  }

  private corner(key: string, row: number, rows: number, column: number, columns: number, value: string, seen: Set<string>): Component<HTMLDivElement> {
    seen.add(key);
    let c = this.corners.get(key);
    if (!c) {
      c = part<HTMLDivElement>(this.headRows[row - 1], 'div', 'mx-pivot-grid__corner');
      c.attr.add({ tabindex: '-1' });
      c.motif.on('focus', () => this.took(`h${row - 1}`, `r${column - 1}`));
      this.corners.set(key, c);
    }
    this.places.set(c, { row: `h${row - 1}`, column: `r${column - 1}`, text: value });
    text(c, value);
    // A header names something; an empty corner is a plain cell.
    put(c, 'role', value ? 'columnheader' : 'gridcell');
    css(c, 'grid-row', `${row} / span ${rows}`);
    css(c, 'grid-column', `${column} / span ${columns}`);
    css(c, '--_at', `${this.atOf(column - 1)}px`);
    put(c, 'aria-colindex', String(column));
    return c;
  }

  private placeRows(layout: PivotLayout<T>) {
    const geometry = this.geometry();
    css(this.body, 'block-size', `${geometry.spacerHeight}px`);
    // The rows are placed for a scroll the body can have: a row placed past its end would make the page longer, and the
    // scroll it allows would place it further still.
    const top = Math.max(0, Math.min(this.top, geometry.spacerHeight - geometry.viewport));
    const virtualTop = geometry.virtualFromScroll(top);
    const range = geometry.visibleRange(virtualTop);
    const first = Math.max(0, range.first - EXTRA_ROWS);
    const end = Math.min(layout.rows.length, range.end + EXTRA_ROWS);
    const lines: number[] = [];
    for (let i = first; i < end; i++) lines.push(i);
    const kept = this.keptLine;
    const apart = kept >= 0 && kept < layout.rows.length && (kept < first || kept >= end);
    if (apart) lines.push(kept);
    // The row headers each line drawn draws: those that start on it, on the first one in view those that started above,
    // and on the active line apart from them those over it.
    const heads = new Map<number, PivotHeaderCell[]>();
    const add = (at: number, cell: PivotHeaderCell) => {
      const list = heads.get(at);
      if (list) list.push(cell);
      else heads.set(at, [cell]);
    };
    for (const cell of layout.rowHeaders) {
      if (apart && cell.line <= kept && kept < cell.line + cell.span) add(kept, cell);
      if (cell.line + cell.span <= first || cell.line >= end) continue;
      add(Math.max(cell.line, first), cell);
    }
    const seen = new Set<string>();
    for (const i of lines) {
      const line = layout.rows[i];
      const key = lineKey(line);
      seen.add(key);
      let row = this.rows.get(key);
      if (!row) {
        const p = part<HTMLDivElement>(this.body, 'div', 'mx-pivot-grid__row');
        p.attr.add({ role: 'row' });
        row = { part: p, line, heads: new Map(), cells: new Map() };
        this.rows.set(key, row);
      }
      row.line = line;
      put(row.part, 'data-kind', line.kind);
      put(row.part, 'aria-rowindex', String(layout.columnDepth + i + 1));
      css(row.part, 'transform', `translateY(${geometry.rowTop(i, top, virtualTop)}px)`);
      this.placeRowHeads(row, heads.get(i) ?? [], i, layout);
      this.placeCells(row, layout);
      // Its headers first, by level, then its cells by column: the order they show in.
      const order = [...row.heads.entries()].sort((a, b) => Number(a[0].split('|')[1]) - Number(b[0].split('|')[1])).map((e) => e[1].part as ComponentBase);
      for (const c of this.shownColumns().sort((a, b) => a - b)) {
        const cell = row.cells.get(lineKey(layout.columns[c]));
        if (cell) order.push(cell.part);
      }
      orderControls(row.part, order);
    }
    for (const [key, row] of this.rows) {
      if (!seen.has(key)) {
        removePart(row.part);
        this.rows.delete(key);
      }
    }
  }

  private placeRowHeads(row: Row<T>, cells: readonly PivotHeaderCell[], at: number, layout: PivotLayout<T>) {
    const texts = this.texts!;
    const seen = new Set<string>();
    for (const cell of cells) {
      const key = headKey(cell);
      seen.add(key);
      let c = row.heads.get(key);
      if (!c) {
        c = this.headerCell(row.part, cell, 'row', placeKey(layout.rows[cell.line]), `r${cell.depth}`);
        row.heads.set(key, c);
      }
      this.writeHeader(c, cell, 'row', texts);
      css(c.part, 'grid-column', `${cell.depth + 1} / span ${cell.depthSpan}`);
      css(c.part, '--_at', `${this.atOf(cell.depth)}px`);
      // Over several rows: as tall as the rows it covers from here.
      const left = cell.line + cell.span - at;
      css(c.part, 'block-size', left > 1 ? `${left * this.rowHeight}px` : '');
      put(c.part, 'aria-colindex', String(cell.depth + 1));
      put(c.part, 'aria-rowspan', left > 1 ? String(left) : null);
      css(c.part, '--_level', layout.options.rowHeaderLayout === 'tree' && cell.kind !== 'measure' ? String(Math.max(0, cell.member.path.length - 1)) : '');
    }
    for (const [key, c] of row.heads) {
      if (!seen.has(key)) {
        removePart(c.part);
        row.heads.delete(key);
      }
    }
  }

  private placeCells(row: Row<T>, layout: PivotLayout<T>) {
    const texts = this.texts!;
    const count = this.headerWidths.length;
    const seen = new Set<string>();
    for (const c of this.shownColumns()) {
      const column = layout.columns[c];
      const key = lineKey(column);
      seen.add(key);
      const measure = layout.measureOf(row.line, column);
      const value = layout.value(row.line, column);
      const shown = row.line.kind === 'header' ? '' : value === undefined ? this.host.emptyText() : texts.value(measure, value);
      let cell = row.cells.get(key);
      if (!cell) {
        cell = this.dataCell(row, column, measure, value, shown, layout);
        row.cells.set(key, cell);
      } else {
        this.writeCell(cell, row.line, column, measure, value, shown, layout);
      }
      css(cell.part, 'grid-column', String(count + 1 + c));
      put(cell.part, 'aria-colindex', String(count + 1 + c));
      // A cell no row falls in reads as having no value, whatever `emptyText` shows.
      const read = value === undefined ? '' : shown;
      put(cell.part, 'aria-label', row.line.kind === 'header' ? null : this.host.cellLabel(this.pathText('row', row.line), this.pathText('column', column), layout.fields.data[measure] ? layout.fields.title(layout.fields.data[measure]) : '', read || texts.noValue()));
    }
    for (const [key, cell] of row.cells) {
      if (!seen.has(key)) {
        removePart(cell.part);
        row.cells.delete(key);
      }
    }
  }

  private headerCell(parent: ComponentBase, cell: PivotHeaderCell, axis: 'row' | 'column', row: string, column: string): Head {
    const c = part<HTMLDivElement>(parent, 'div', 'mx-pivot-grid__header');
    c.attr.add({ role: axis === 'row' ? 'rowheader' : 'columnheader', tabindex: '-1' });
    put(c, 'data-axis', axis);
    c.motif.on('focus', () => this.took(row, column));
    this.places.set(c, { row, column });
    if (cell.open === null) return { part: c, toggle: null, label: part<HTMLSpanElement>(c, 'span', 'mx-pivot-grid__text') };
    // The whole header opens its member, by the pointer anywhere on it and by Enter or Space (`key`).
    const toggle = part<HTMLSpanElement>(c, 'span', 'mx-pivot-grid__expand');
    glyphPart(toggle, 'chevron-end', 'mx-pivot-grid__expand-icon');
    const member = cell.member;
    mark(c, 'data-expandable', true);
    c.motif.on('click', () => this.host.toggle(axis, member));
    return { part: c, toggle, label: part<HTMLSpanElement>(toggle, 'span', 'mx-pivot-grid__text') };
  }

  private writeHeader(c: Head, cell: PivotHeaderCell, axis: 'row' | 'column', texts: PivotTexts<T>) {
    put(c.part, 'data-kind', cell.kind);
    text(c.label, this.headerText(cell, axis, texts));
    put(c.part, 'aria-expanded', c.toggle ? String(cell.open === true) : null);
  }

  /** What a header shows: its data field's title, its member's total, or its member. */
  private headerText(cell: PivotHeaderCell, axis: 'row' | 'column', texts = this.texts!): string {
    const layout = this.layout!;
    if (cell.kind === 'measure') return layout.fields.title(layout.fields.data[cell.measure]);
    return cell.kind === 'total' ? texts.total(axis, cell.member) : texts.member(axis, cell.member);
  }

  /** A line as it is read out: the members from the top down ("East › Ankara"), a total, or the grand total. */
  private pathText(axis: 'row' | 'column', line: PivotLine): string {
    const texts = this.texts!;
    const path = line.member.path;
    if (!path.length) return texts.member(axis, line.member);
    const levels = axis === 'row' ? this.layout!.fields.rows : this.layout!.fields.columns;
    const parts = path.map((key, i) => texts.key(levels[i], key));
    if (line.kind === 'total') parts[parts.length - 1] = texts.total(axis, line.member);
    return parts.join(' › ');
  }

  private context(line: PivotLine, column: PivotLine, measure: number, value: unknown, shown: string, layout: PivotLayout<T>): Context<T> {
    return {
      rowPath: line.member.path,
      columnPath: column.member.path,
      rowKind: line.kind === 'header' ? 'member' : line.kind,
      columnKind: column.kind === 'header' ? 'member' : column.kind,
      dataField: layout.fields.data[measure],
      value,
      text: shown,
    };
  }

  private dataCell(row: Row<T>, column: PivotLine, measure: number, value: unknown, shown: string, layout: PivotLayout<T>): Cell<T> {
    const p = part<HTMLDivElement>(row.part, 'div', 'mx-pivot-grid__cell');
    p.attr.add({ role: 'gridcell', tabindex: '-1' });
    const at = { row: placeKey(row.line), column: placeKey(column) };
    p.motif.on('focus', () => this.took(at.row, at.column));
    const template = this.host.cellTemplate();
    const ctx = template ? reactive(this.context(row.line, column, measure, value, shown, layout)) : this.context(row.line, column, measure, value, shown, layout);
    const cell: Cell<T> = { part: p, ctx, content: null, className: '' };
    this.places.set(p, { ...at, cell });
    if (template) {
      const content = template(ctx);
      if (content && typeof content === 'object' && 'element' in (content as object)) {
        cell.content = content as ComponentBase;
        p.controls.add(cell.content);
      } else if (content !== undefined && content !== null) text(p, String(content));
    } else {
      text(p, shown);
    }
    p.motif.on('click', (_: unknown, e: MouseEvent) => this.host.cellClick(cell.ctx, e));
    this.writeKind(cell, row.line, column);
    this.writeClass(cell);
    return cell;
  }

  private writeCell(cell: Cell<T>, line: PivotLine, column: PivotLine, measure: number, value: unknown, shown: string, layout: PivotLayout<T>) {
    const ctx = cell.ctx;
    const next = this.context(line, column, measure, value, shown, layout);
    const changed = ctx.value !== next.value || ctx.text !== next.text || ctx.dataField !== next.dataField;
    if (changed) {
      Object.assign(ctx, next);
      if (!cell.content && !this.host.cellTemplate()) text(cell.part, shown);
      this.writeClass(cell);
    }
    this.writeKind(cell, line, column);
  }

  private writeKind(cell: Cell<T>, line: PivotLine, column: PivotLine) {
    put(cell.part, 'data-row-kind', line.kind === 'member' ? null : line.kind);
    put(cell.part, 'data-column-kind', column.kind === 'member' ? null : column.kind);
  }

  private writeClass(cell: Cell<T>) {
    const read = this.host.cellClass();
    const next = read?.(cell.ctx) ?? '';
    if (next === cell.className) return;
    for (const name of cell.className.split(/\s+/).filter(Boolean)) cell.part.class.remove(name);
    for (const name of next.split(/\s+/).filter(Boolean)) cell.part.class.add(name);
    cell.className = next;
  }
}
