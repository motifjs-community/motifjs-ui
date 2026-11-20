import { reactive, type Component, type ComponentBase } from '@motifx/core';
import type { data } from '@motifx-community/data';
import { glyphPart, part, removePart } from '../../../core/draw-parts';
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
}

type Context<T> = { -readonly [K in keyof PivotGridCellContext<T>]: PivotGridCellContext<T>[K] };

interface Cell<T> {
  part: Component<HTMLDivElement>;
  /** Given to `cellTemplate` and the class function; its fields are written in place, so a template's getters follow. */
  ctx: Context<T>;
  content: ComponentBase | null;
  className: string;
}

/** A header cell: its part, its toggle when its member opens, and the part of its text. */
interface Head {
  part: Component<HTMLDivElement>;
  button: Component<HTMLButtonElement> | null;
  label: Component<HTMLSpanElement>;
}

interface Row<T> {
  part: Component<HTMLDivElement>;
  line: PivotLine;
  heads: Map<string, Head>;
  cells: Map<string, Cell<T>>;
}

const lineKey = (l: PivotLine) => `${l.kind}|${JSON.stringify(l.member.path)}|${l.measure}`;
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
  private columns = new OffsetList([]);
  private window = { first: 0, end: 0 };
  private readonly heads = new Map<string, Head>();
  private readonly corners = new Map<string, Component<HTMLDivElement>>();
  /** A row of header cells per level, which places nothing itself: its cells are on the header's grid. */
  private headRows: Component<HTMLDivElement>[] = [];
  private readonly rows = new Map<string, Row<T>>();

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
    this.columns = new OffsetList(layout.columns.map((c) => fields.data[c.measure >= 0 ? c.measure : only]?.width ?? DATA_WIDTH));
    put(this.viewport, 'aria-rowcount', String(layout.columnDepth + layout.rows.length));
    put(this.viewport, 'aria-colcount', String(this.headerWidths.length + layout.columns.length));
    this.place();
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
    const range = this.columns.range(this.start, Math.max(0, this.width - fixed), EXTRA_COLUMNS);
    this.window = range;
    const before = this.columns.offsetOf(range.first);
    const after = this.columns.total - this.columns.offsetOf(range.end);
    const shown: string[] = [];
    for (let c = range.first; c < range.end; c++) shown.push(`${this.columns.sizeOf(c)}px`);
    const columns = [...this.headerWidths.map((w) => `${w}px`), `${before}px`, ...shown, `${after}px`].join(' ');
    css(this.viewport, '--_columns', columns);
    css(this.viewport, '--_row-px', `${this.rowHeight}px`);
    css(this.head, '--_depth', String(layout.columnDepth));
    this.placeHead(layout);
    this.placeRows(layout);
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
    for (const cell of layout.columnHeaders) {
      const from = Math.max(cell.line, first);
      const to = Math.min(cell.line + cell.span, end);
      if (from >= to) continue;
      const key = headKey(cell);
      seen.add(key);
      let c = this.heads.get(key);
      if (!c) {
        c = this.headerCell(this.headRows[cell.depth], cell, 'column');
        this.heads.set(key, c);
      }
      order[cell.depth].push({ at: from, part: c.part });
      this.writeHeader(c, cell, 'column', texts);
      css(c.part, 'grid-column', `${count + 2 + from - first} / span ${to - from}`);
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
      this.corners.set(key, c);
    }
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
    // The row headers each line in view draws: those that start on it, and on the first one those that started above.
    const heads = new Map<number, PivotHeaderCell[]>();
    for (const cell of layout.rowHeaders) {
      if (cell.line + cell.span <= first || cell.line >= end) continue;
      const at = Math.max(cell.line, first);
      const list = heads.get(at);
      if (list) list.push(cell);
      else heads.set(at, [cell]);
    }
    const seen = new Set<string>();
    for (let i = first; i < end; i++) {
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
      for (let c = this.window.first; c < this.window.end; c++) {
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
        c = this.headerCell(row.part, cell, 'row');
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
    const { first, end } = this.window;
    const count = this.headerWidths.length;
    const seen = new Set<string>();
    for (let c = first; c < end; c++) {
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
      css(cell.part, 'grid-column', String(count + 2 + c - first));
      put(cell.part, 'aria-colindex', String(count + 1 + c));
    }
    for (const [key, cell] of row.cells) {
      if (!seen.has(key)) {
        removePart(cell.part);
        row.cells.delete(key);
      }
    }
  }

  private headerCell(parent: ComponentBase, cell: PivotHeaderCell, axis: 'row' | 'column'): Head {
    const c = part<HTMLDivElement>(parent, 'div', 'mx-pivot-grid__header');
    c.attr.add({ role: axis === 'row' ? 'rowheader' : 'columnheader' });
    put(c, 'data-axis', axis);
    if (cell.open === null) return { part: c, button: null, label: part<HTMLSpanElement>(c, 'span', 'mx-pivot-grid__text') };
    const button = part<HTMLButtonElement>(c, 'button', 'mx-pivot-grid__expand');
    button.attr.add({ type: 'button' });
    glyphPart(button, 'chevron-end', 'mx-pivot-grid__expand-icon');
    const member = cell.member;
    // The whole header opens its member; the button inside takes the keys (Enter, Space) and its click comes here too.
    mark(c, 'data-expandable', true);
    c.motif.on('click', () => this.host.toggle(axis, member));
    return { part: c, button, label: part<HTMLSpanElement>(button, 'span', 'mx-pivot-grid__text') };
  }

  private writeHeader(c: Head, cell: PivotHeaderCell, axis: 'row' | 'column', texts: PivotTexts<T>) {
    const layout = this.layout!;
    const value =
      cell.kind === 'measure'
        ? layout.fields.title(layout.fields.data[cell.measure])
        : cell.kind === 'total'
          ? texts.total(axis, cell.member)
          : texts.member(axis, cell.member);
    put(c.part, 'data-kind', cell.kind);
    text(c.label, value);
    if (c.button) put(c.button, 'aria-expanded', String(cell.open === true));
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
    p.attr.add({ role: 'gridcell' });
    const template = this.host.cellTemplate();
    const ctx = template ? reactive(this.context(row.line, column, measure, value, shown, layout)) : this.context(row.line, column, measure, value, shown, layout);
    const cell: Cell<T> = { part: p, ctx, content: null, className: '' };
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
