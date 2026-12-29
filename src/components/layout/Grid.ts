import type { Bind, ComponentBase, IBaseProp } from '@motifx/core';
import { Control } from '../../core/control';
import { measure, onLayout, styleOf } from '../../core/measure';
import { css, mark, put } from '../../core/part-writes';
import { BreakpointFollow, isPerBreakpoint, type Breakpoint, type Responsive } from '../../core/responsive';
import { ChildSettings } from './ChildSettings';
import type { GridCell } from './grid-cell';
import type { GridFlow } from './grid-flow';
import type { GridJustify } from './grid-justify';
import type { GridProps } from './grid-props';
import type { GridTracks } from './grid-tracks';
import type { LayoutAlign } from './layout-align';
import type { LayoutSpace } from './layout-space';
import { setPadding } from './set-padding';
import { setSpace } from './set-space';
import { trackCount, trackList } from './track-list';

const OWN = ['rows', 'columns', 'gap', 'rowGap', 'columnGap', 'padding', 'autoRows', 'autoColumns', 'flow', 'align', 'justify', 'inline'] as const;

const CELL = ['row', 'column', 'rowSpan', 'columnSpan'] as const;

const PLACEMENT = ['grid-row-start', 'grid-row-end', 'grid-column-start', 'grid-column-end'];

const CHILDREN = Symbol('mx.grid');

const BREAKPOINTS = Symbol('mx.grid.breakpoints');

const LIMIT = Symbol('mx.grid.limit');

/** The props that say how many columns there are, and whether more are made as needed. */
const COLUMNS: readonly string[] = ['columns', 'autoColumns', 'flow'];

/** The columns a child can span at most. */
interface Limit {
  /** How many `columns` gives: `0` for as many as fit, `Infinity` for no limit. */
  count: number;
  /** As many as fit, measured; `0` until it is, while no child spans several. */
  fit: number;
  /** The width `fit` was measured at. */
  width: number;
  followed: boolean;
}

/** How each prop that takes values per breakpoint is written, from its value at the grid's breakpoint now. */
const DRAWS = {
  rows: (grid: Grid, rows: unknown) => css(grid, 'grid-template-rows', trackList(rows as GridTracks | undefined)),
  columns: (grid: Grid, columns: unknown) => css(grid, 'grid-template-columns', trackList(columns as GridTracks | undefined)),
  // A number here is a size, not a count.
  autoRows: (grid: Grid, rows: unknown) => css(grid, 'grid-auto-rows', trackList(typeof rows === 'number' ? [rows] : (rows as string | undefined))),
  autoColumns: (grid: Grid, columns: unknown) => css(grid, 'grid-auto-columns', trackList(typeof columns === 'number' ? [columns] : (columns as string | undefined))),
  gap: (grid: Grid, gap: unknown) => setSpace(grid, '--_gap', gap as LayoutSpace | undefined),
  rowGap: (grid: Grid, gap: unknown) => setSpace(grid, '--_row-gap', gap as LayoutSpace | undefined),
  columnGap: (grid: Grid, gap: unknown) => setSpace(grid, '--_column-gap', gap as LayoutSpace | undefined),
  padding: (grid: Grid, padding: unknown) => setPadding(grid, padding as LayoutSpace | undefined),
  flow: (grid: Grid, flow: unknown) => css(grid, 'grid-auto-flow', (flow as GridFlow | undefined) ?? ''),
  align: (grid: Grid, align: unknown) => put(grid, 'data-align', (align as LayoutAlign | undefined) ?? 'stretch'),
  justify: (grid: Grid, justify: unknown) => put(grid, 'data-justify', (justify as GridJustify | undefined) ?? 'stretch'),
};

const RESPONSIVE = Object.keys(DRAWS) as (keyof typeof DRAWS)[];

/** A line for CSS: a number as it is, a string passed through. */
function line(value: unknown): string {
  return typeof value === 'number' || typeof value === 'string' ? String(value) : '';
}

function span(value: unknown): string {
  const n = Number(value);
  return n > 1 ? `span ${Math.floor(n)}` : '';
}

/**
 * Rows and columns defined up front, in a CSS-like form (`columns="auto 1fr 2fr 120"`). Children fill
 * the cells in order, or declare their position in their own props: `row`, `column`, `rowSpan` and
 * `columnSpan`, counted from 1. With `columns` given, a child spans no more of them than there are. Every prop but `inline`, and every cell, also takes values per breakpoint of the
 * room the grid is laid out in (`columns={{ xs: 1, md: '240 1fr' }}`).
 *
 * @example
 * <Grid columns="auto 1fr" gap="sm">
 *   <TextBox label="Name" column={2} />
 *   <TextBox label="Notes" column={1} columnSpan={2} />
 * </Grid>
 *
 * const grid = new Grid({ columns: 3 });
 * grid.controls.add(new Button({ text: 'Wide', columnSpan: 2 }));
 */
export class Grid extends Control<HTMLDivElement, GridProps> {
  constructor(props?: IBaseProp<GridProps>) {
    super('div', props);
    const own = (this.props ?? {}) as GridProps;
    this.class.add('mx-grid');
    for (const name of RESPONSIVE) {
      this.observeProperty(name, (value) => {
        DRAWS[name](this, this.at(value));
        if (COLUMNS.includes(name)) this.limitSpans();
      });
    }
    this.observeProperty<boolean>('inline', (inline) => mark(this, 'data-inline', !!inline));
    for (const name of OWN) if (own[name] !== undefined) this.bindProperty(name, own[name]);
    void this.settings;
    if (this.childs?.length) this.controls.add(...this.childs);
  }

  get rows(): Responsive<GridTracks> | undefined {
    return this.getProperty<Responsive<GridTracks> | undefined>('rows');
  }
  set rows(value: Bind<Responsive<GridTracks> | undefined>) {
    this.assignProperty('rows', value);
  }
  get columns(): Responsive<GridTracks> | undefined {
    return this.getProperty<Responsive<GridTracks> | undefined>('columns');
  }
  set columns(value: Bind<Responsive<GridTracks> | undefined>) {
    this.assignProperty('columns', value);
  }
  get gap(): Responsive<LayoutSpace> | undefined {
    return this.getProperty<Responsive<LayoutSpace> | undefined>('gap');
  }
  set gap(value: Bind<Responsive<LayoutSpace> | undefined>) {
    this.assignProperty('gap', value);
  }
  get rowGap(): Responsive<LayoutSpace> | undefined {
    return this.getProperty<Responsive<LayoutSpace> | undefined>('rowGap');
  }
  set rowGap(value: Bind<Responsive<LayoutSpace> | undefined>) {
    this.assignProperty('rowGap', value);
  }
  get columnGap(): Responsive<LayoutSpace> | undefined {
    return this.getProperty<Responsive<LayoutSpace> | undefined>('columnGap');
  }
  set columnGap(value: Bind<Responsive<LayoutSpace> | undefined>) {
    this.assignProperty('columnGap', value);
  }
  get padding(): Responsive<LayoutSpace> | undefined {
    return this.getProperty<Responsive<LayoutSpace> | undefined>('padding');
  }
  set padding(value: Bind<Responsive<LayoutSpace> | undefined>) {
    this.assignProperty('padding', value);
  }
  get autoRows(): Responsive<number | string> | undefined {
    return this.getProperty<Responsive<number | string> | undefined>('autoRows');
  }
  set autoRows(value: Bind<Responsive<number | string> | undefined>) {
    this.assignProperty('autoRows', value);
  }
  get autoColumns(): Responsive<number | string> | undefined {
    return this.getProperty<Responsive<number | string> | undefined>('autoColumns');
  }
  set autoColumns(value: Bind<Responsive<number | string> | undefined>) {
    this.assignProperty('autoColumns', value);
  }
  get flow(): Responsive<GridFlow> {
    return this.getProperty<Responsive<GridFlow> | undefined>('flow') ?? 'row';
  }
  set flow(value: Bind<Responsive<GridFlow>>) {
    this.assignProperty('flow', value);
  }
  get align(): Responsive<LayoutAlign> {
    return this.getProperty<Responsive<LayoutAlign> | undefined>('align') ?? 'stretch';
  }
  set align(value: Bind<Responsive<LayoutAlign>>) {
    this.assignProperty('align', value);
  }
  get justify(): Responsive<GridJustify> {
    return this.getProperty<Responsive<GridJustify> | undefined>('justify') ?? 'stretch';
  }
  set justify(value: Bind<Responsive<GridJustify>>) {
    this.assignProperty('justify', value);
  }
  get inline(): boolean {
    return !!this.getProperty<boolean>('inline');
  }
  set inline(value: Bind<boolean>) {
    this.assignProperty('inline', value, Boolean);
  }

  /**
   * The breakpoint of the room the grid is laid out in, by which its values per breakpoint are picked. Reactive.
   */
  get breakpoint(): Breakpoint {
    return this.breakpoints.breakpoint;
  }

  /** The cell of a child, from its props or as set with {@link setCell}. */
  cellOf(child: ComponentBase): GridCell {
    const cell: Record<string, unknown> = {};
    for (const name of CELL) {
      const value = this.settings.get(child, name);
      if (value !== undefined) cell[name] = value;
    }
    return cell as GridCell;
  }

  /** Places a child programmatically. Each field is a value or a tracked function, and omitted fields do not change. */
  setCell(child: ComponentBase, cell: GridCell): void {
    for (const name of CELL) if (cell[name] !== undefined) this.settings.set(child, name, cell[name]);
  }

  private get settings(): ChildSettings {
    const self = this as unknown as { [CHILDREN]?: ChildSettings };
    if (self[CHILDREN]) return self[CHILDREN];
    self[CHILDREN] = new ChildSettings(this, CELL, {
      changed: (child) => this.placeChild(child),
      left: (child) => {
        for (const name of PLACEMENT) css(child, name, '');
      },
    });
    return self[CHILDREN].addPresent();
  }

  private placeChild(child: ComponentBase): void {
    const get = (name: string) => this.at(this.settings.get(child, name));
    css(child, 'grid-row-start', line(get('row')));
    css(child, 'grid-row-end', span(get('rowSpan')));
    css(child, 'grid-column-start', line(get('column')));
    css(child, 'grid-column-end', span(this.spanIn(Number(get('columnSpan')), get('column'))));
  }

  private get limit(): Limit {
    const self = this as unknown as { [LIMIT]?: Limit };
    return (self[LIMIT] ??= { count: Infinity, fit: 0, width: -1, followed: false });
  }

  /**
   * The columns a child takes of the `wanted` ones: no more than there are from its place on. One more would be added
   * to the grid, narrow or without any width, and the children after it would stand in it.
   */
  private spanIn(wanted: number, column: unknown): number {
    const { count, fit } = this.limit;
    if (!(wanted > 1) || count === Infinity) return wanted;
    if (count === 0) this.followFit();
    const most = count || fit;
    if (!most) return 1;
    if (column === undefined || column === null || column === '') return Math.min(wanted, most);
    const at = Number(column);
    return at >= 1 && at <= most ? Math.min(wanted, most - at + 1) : wanted;
  }

  /** The columns changed: the limit again, and the children that span several placed by it. */
  private limitSpans(): void {
    const { limit } = this;
    const now = (name: string) => this.at(this.peekProperty<Responsive<unknown> | undefined>(name));
    const columns = now('columns') as GridTracks | undefined;
    // With a size for them, or filled column by column, more columns are asked for.
    const more = now('autoColumns') !== undefined || String(now('flow') ?? '').startsWith('column');
    limit.count = more ? Infinity : trackCount(trackList(columns));
    if (limit.count === 0 && limit.followed) this.measureFit();
    else this.placeSpans();
  }

  private placeSpans(): void {
    if (!(this as unknown as { [CHILDREN]?: ChildSettings })[CHILDREN]) return;
    for (const child of this.settings.children) if (this.settings.get(child, 'columnSpan') !== undefined) this.placeChild(child);
  }

  /** Columns as many as fit: counted once it is laid out, and again at another width or look. */
  private followFit(): void {
    const { limit } = this;
    if (limit.followed) return;
    limit.followed = true;
    onLayout(this, 'size', (size) => {
      if (Math.abs(size.width - limit.width) < 0.5) return;
      limit.width = size.width;
      this.measureFit();
    });
    onLayout(this, 'look', () => this.measureFit());
    measure(this, this.readFit, this.tookFit);
  }

  private measureFit(): void {
    if (this.limit.count !== 0) return;
    // With nothing over the edge the columns laid out are those that fit.
    this.limit.fit = 0;
    this.placeSpans();
    measure(this, this.readFit, this.tookFit);
  }

  private readonly readFit = (): string => styleOf(this, ['grid-template-columns'])['grid-template-columns'];

  private readonly tookFit = (tracks: string): void => {
    // Not laid out, it is the text as written.
    if (this.limit.count !== 0 || !tracks || tracks.includes('(')) return;
    const fit = trackCount(tracks);
    if (!Number.isFinite(fit) || fit === this.limit.fit) return;
    this.limit.fit = fit;
    this.placeSpans();
  };

  /** A value at the grid's breakpoint now: one per breakpoint starts following its width. */
  private at<T>(value: Responsive<T> | undefined): T | undefined {
    return isPerBreakpoint(value) ? this.breakpoints.pick(value) : value;
  }

  private get breakpoints(): BreakpointFollow {
    const self = this as unknown as { [BREAKPOINTS]?: BreakpointFollow };
    return (self[BREAKPOINTS] ??= new BreakpointFollow(this, () => this.redraw()));
  }

  /** The breakpoint changed: every value given per breakpoint again. */
  private redraw(): void {
    for (const name of RESPONSIVE) {
      const value = this.peekProperty(name);
      if (isPerBreakpoint(value)) DRAWS[name](this, this.at(value));
    }
    this.limitSpans();
    for (const child of this.settings.children) this.placeChild(child);
  }
}
