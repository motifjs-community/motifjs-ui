import { reactive, type Component, type ComponentBase } from '@motifx/core';
import type { data } from '@motifx-community/data';
import { glyphPart, part, removePart } from '../../../core/draw-parts';
import { focusOn, holdsFocus } from '../../../core/focus';
import { boxOf, isRtl, measure, scrollTo, type Point } from '../../../core/measure';
import { orderControls } from '../../../core/order-controls';
import { css, kept as shown, mark, put, text } from '../../../core/part-writes';
import { OffsetList } from '../../../parts/table/OffsetList';
import { followPointer } from '../../../parts/window/follow-pointer';
import type { PivotGridColumn } from '../pivot-grid-column';
import { ScaledOffsets } from '../../../parts/table/ScaledOffsets';
import { ScrollGeometry } from '../../../parts/table/ScrollGeometry';
import type { PivotGridCellContext } from '../pivot-grid-cell-context';
import { autoScroll } from '../../../parts/drag/auto-scroll';
import { PivotCellRanges, type PivotCellKey } from '../model/PivotCellRanges';
import type { PivotWindowHeader, PivotWindowLine } from '../model/PivotAxisWindow';
import type { PivotTable } from '../model/PivotTable';
import { lineKey, placeKey } from '../model/pivot-line-key';
import type { PivotTexts } from '../model/PivotTexts';
import { holdText } from '../../../core/text-hold';

/** Lines drawn past each edge of the view, so a short scroll shows cells already drawn. */
const EXTRA_ROWS = 4;
const EXTRA_COLUMNS = 2;
/** Widths in pixels where a field gives none: a data column, a column of row headers, the column of data field titles. */
const DATA_WIDTH = 120;
const HEADER_WIDTH = 160;
const TITLE_WIDTH = 120;
/** The keys that move the active cell, and with Shift run a range. */
const MOVES = new Set(['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End', 'PageDown', 'PageUp']);

/** What the view asks of the pivot it draws. */
export interface PivotViewHost<T> {
  emptyText(): string;
  cellTemplate(): ((ctx: PivotGridCellContext<T>) => unknown) | undefined;
  cellClass(): ((ctx: PivotGridCellContext<T>) => string | undefined) | undefined;
  toggle(axis: 'row' | 'column', member: data.PivotMember): void;
  /** Whether the user opens and closes a member: its field's `allowExpanding`. */
  canToggle(axis: 'row' | 'column', member: data.PivotMember): boolean;
  cellClick(ctx: PivotGridCellContext<T>, event: MouseEvent): void;
  cellDblClick(ctx: PivotGridCellContext<T>, event: MouseEvent | KeyboardEvent): void;
  /** A data cell's name: its row, its column, its data field and its value, as the kit's language puts them. */
  cellLabel(row: string, column: string, field: string, value: string): string;
  /** Whether the user selects cells, and how many ranges. */
  selection(): 'none' | 'single' | 'multiple';
  /** The cell ranges changed: by the user, or as a new layout left a range without its corner. */
  selectionChanged(byUser: boolean): void;
  /** The lines in view of a table read in parts, drawn or kept: their parts are read where they are missing. */
  viewing(rows: { first: number; end: number }, columns: { first: number; end: number }): void;
  /** The width the user gave a column, over its field's `width`, if any. */
  width(column: PivotGridColumn<T>): number | undefined;
  /** Whether the user may resize a column, and the least width it takes. */
  resizable(column: PivotGridColumn<T>): boolean;
  minWidth(): number;
  /** A drag at a header's end resized a column. */
  resized(column: PivotGridColumn<T>, width: number): void;
}

/** Whether two columns are the same, as their widths are kept. */
export const sameColumn = (a: PivotGridColumn, b: PivotGridColumn): boolean => a.area === b.area && ('field' in a ? a.field : undefined) === ('field' in b ? b.field : undefined);

type Context<T> = { -readonly [K in keyof PivotGridCellContext<T>]: PivotGridCellContext<T>[K] };

interface Cell<T> {
  part: Component<HTMLDivElement>;
  /** Given to `cellTemplate` and the class function; its fields are written in place, so a template's getters follow. */
  ctx: Context<T>;
  content: ComponentBase | null;
  className: string;
  /** Its row line's and column line's places, as last drawn. */
  row: number;
  column: number;
  /** Its value is on its way, in a table read in parts: a press tells nothing yet. */
  loading: boolean;
}

/** A header cell: its part, the arrow and text of a member that opens, the part of its text, and the place to resize its column at its end. */
interface Head {
  part: Component<HTMLDivElement>;
  toggle: Component<HTMLSpanElement> | null;
  label: Component<HTMLSpanElement>;
  resize: Component<HTMLSpanElement> | null;
}

interface Row<T> {
  part: Component<HTMLDivElement>;
  line: PivotWindowLine;
  /** Its line's place, as last drawn. */
  index: number;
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
  | { area: 'row' | 'column'; header: PivotWindowHeader; text: string }
  | { area: 'corner'; level: number; text: string; column: number }
  | { area: 'data'; cell: PivotGridCellContext<T> };

const headKey = (c: PivotWindowHeader) => `${c.kind}|${c.depth}|${JSON.stringify(c.member.path)}|${c.measure}`;

/**
 * The table of a pivot: the column headers in one grid that stays at the top, and the rows of the body placed where
 * they scroll to, only those in view (with a few more), each on the same columns as the headers, its row headers kept
 * at the start. Columns in view only get cells too; the room of the others is kept by two spacer columns. Rows, header
 * cells and cells are kept by their line, so a scroll makes only those that come into view and drops those that leave,
 * and a new result writes the texts of those that stay. In the tabular layout a row header over several rows is drawn
 * in the first of them in view, as tall as the rows left, so its text stays in view.
 */
export class PivotView<T> {
  private layout: PivotTable<T> | null = null;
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
  /** The lines of the body drawn, with a few more past each edge. */
  private rowWindow = { first: 0, end: 0 };
  /** The grid track of each data column drawn. */
  private readonly tracks = new Map<number, number>();
  private readonly heads = new Map<string, Head>();
  private readonly corners = new Map<string, Component<HTMLDivElement>>();
  /** The part of a corner cell's text, and the place to resize its column at its end (a title's). */
  private readonly cornerParts = new WeakMap<ComponentBase, { label: Component<HTMLSpanElement>; resize: Component<HTMLSpanElement> | null }>();
  /** A drag at a header's end just ended: the click it ends with opens no member. */
  private suppressClick = false;
  /** A row of header cells per level, which places nothing itself: its cells are on the header's grid. */
  private headRows: Component<HTMLDivElement>[] = [];
  private readonly rows = new Map<string, Row<T>>();
  /** The places of the corner's cells, the headers and the data cells, for the menu. */
  private readonly places = new WeakMap<ComponentBase, Place<T>>();
  /** The cell ranges the user selected. */
  readonly ranges = new PivotCellRanges();
  /** A range drawn with the pointer: where it is, and what ends it. */
  private drag: { pointer: Point | null; stop: () => void } | null = null;

  constructor(
    private readonly viewport: Component<HTMLDivElement>,
    private readonly head: Component<HTMLDivElement>,
    private readonly body: Component<HTMLDivElement>,
    private readonly host: PivotViewHost<T>,
  ) {}

  /** Draws a new layout: the widths, the header and the rows in view; what stays is written in place. */
  draw(layout: PivotTable<T>, texts: PivotTexts<T>) {
    this.layout = layout;
    this.texts = texts;
    const fields = layout.fields;
    // A column of row headers per row level (and one of data field titles), or one in the tree layout.
    const levels = layout.options.rowHeaderLayout === 'tree' ? [] : fields.rows;
    // A column is as wide as the user made it, else as its field's `width`, else the default.
    const host = this.host;
    this.headerWidths = levels.length ? levels.map((l) => host.width({ area: 'row', field: l.field }) ?? l.field.width ?? HEADER_WIDTH) : [host.width({ area: 'tree' }) ?? Math.max(HEADER_WIDTH, ...fields.rows.map((l) => l.field.width ?? 0))];
    if (layout.measuresOn('row')) this.headerWidths.push(host.width({ area: 'titles' }) ?? TITLE_WIDTH);
    // A column of one data field takes its width; with the data fields down the rows, or none, that of the data columns.
    const measures = fields.data.map((f) => host.width({ area: 'data', field: f }) ?? f.width ?? DATA_WIDTH);
    const own = host.width({ area: 'data' }) ?? DATA_WIDTH;
    this.sizes = Array.from({ length: layout.columns.length }, (_, c) => {
      const m = this.measureOfColumn(c);
      return m >= 0 ? measures[m] : own;
    });
    this.columns = new OffsetList(this.sizes);
    // The roles come with the first layout: a grid and its row groups have rows, and an empty one is no grid.
    put(this.viewport, 'role', 'grid');
    put(this.head, 'role', 'rowgroup');
    put(this.body, 'role', 'rowgroup');
    put(this.viewport, 'aria-rowcount', String(layout.columnDepth + layout.rows.length));
    put(this.viewport, 'aria-colcount', String(this.headerWidths.length + layout.columns.length));
    put(this.viewport, 'aria-multiselectable', this.host.selection() === 'none' ? null : 'true');
    // A cell that had focus and went (its member opened) gives it to the active cell in its place.
    const focused = holdsFocus(this.viewport);
    const ranges = this.ranges.ranges.length;
    this.place();
    if (focused && !holdsFocus(this.viewport)) this.focusActive(false);
    // A range whose corner is gone left with the new layout.
    if (this.ranges.rects(layout).length !== ranges) this.host.selectionChanged(false);
  }

  /** The keys of the lines a table read in parts keeps: the active cell's and the corners of the ranges. */
  keys(): { rows: string[]; columns: string[] } {
    const rows: string[] = [];
    const columns: string[] = [];
    const a = this.active;
    if (a && !/^h\d+$/.test(a.row)) rows.push(a.row);
    if (a && !/^r\d+$/.test(a.column)) columns.push(a.column);
    for (const r of this.ranges.ranges) {
      rows.push(r.from.row, r.to.row);
      columns.push(r.from.column, r.to.column);
    }
    return { rows, columns };
  }

  /** Parts of a table read in parts came: the lines and cells in view are drawn again, as they read now. */
  refresh() {
    if (!this.layout) return;
    const focused = holdsFocus(this.viewport);
    this.place();
    if (focused && !holdsFocus(this.viewport)) this.focusActive(false);
  }

  /** The selection mode changed, or the ranges were given: the drawn cells show them again. */
  drawRanges() {
    if (!this.layout) return;
    put(this.viewport, 'aria-multiselectable', this.host.selection() === 'none' ? null : 'true');
    for (const row of this.rows.values()) for (const cell of row.cells.values()) this.writeRange(cell);
  }

  /**
   * A key on the table: the arrows, Home and End (with Ctrl, to the first and last rows), Page Up and Page Down move the
   * active cell, over a cell that spans several; Enter and Space open or close the member of a header. With cells
   * selected (`selection`), Shift and those keys run the last range to where they move among the data cells, Ctrl+A
   * selects every data cell, Escape clears the ranges, and a move without Shift clears them too. Whether it was used.
   */
  key(e: KeyboardEvent): boolean {
    const layout = this.layout;
    if (!layout || e.altKey) return false;
    const selecting = this.host.selection() !== 'none';
    const ctrl = e.ctrlKey || e.metaKey;
    if (selecting && ctrl && !e.shiftKey && (e.key === 'a' || e.key === 'A' || e.code === 'KeyA')) return this.selectAll();
    if (e.key === 'Escape' && !e.shiftKey && !ctrl) return this.clearRanges();
    if (e.shiftKey && (!selecting || !MOVES.has(e.key))) return false;
    const depth = layout.columnDepth;
    const count = this.headerWidths.length;
    const rows = depth + layout.rows.length;
    const columns = count + layout.columns.length;
    let { row, column } = this.position();
    const was = { row, column };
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
        // Enter on a data cell is its double click: what drilling down starts from.
        if (!head) return e.key === 'Enter' && this.dataCellKey(row, column, e);
        if (!this.toggles(head.axis, head.cell)) return false;
        this.host.toggle(head.axis, head.cell.member);
        return true;
      }
      default:
        return false;
    }
    // Shift runs the last range among the data cells: Home goes to the first data column, Ctrl+Home to the first cell.
    if (e.shiftKey) return this.extendTo(was, Math.max(row, depth), Math.max(column, count));
    this.setActive(row, column);
    this.focusActive(true);
    if (!this.ranges.empty) {
      this.ranges.clear();
      this.rangesChanged(true);
    }
    return true;
  }

  /**
   * Starts a range at a data cell the pointer pressed, runs the last one to it (Shift), or adds one there (Ctrl, with
   * `selection: 'multiple'`); the pointer then draws it over the cells, the view scrolling at its edges.
   */
  private pressCell(cell: Cell<T>, e: PointerEvent) {
    const mode = this.host.selection();
    if (e.button !== 0 || mode === 'none' || !this.layout || cell.content?.motif.isEventFrom(e)) return;
    const at = this.keyOf(cell.row, cell.column);
    let changed: boolean;
    if (e.shiftKey) changed = (this.ranges.empty && this.startAtActive()) || this.ranges.extend(at);
    else changed = this.ranges.start(at, mode === 'multiple' && (e.ctrlKey || e.metaKey));
    if (changed) this.rangesChanged(true);
    this.drawWithPointer(e);
  }

  /** The pointer, held down, runs the last range to the data cell under it. */
  private drawWithPointer(e: PointerEvent) {
    this.drag?.stop();
    const viewport = this.viewport;
    viewport.attr.add({ setPointerCapture: e.pointerId });
    const drag = { pointer: { x: e.clientX, y: e.clientY } as Point | null, stop: () => {} };
    const move = (_: unknown, ev: PointerEvent) => {
      drag.pointer = { x: ev.clientX, y: ev.clientY };
      this.runTo(drag);
    };
    const end = () => drag.stop();
    // No text is selected while the press draws a range.
    const quiet = (_: unknown, ev: Event) => ev.preventDefault();
    viewport.motif.on('pointermove', move);
    viewport.motif.on('pointerup', end);
    viewport.motif.on('pointercancel', end);
    viewport.motif.on('lostpointercapture', end);
    viewport.motif.on('selectstart', quiet);
    mark(viewport, 'data-selecting', true);
    holdText(viewport, true);
    const fixed = this.headerWidths.reduce((a, w) => a + w, 0);
    const stopScroll = autoScroll(viewport, viewport, () => drag.pointer, () => this.runTo(drag), { top: this.head, start: fixed });
    drag.stop = () => {
      void viewport.motif.off('pointermove', move);
      void viewport.motif.off('pointerup', end);
      void viewport.motif.off('pointercancel', end);
      void viewport.motif.off('lostpointercapture', end);
      void viewport.motif.off('selectstart', quiet);
      mark(viewport, 'data-selecting', false);
      holdText(viewport, false);
      stopScroll();
      drag.pointer = null;
      if (this.drag === drag) this.drag = null;
    };
    this.drag = drag;
  }

  /** The data cell under the pointer, read in a round of the measure layer, takes the last range's far corner. */
  private runTo(drag: { pointer: Point | null }) {
    const point = drag.pointer;
    if (!point) return;
    measure(
      this.viewport,
      () => this.cellUnder(point),
      (at) => {
        if (!at || drag.pointer !== point || !this.layout) return;
        const key = this.keyOf(at.row, at.column);
        const last = this.ranges.ranges.at(-1);
        if (last && last.to.row === key.row && last.to.column === key.column) return;
        if (this.ranges.extend(key)) this.rangesChanged(true);
      },
    );
  }

  /** The data cell under a point of the page, by the view's geometry, held to the data cells: places of its lines. */
  private cellUnder(point: Point): { row: number; column: number } | null {
    const layout = this.layout;
    if (!layout || !layout.rows.length || !layout.columns.length) return null;
    const box = boxOf(this.viewport);
    const left = box.left + box.clientLeft;
    const fixed = this.headerWidths.reduce((a, w) => a + w, 0);
    const across = (box.rtl ? left + box.clientWidth - point.x : point.x - left) - fixed + this.across().virtualFromScroll(box.scrollStart);
    const geometry = this.geometry();
    const top = Math.max(0, Math.min(box.scrollTop, geometry.spacerHeight - geometry.viewport));
    const down = geometry.virtualFromScroll(top) + Math.max(0, point.y - (box.top + box.clientTop) - this.headHeight);
    return {
      row: Math.max(0, Math.min(layout.rows.length - 1, geometry.indexAt(down))),
      column: Math.max(0, Math.min(layout.columns.length - 1, this.columns.indexAt(Math.max(0, across)))),
    };
  }

  /** Shift and a key: the last range runs to the data cell at `row`, `column` of the table, which becomes active. */
  private extendTo(was: { row: number; column: number }, row: number, column: number): boolean {
    const layout = this.layout!;
    const depth = layout.columnDepth;
    const count = this.headerWidths.length;
    if (row - depth >= layout.rows.length || column - count >= layout.columns.length) return true;
    const to = this.keyOf(row - depth, column - count);
    let changed = false;
    if (this.ranges.empty) changed = this.ranges.start(was.row >= depth && was.column >= count ? this.keyOf(was.row - depth, was.column - count) : to, false);
    changed = this.ranges.extend(to) || changed;
    this.setActive(row, column);
    this.focusActive(true);
    if (changed) this.rangesChanged(true);
    return true;
  }

  /** A range from the active cell, where it is a data cell; whether one started. */
  private startAtActive(): boolean {
    const depth = this.layout!.columnDepth;
    const count = this.headerWidths.length;
    const { row, column } = this.position();
    return row >= depth && column >= count && this.ranges.start(this.keyOf(row - depth, column - count), false);
  }

  /** Every data cell, one range. */
  private selectAll(): boolean {
    const layout = this.layout!;
    if (!layout.rows.length || !layout.columns.length) return true;
    if (this.ranges.set([{ from: this.keyOf(0, 0), to: this.keyOf(layout.rows.length - 1, layout.columns.length - 1) }])) this.rangesChanged(true);
    return true;
  }

  /** Clears the ranges; whether there were any. */
  private clearRanges(): boolean {
    if (!this.ranges.clear()) return false;
    this.rangesChanged(true);
    return true;
  }

  private rangesChanged(byUser: boolean) {
    this.drawRanges();
    this.host.selectionChanged(byUser);
  }

  /** The data cell of row line `row` and column line `column`, by the keys of its lines. */
  keyOf(row: number, column: number): PivotCellKey {
    const layout = this.layout!;
    return { row: placeKey(layout.rows.at(row)), column: placeKey(layout.columns.at(column)) };
  }

  /** A data cell's range marks: in a range, with the edges it draws and whether the last range started there. */
  private writeRange(cell: Cell<T>) {
    const layout = this.layout;
    if (!layout || this.host.selection() === 'none') {
      put(cell.part, 'aria-selected', null);
      put(cell.part, 'data-range', null);
      return;
    }
    const marks = new Set<string>();
    let inside = false;
    for (const r of this.ranges.rects(layout)) {
      if (cell.row < r.top || cell.row > r.bottom || cell.column < r.start || cell.column > r.end) continue;
      inside = true;
      if (cell.row === r.top) marks.add('top');
      if (cell.row === r.bottom) marks.add('bottom');
      if (cell.column === r.start) marks.add('start');
      if (cell.column === r.end) marks.add('end');
    }
    const last = this.ranges.ranges.at(-1);
    if (inside && last && last.from.row === placeKey(layout.rows.at(cell.row)) && last.from.column === placeKey(layout.columns.at(cell.column))) marks.add('anchor');
    put(cell.part, 'aria-selected', inside ? 'true' : 'false');
    // A cell inside a range, on none of its edges, has the attribute with no words.
    const words = [...marks].join(' ');
    if (inside && !words) mark(cell.part, 'data-range', true);
    else put(cell.part, 'data-range', inside ? words : null);
  }

  /** What a data cell shows: its value as its data field formats it, `emptyText` where no row falls, nothing on a heading line. */
  /** The widths of the columns of row headers and of the data columns as the table lays them out, in pixels: what an export keeps. */
  widths(): { header: readonly number[]; data: (column: number) => number } {
    const sizes = this.sizes;
    return { header: [...this.headerWidths], data: (column) => sizes[column] ?? DATA_WIDTH };
  }

  /** The column a column of row headers is, as its width is kept: a row field's, the one of the tree layout, or the titles'. */
  headerColumn(index: number): PivotGridColumn<T> {
    const layout = this.layout!;
    const rows = layout.fields.rows;
    if (layout.measuresOn('row') && index === this.headerWidths.length - 1) return { area: 'titles' };
    if (layout.options.rowHeaderLayout === 'tree' || !rows.length) return { area: 'tree' };
    return { area: 'row', field: rows[index].field };
  }

  /** The column a data column is, as its width is kept: one of its data field's, or of none where it shows several or none. */
  dataColumn(c: number): PivotGridColumn<T> {
    const m = this.measureOfColumn(c);
    return m >= 0 ? { area: 'data', field: this.layout!.fields.data[m] } : { area: 'data' };
  }

  /**
   * The column a place of the menu names, as its width is kept: a title of the corner's column, a row header's column,
   * a column header's where it stands over one column at the bottom; `null` for any other.
   */
  columnOfPlace(place: PivotMenuPlace<T>): PivotGridColumn<T> | null {
    const layout = this.layout;
    if (!layout) return null;
    if (place.area === 'corner') return place.column >= 0 ? this.headerColumn(place.column) : null;
    if (place.area === 'row') return this.headerColumn(Math.min(place.header.depth, this.headerWidths.length - 1));
    if (place.area === 'column') {
      const h = place.header;
      return h.span === 1 && h.depth + h.depthSpan >= layout.columnDepth ? this.dataColumn(h.line) : null;
    }
    return null;
  }

  /** A column's width now, in pixels. */
  widthOf(column: PivotGridColumn<T>): number {
    for (let j = 0; j < this.headerWidths.length; j++) if (sameColumn(this.headerColumn(j), column)) return this.headerWidths[j];
    for (let c = 0; c < this.sizes.length; c++) if (sameColumn(this.dataColumn(c), column)) return this.sizes[c];
    return this.host.width(column) ?? ('field' in column ? column.field?.width : undefined) ?? (column.area === 'data' ? DATA_WIDTH : column.area === 'titles' ? TITLE_WIDTH : HEADER_WIDTH);
  }

  /** Gives a column another width at once, while a drag or the keys resize it; the next `draw` reads the widths kept. */
  widen(column: PivotGridColumn<T>, px: number) {
    const layout = this.layout;
    if (!layout) return;
    let changed = false;
    this.headerWidths.forEach((w, j) => {
      if (w !== px && sameColumn(this.headerColumn(j), column)) {
        this.headerWidths[j] = px;
        changed = true;
      }
    });
    if (column.area === 'data') {
      const m = column.field ? layout.fields.data.indexOf(column.field) : -1;
      let wider = false;
      if (!column.field || m >= 0) {
        for (let c = 0; c < this.sizes.length; c++) {
          if (this.measureOfColumn(c) !== m || this.sizes[c] === px) continue;
          this.sizes[c] = px;
          wider = true;
        }
      }
      if (wider) this.columns = new OffsetList(this.sizes);
      changed ||= wider;
    }
    if (changed) this.place();
  }

  /** The data field a data column shows: its place among those running along the columns, or the only one; -1 for several down the rows, or none. */
  private measureOfColumn(c: number): number {
    const layout = this.layout!;
    const count = layout.fields.data.length;
    if (layout.measuresOn('column')) return c % count;
    return count === 1 ? 0 : -1;
  }

  cellText(row: PivotWindowLine, column: PivotWindowLine): string {
    const layout = this.layout!;
    if (row.kind === 'header' || !layout.ready(row, column)) return '';
    const value = layout.value(row, column);
    return value === undefined ? this.host.emptyText() : this.texts!.value(layout.measureOf(row, column), value);
  }

  /** Enter on the data cell at a place: its double click, where it has a value read; whether it was one. */
  private dataCellKey(row: number, column: number, e: KeyboardEvent): boolean {
    const layout = this.layout!;
    const r = row - layout.columnDepth;
    const c = column - this.headerWidths.length;
    if (r < 0 || c < 0 || r >= layout.rows.length || c >= layout.columns.length) return false;
    const line = layout.rows.at(r);
    const other = layout.columns.at(c);
    if (line.kind === 'header' || !layout.ready(line, other)) return false;
    this.host.cellDblClick(this.cellContext(line, other), e);
    return true;
  }

  /** A data cell's context, as `onCellClick` gives it. */
  cellContext(row: PivotWindowLine, column: PivotWindowLine): PivotGridCellContext<T> {
    const layout = this.layout!;
    return this.context(row, column, layout.measureOf(row, column), layout.value(row, column), this.cellText(row, column), layout);
  }

  /** Whether an event came from the content `cellTemplate` put in a cell: its keys and presses are its own. */
  fromContent(e: Event): boolean {
    for (const row of this.rows.values()) for (const cell of row.cells.values()) if (cell.content?.motif.isEventFrom(e)) return true;
    return false;
  }

  /** The active cell's text, as Ctrl+C copies it without ranges. */
  activeText(): string {
    const layout = this.layout;
    if (!layout) return '';
    const { row, column } = this.position();
    const head = this.headerAt(row, column);
    if (head) return this.headerText(head.cell, head.axis);
    const depth = layout.columnDepth;
    const count = this.headerWidths.length;
    if (row < depth || column < count) return this.places.get(this.partAt(row, column) as ComponentBase)?.text ?? '';
    return this.cellText(layout.rows.at(row - depth), layout.columns.at(column - count));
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
    const title = row === layout.columnDepth - 1 && column < this.headerWidths.length;
    return { area: 'corner', level: tabular && title && column < layout.fields.rows.length ? column : -1, text: place.text ?? '', column: title ? column : -1 };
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
    this.window = this.columns.range(this.across().virtualFromScroll(this.start), Math.max(0, this.width - fixed), EXTRA_COLUMNS);
    this.position();
    this.placeTracks();
    css(this.viewport, '--_row-px', `${this.rowHeight}px`);
    css(this.head, '--_depth', String(layout.columnDepth));
    this.placeHead(layout);
    this.placeRows(layout);
    this.syncTabStop();
    // Only a view measured knows which lines it shows.
    if (layout.parts && this.width > 0 && this.height > 0) this.host.viewing(this.rowWindow, this.window);
  }

  /**
   * The tracks of the columns: the row headers', then a track per data column drawn and one for the room of the columns
   * between them, so the grid has as many tracks as the columns in view, however many the table has.
   */
  private placeTracks() {
    const tracks = this.headerWidths.map((w) => `${w}px`);
    this.tracks.clear();
    const scale = this.across();
    const virtual = scale.virtualFromScroll(this.start);
    const room = scale.room;
    // Where each column drawn starts in the scroll room: where it is, or from the scroll position on a scaled scroll; the
    // active column out of view stays just past the columns in view, out of sight.
    const { first, end } = this.window;
    const windowStart = scale.placeOf(first, this.start, virtual);
    const windowEnd = scale.placeOf(Math.max(first, end - 1), this.start, virtual) + (end > first ? this.columns.sizeOf(end - 1) : 0);
    const placed = [...new Set(this.shownColumns())]
      .sort((a, b) => a - b)
      .map((c) => {
        const size = this.columns.sizeOf(c);
        let x = scale.placeOf(c, this.start, virtual);
        if (scale.scaled && c < first) x = Math.max(0, windowStart - size);
        else if (scale.scaled && c >= end) x = Math.min(room - size, windowEnd);
        return { c, x: Math.max(0, Math.min(x, room - size)), size };
      })
      .sort((a, b) => a.x - b.x);
    let at = 0;
    for (const p of placed) {
      if (p.x > at) tracks.push(`${p.x - at}px`);
      tracks.push(`${p.size}px`);
      this.tracks.set(p.c, tracks.length);
      at = Math.max(at, p.x + p.size);
    }
    if (room > at) tracks.push(`${room - at}px`);
    css(this.viewport, '--_columns', tracks.join(' '));
  }

  /** The data columns across the scroll, scaled where the browser could not scroll them all. */
  private across(): ScaledOffsets {
    const fixed = this.headerWidths.reduce((a, w) => a + w, 0);
    return new ScaledOffsets(this.columns, Math.max(0, this.width - fixed));
  }

  /** The grid track of a data column drawn. */
  private trackOf(column: number): number {
    return this.tracks.get(column) ?? this.headerWidths.length + 1 + column;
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
        if (i >= 0 && i < layout.rows.length && placeKey(layout.rows.at(i)) === a.row) row = this.at.row;
        else {
          const found = layout.rows.indexOf(a.row);
          row = found >= 0 ? depth + found : -1;
        }
      }
      if (/^r\d+$/.test(a.column)) column = Number(a.column.slice(1)) < count ? Number(a.column.slice(1)) : -1;
      else {
        const c = this.at.column - count;
        if (c >= 0 && c < layout.columns.length && placeKey(layout.columns.at(c)) === a.column) column = this.at.column;
        else {
          const found = layout.columns.indexOf(a.column);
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
      row: row < depth ? `h${row}` : placeKey(layout.rows.at(row - depth)),
      column: column < count ? `r${column}` : placeKey(layout.columns.at(column - count)),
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
  private headerAt(row: number, column: number): { axis: 'row' | 'column'; cell: PivotWindowHeader } | null {
    const layout = this.layout!;
    const depth = layout.columnDepth;
    const count = this.headerWidths.length;
    if (row < depth && column >= count) {
      const c = column - count;
      const cell = layout.columns.headers(c, c + 1).find((h) => h.depth <= row && row < h.depth + h.depthSpan);
      return cell ? { axis: 'column', cell } : null;
    }
    if (row >= depth && column < count) {
      const i = row - depth;
      const cell = layout.rows.headers(i, i + 1).find((h) => h.depth <= column && column < h.depth + h.depthSpan);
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
      const key = this.headId(head.axis, head.cell);
      if (head.axis === 'column') return this.heads.get(key)?.part ?? null;
      for (const r of this.rows.values()) {
        const h = r.heads.get(key);
        if (h) return h.part;
      }
      return null;
    }
    if (row < depth) return this.corners.get(row < depth - 1 ? 'corner' : `title${column}`) ?? null;
    const line = layout.rows.at(row - depth);
    const column_ = layout.columns.at(column - count);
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
      const scale = this.across();
      const virtual = scale.virtualFromScroll(this.start);
      const to = scale.reveal(virtual, c);
      if (to !== virtual) place.start = scale.scrollFromVirtual(to);
    }
    if (place.top !== undefined || place.start !== undefined) scrollTo(this.viewport, place);
  }

  /** The corner and the column headers in the columns in view. */
  private placeHead(layout: PivotTable<T>) {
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
    const cells = layout.columns.headers(first, end);
    if (kept >= 0 && kept < layout.columns.length && (kept < first || kept >= end)) {
      const known = new Set(cells.map((c) => `${c.line}|${c.depth}`));
      cells.push(...layout.columns.headers(kept, kept + 1).filter((c) => !known.has(`${c.line}|${c.depth}`)));
    }
    for (const cell of cells) {
      // The part in view of a header over several columns, so its text shows; else the active column's.
      let from = Math.max(cell.line, first);
      let to = Math.min(cell.line + cell.span, end);
      if (from >= to && kept >= cell.line && kept < cell.line + cell.span) {
        from = kept;
        to = kept + 1;
      }
      if (from >= to) continue;
      const key = this.headId('column', cell);
      seen.add(key);
      let c = this.heads.get(key);
      if (!c) {
        c = this.headerCell(this.headRows[cell.depth], cell, 'column', `h${cell.depth}`, placeKey(layout.columns.at(cell.line)));
        this.heads.set(key, c);
      }
      order[cell.depth].push({ at: from, part: c.part });
      this.writeHeader(c, cell, 'column', texts);
      if (c.resize) shown(c.resize, cell.span === 1 && cell.depth + cell.depthSpan >= depth && this.host.resizable(this.dataColumn(cell.line)));
      css(c.part, 'grid-column', `${this.trackOf(from)} / span ${to - from}`);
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
      const made = part<HTMLDivElement>(this.headRows[row - 1], 'div', 'mx-pivot-grid__corner');
      made.attr.add({ tabindex: '-1' });
      made.motif.on('focus', () => this.took(`h${row - 1}`, `r${column - 1}`));
      // A title of the corner stands over a column of row headers: its end resizes that column.
      this.cornerParts.set(made, { label: part<HTMLSpanElement>(made, 'span', 'mx-pivot-grid__text'), resize: key === 'corner' ? null : this.resizeHandle(made, () => this.headerColumn(column - 1)) });
      this.corners.set(key, made);
      c = made;
    }
    const own = this.cornerParts.get(c)!;
    this.places.set(c, { row: `h${row - 1}`, column: `r${column - 1}`, text: value });
    text(own.label, value);
    if (own.resize) shown(own.resize, this.host.resizable(this.headerColumn(column - 1)));
    // A header names something; an empty corner is a plain cell.
    put(c, 'role', value ? 'columnheader' : 'gridcell');
    css(c, 'grid-row', `${row} / span ${rows}`);
    css(c, 'grid-column', `${column} / span ${columns}`);
    css(c, '--_at', `${this.atOf(column - 1)}px`);
    put(c, 'aria-colindex', String(column));
    return c;
  }

  private placeRows(layout: PivotTable<T>) {
    const geometry = this.geometry();
    css(this.body, 'block-size', `${geometry.spacerHeight}px`);
    // The rows are placed for a scroll the body can have: a row placed past its end would make the page longer, and the
    // scroll it allows would place it further still.
    const top = Math.max(0, Math.min(this.top, geometry.spacerHeight - geometry.viewport));
    const virtualTop = geometry.virtualFromScroll(top);
    const range = geometry.visibleRange(virtualTop);
    const first = Math.max(0, range.first - EXTRA_ROWS);
    const end = Math.min(layout.rows.length, range.end + EXTRA_ROWS);
    this.rowWindow = { first, end };
    const lines: number[] = [];
    for (let i = first; i < end; i++) lines.push(i);
    const kept = this.keptLine;
    const apart = kept >= 0 && kept < layout.rows.length && (kept < first || kept >= end);
    if (apart) lines.push(kept);
    // The row headers each line drawn draws: those that start on it, on the first one in view those that started above,
    // and on the active line apart from them those over it.
    const heads = new Map<number, PivotWindowHeader[]>();
    const add = (at: number, cell: PivotWindowHeader) => {
      const list = heads.get(at);
      if (list) list.push(cell);
      else heads.set(at, [cell]);
    };
    const cells = layout.rows.headers(first, end);
    const known = new Set(cells.map((c) => `${c.line}|${c.depth}`));
    for (const cell of cells) add(Math.max(cell.line, first), cell);
    if (apart) {
      for (const cell of layout.rows.headers(kept, kept + 1)) {
        add(kept, cell);
        if (!known.has(`${cell.line}|${cell.depth}`) && cell.line + cell.span > first && cell.line < end) add(Math.max(cell.line, first), cell);
      }
    }
    const seen = new Set<string>();
    for (const i of lines) {
      const line = layout.rows.at(i);
      const key = lineKey(line);
      seen.add(key);
      let row = this.rows.get(key);
      if (!row) {
        const p = part<HTMLDivElement>(this.body, 'div', 'mx-pivot-grid__row');
        p.attr.add({ role: 'row' });
        row = { part: p, line, index: i, heads: new Map(), cells: new Map() };
        this.rows.set(key, row);
      }
      row.line = line;
      row.index = i;
      put(row.part, 'data-kind', line.kind);
      put(row.part, 'aria-rowindex', String(layout.columnDepth + i + 1));
      css(row.part, 'transform', `translateY(${geometry.rowTop(i, top, virtualTop)}px)`);
      this.placeRowHeads(row, heads.get(i) ?? [], i, layout);
      this.placeCells(row, layout);
      // Its headers first, by level, then its cells by column: the order they show in.
      const order = [...row.heads.entries()].sort((a, b) => Number(a[0].split('|')[1]) - Number(b[0].split('|')[1])).map((e) => e[1].part as ComponentBase);
      for (const c of this.shownColumns().sort((a, b) => a - b)) {
        const cell = row.cells.get(lineKey(layout.columns.at(c)));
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

  private placeRowHeads(row: Row<T>, cells: readonly PivotWindowHeader[], at: number, layout: PivotTable<T>) {
    const texts = this.texts!;
    const seen = new Set<string>();
    for (const cell of cells) {
      const key = this.headId('row', cell);
      seen.add(key);
      let c = row.heads.get(key);
      if (!c) {
        c = this.headerCell(row.part, cell, 'row', placeKey(layout.rows.at(cell.line)), `r${cell.depth}`);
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

  private placeCells(row: Row<T>, layout: PivotTable<T>) {
    const texts = this.texts!;
    const count = this.headerWidths.length;
    const seen = new Set<string>();
    for (const c of this.shownColumns()) {
      const column = layout.columns.at(c);
      const key = lineKey(column);
      seen.add(key);
      const measure = layout.measureOf(row.line, column);
      const value = layout.value(row.line, column);
      // A value on its way shows nothing yet, and reads as loading.
      const ready = layout.ready(row.line, column);
      const shown = row.line.kind === 'header' || !ready ? '' : value === undefined ? this.host.emptyText() : texts.value(measure, value);
      let cell = row.cells.get(key);
      if (!cell) {
        cell = this.dataCell(row, column, measure, value, shown, layout);
        row.cells.set(key, cell);
      } else {
        this.writeCell(cell, row.line, column, measure, value, shown, layout);
      }
      cell.row = row.index;
      cell.column = c;
      cell.loading = !ready;
      mark(cell.part, 'data-loading', !ready);
      this.writeRange(cell);
      css(cell.part, 'grid-column', String(this.trackOf(c)));
      put(cell.part, 'aria-colindex', String(count + 1 + c));
      // A cell no row falls in reads as having no value, whatever `emptyText` shows.
      const read = value === undefined ? '' : shown;
      const waiting = row.line.kind === 'loading' || column.kind === 'loading';
      const label = waiting ? texts.loading() : this.host.cellLabel(this.pathText('row', row.line), this.pathText('column', column), layout.fields.data[measure] ? layout.fields.title(layout.fields.data[measure]) : '', ready ? read || texts.noValue() : texts.loading());
      put(cell.part, 'aria-label', row.line.kind === 'header' ? null : label);
    }
    for (const [key, cell] of row.cells) {
      if (!seen.has(key)) {
        removePart(cell.part);
        row.cells.delete(key);
      }
    }
  }

  private headerCell(parent: ComponentBase, cell: PivotWindowHeader, axis: 'row' | 'column', row: string, column: string): Head {
    const c = part<HTMLDivElement>(parent, 'div', 'mx-pivot-grid__header');
    c.attr.add({ role: axis === 'row' ? 'rowheader' : 'columnheader', tabindex: '-1' });
    put(c, 'data-axis', axis);
    c.motif.on('focus', () => this.took(row, column));
    this.places.set(c, { row, column });
    // A column header at the bottom over one column resizes it at its end (`placeHead` shows the place there): the column
    // of its line, wherever the line stands now.
    const resizeOf = () => (axis === 'column' ? this.resizeHandle(c, () => this.dataColumn(this.layout!.columns.indexOf(column))) : null);
    if (!this.toggles(axis, cell)) {
      const label = part<HTMLSpanElement>(c, 'span', 'mx-pivot-grid__text');
      return { part: c, toggle: null, label, resize: resizeOf() };
    }
    // The whole header opens its member, by the pointer anywhere on it and by Enter or Space (`key`).
    const toggle = part<HTMLSpanElement>(c, 'span', 'mx-pivot-grid__expand');
    glyphPart(toggle, 'chevron-end', 'mx-pivot-grid__expand-icon');
    const member = cell.member;
    mark(c, 'data-expandable', true);
    c.motif.on('click', () => {
      if (!this.suppressClick) this.host.toggle(axis, member);
    });
    return { part: c, toggle, label: part<HTMLSpanElement>(toggle, 'span', 'mx-pivot-grid__text'), resize: resizeOf() };
  }

  /** Whether the user opens and closes the member of a header: it opens, and its field allows it. */
  private toggles(axis: 'row' | 'column', cell: PivotWindowHeader): boolean {
    return cell.open !== null && this.host.canToggle(axis, cell.member);
  }

  /** What a header cell is kept by: its member and kind, and whether the user opens it (a header that becomes so is made again). */
  private headId(axis: 'row' | 'column', cell: PivotWindowHeader): string {
    return `${headKey(cell)}|${this.toggles(axis, cell) ? 'open' : 'fixed'}`;
  }

  /** The place at a cell's end where its column is resized by dragging; hidden until the column can be. */
  private resizeHandle(cell: Component<HTMLDivElement>, column: () => PivotGridColumn<T>): Component<HTMLSpanElement> {
    const handle = part<HTMLSpanElement>(cell, 'span', 'mx-pivot-grid__resize');
    handle.attr.add({ 'aria-hidden': 'true' });
    handle.motif.on('pointerdown', (_: unknown, e: PointerEvent) => this.pressResize(column(), cell, handle, e));
    // A press on it opens no member.
    handle.motif.on('click', (_: unknown, e: MouseEvent) => e.stopPropagation());
    shown(handle, false);
    return handle;
  }

  /** Drags a column's end: the column is as wide as the pointer makes it at once, and its width is kept once let go. */
  private pressResize(column: PivotGridColumn<T>, cell: ComponentBase, handle: ComponentBase, e: PointerEvent) {
    if (e.button !== 0 || !this.layout || !this.host.resizable(column)) return;
    e.stopPropagation();
    e.preventDefault();
    const start = this.widthOf(column);
    const min = this.host.minWidth();
    const rtl = isRtl(this.viewport);
    let width = start;
    mark(cell, 'data-resizing', true);
    holdText(cell, true);
    followPointer(
      handle,
      e,
      (dx) => {
        width = Math.max(min, Math.round(start + (rtl ? -dx : dx)));
        this.widen(column, width);
      },
      () => {
        mark(cell, 'data-resizing', false);
        holdText(cell, false);
        this.suppressClick = true;
        setTimeout(() => (this.suppressClick = false));
        if (width !== start) this.host.resized(column, width);
      },
    );
  }

  private writeHeader(c: Head, cell: PivotWindowHeader, axis: 'row' | 'column', texts: PivotTexts<T>) {
    put(c.part, 'data-kind', cell.kind);
    text(c.label, this.headerText(cell, axis, texts));
    // A member not read yet shows nothing, and reads as loading.
    put(c.part, 'aria-label', cell.kind === 'loading' ? texts.loading() : null);
    put(c.part, 'aria-expanded', c.toggle ? String(cell.open === true) : null);
  }

  /** What a header shows: its data field's title, its member's total, or its member. */
  private headerText(cell: PivotWindowHeader, axis: 'row' | 'column', texts = this.texts!): string {
    const layout = this.layout!;
    if (cell.kind === 'measure') return layout.fields.title(layout.fields.data[cell.measure]);
    if (cell.kind === 'loading') return '';
    return cell.kind === 'total' ? texts.total(axis, cell.member) : texts.member(axis, cell.member);
  }

  /** A line as it is read out: the members from the top down ("East › Ankara"), a total, or the grand total. */
  private pathText(axis: 'row' | 'column', line: PivotWindowLine): string {
    const texts = this.texts!;
    const path = line.member.path;
    if (!path.length) return texts.member(axis, line.member);
    const levels = axis === 'row' ? this.layout!.fields.rows : this.layout!.fields.columns;
    const parts = path.map((key, i) => texts.key(levels[i], key));
    if (line.kind === 'total') parts[parts.length - 1] = texts.total(axis, line.member);
    return parts.join(' › ');
  }

  private context(line: PivotWindowLine, column: PivotWindowLine, measure: number, value: unknown, shown: string, layout: PivotTable<T>): Context<T> {
    return {
      rowPath: line.member.path,
      columnPath: column.member.path,
      rowKind: line.kind === 'header' || line.kind === 'loading' ? 'member' : line.kind,
      columnKind: column.kind === 'header' || column.kind === 'loading' ? 'member' : column.kind,
      dataField: layout.fields.data[measure],
      value,
      text: shown,
    };
  }

  private dataCell(row: Row<T>, column: PivotWindowLine, measure: number, value: unknown, shown: string, layout: PivotTable<T>): Cell<T> {
    const p = part<HTMLDivElement>(row.part, 'div', 'mx-pivot-grid__cell');
    p.attr.add({ role: 'gridcell', tabindex: '-1' });
    const at = { row: placeKey(row.line), column: placeKey(column) };
    p.motif.on('focus', () => this.took(at.row, at.column));
    const template = this.host.cellTemplate();
    const ctx = template ? reactive(this.context(row.line, column, measure, value, shown, layout)) : this.context(row.line, column, measure, value, shown, layout);
    const cell: Cell<T> = { part: p, ctx, content: null, className: '', row: row.index, column: 0, loading: false };
    this.places.set(p, { ...at, cell });
    p.motif.on('pointerdown', (_: unknown, e: PointerEvent) => this.pressCell(cell, e));
    if (template) {
      const content = template(ctx);
      if (content && typeof content === 'object' && 'element' in (content as object)) {
        cell.content = content as ComponentBase;
        p.controls.add(cell.content);
      } else if (content !== undefined && content !== null) text(p, String(content));
    } else {
      text(p, shown);
    }
    p.motif.on('click', (_: unknown, e: MouseEvent) => {
      if (!cell.loading) this.host.cellClick(cell.ctx, e);
    });
    // A double click drills into the cell: it selects no text of it.
    p.motif.on('mousedown', (_: unknown, e: MouseEvent) => {
      if (e.detail > 1) e.preventDefault();
    });
    p.motif.on('dblclick', (_: unknown, e: MouseEvent) => {
      // A tree's heading line has no cell of its own to drill into.
      const line = this.layout?.rows.at(cell.row);
      if (!cell.loading && line && line.kind !== 'header') this.host.cellDblClick(cell.ctx, e);
    });
    this.writeKind(cell, row.line, column);
    this.writeClass(cell);
    return cell;
  }

  private writeCell(cell: Cell<T>, line: PivotWindowLine, column: PivotWindowLine, measure: number, value: unknown, shown: string, layout: PivotTable<T>) {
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

  private writeKind(cell: Cell<T>, line: PivotWindowLine, column: PivotWindowLine) {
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
