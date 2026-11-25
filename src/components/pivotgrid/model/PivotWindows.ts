import { errorHandler } from '@motifx/core';
import type { data } from '@motifx-community/data';
import { PivotAxisWindow, type PivotWindowLevel } from './PivotAxisWindow';
import { type PivotCellRunning, PivotCellWindow } from './PivotCellWindow';
import { computes } from './PivotDisplay';
import type { PivotExpansion } from './PivotExpansion';
import type { PivotAxisLevel, PivotFields } from './PivotFields';
import type { PivotLayoutOptions } from './PivotLayout';
import { PivotWindowTable } from './PivotTable';

type Axis = 'row' | 'column';
type Range = { first: number; end: number };

/** The fields development heard of: their own order is not used when they are read in parts. */
const unordered = new Set<string>();

/** How a pivot read in parts reads: its parts' sizes, and how long a jump waits for the scroll to stop. */
export interface PivotWindowsOptions {
  rowBlock: number;
  columnBlock: number;
  cacheBlocks: number;
  scrollStopMs: number;
}

/**
 * A pivot read in parts from a source that computes them: its two axes and its values, read as the view reaches them.
 * The table it gives is made anew each time an axis changes how its lines stand; the values read stay through a new
 * layout of the same fields (a member opened, the totals moved) and go with a new source query or new fields.
 */
export class PivotWindows<T> {
  readonly cells: PivotCellWindow;
  private rows: PivotAxisWindow<T>;
  private columns: PivotAxisWindow<T>;
  private drawn: PivotWindowTable<T> | null = null;
  private last: { rows: Range; columns: Range } | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** The copies and exports reading their cells now: what they read is not let go of. */
  private copying = 0;
  /** Counts the members opened and closed: an export reading the whole table stops at one. */
  private opened = 0;
  private disposed = false;
  /** How each level of an axis is ordered by a data field; `null` for its own order. */
  private readonly orders: Record<Axis, (data.PivotSummarySort<T> | null)[]> = { row: [], column: [] };
  /** The running totals the data fields show, by data field. */
  private readonly runs = new Map<number, PivotCellRunning>();
  /** Some data field works out what it shows from other cells. */
  private readonly displays: boolean;
  /** What display calculations read beside a member on each axis: the siblings next to it, its parent. */
  private readonly beside: Record<Axis, { siblings: boolean; parent: boolean }>;

  constructor(
    private readonly source: data.DataSource<T, any>,
    private readonly fields: PivotFields<T>,
    private readonly expansion: PivotExpansion,
    private readonly layout: PivotLayoutOptions,
    private readonly options: PivotWindowsOptions,
    cells?: PivotCellWindow,
  ) {
    const base = { filter: fields.filter(), keep: fields.keep(), measures: fields.options(true, true).measures ?? [] };
    this.cells =
      cells ??
      new PivotCellWindow((rowPaths, columnPaths, running, signal) =>
        source.loadPivotCells({ ...base, rows: this.dataLevels('row'), columns: this.dataLevels('column'), rowPaths, columnPaths, ...(running.length ? { running } : {}), signal }),
      );
    this.rows = this.axis('row');
    this.columns = this.axis('column');
    this.displays = fields.data.some((f) => computes(f));
    const besides = (axis: Axis) => ({
      siblings: fields.data.some((f) => !!f.calculateSummaryValue || ((f.summaryDisplayMode ?? 'value').endsWith('Variation') && (f.displayAlong ?? 'column') === axis)),
      parent: fields.data.some((f) => !!f.calculateSummaryValue || f.summaryDisplayMode === (axis === 'row' ? 'percentOfRowParent' : 'percentOfColumnParent')),
    });
    this.beside = { row: besides('row'), column: besides('column') };
    fields.data.forEach((field, measure) => {
      const along = field.runningTotal;
      if (!along) return;
      const orders = this.orders[along];
      this.runs.set(measure, { key: `${measure}|${along}|${JSON.stringify(orders)}`, total: { measure, axis: along === 'row' ? 'rows' : 'columns', orders } });
    });
  }

  /** Reads where the open members stand on both axes. */
  async prepare(): Promise<void> {
    await Promise.all([this.rows.prepare(), this.columns.prepare()]);
    this.drawn = null;
  }

  /** The table as it stands now. */
  table(): PivotWindowTable<T> {
    this.drawn ??= new PivotWindowTable(this.fields, this.layout, this.rows, this.columns, this.cells, (axis, rowPath, columnPath, measure) => {
      // Siblings in an order of the pivot's own are all known: they are added up here.
      if ((axis === 'row' ? this.rows : this.columns).orderedHere(axis === 'row' ? rowPath : columnPath)) return 'here';
      const run = this.runs.get(measure);
      return run ? this.cells.running(run.key, rowPath, columnPath) : 'here';
    });
    return this.drawn;
  }

  /**
   * The view shows these lines: the parts of lines they and half a part past each edge reach are read, a part at a time,
   * then their values. A move of more than a part waits until the scroll stops, so the parts passed over are not read,
   * and lets go of what was on its way. `came` is told when something came; `failed` when reading failed.
   */
  view(rows: Range, columns: Range, pinned: { rows: readonly string[]; columns: readonly string[] }, came: () => void, failed: (error: unknown) => void) {
    clearTimeout(this.timer);
    const last = this.last;
    const jump = !!last && (Math.abs(rows.first - last.rows.first) > this.options.rowBlock || Math.abs(columns.first - last.columns.first) > this.options.columnBlock);
    const run = () => {
      if (this.disposed) return;
      if (jump && !this.copying) {
        this.rows.drop();
        this.columns.drop();
        this.cells.drop();
      }
      this.last = { rows, columns };
      this.rows.pin(pinned.rows);
      this.columns.pin(pinned.columns);
      this.read(rows, columns).then(
        (any) => {
          if (any && !this.disposed) came();
        },
        (error: unknown) => {
          if (!this.disposed) failed(error);
        },
      );
    };
    if (jump) this.timer = setTimeout(run, this.options.scrollStopMs);
    else run();
  }

  /**
   * Reads every line and value of these rectangles of lines (`top` to `bottom`, `start` to `end`, both in): what Ctrl+C
   * copies. The parts read stay until then, whatever `cacheBlocks` says.
   */
  async readRects(rects: readonly { top: number; bottom: number; start: number; end: number }[]): Promise<void> {
    this.copying++;
    this.rows.hold(true);
    this.columns.hold(true);
    try {
      for (const r of rects) {
        await Promise.all([this.rows.want(r.top, r.bottom + 1), this.columns.want(r.start, r.end + 1)]);
        await this.values({ first: r.top, end: r.bottom + 1 }, { first: r.start, end: r.end + 1 });
      }
    } finally {
      this.copying--;
      this.rows.hold(false);
      this.columns.hold(false);
    }
  }

  /**
   * Every member of a level of an axis, in the axis's order, with their values where they cross these members of the
   * other axis read into `cells`: what a chart of the level draws. The children are read whole, level by level.
   */
  async levelMembers(axis: Axis, level: number, others: readonly (readonly unknown[])[]): Promise<data.PivotMember[]> {
    const fields = this.fields;
    const levels = this.dataLevels(axis);
    const window = axis === 'row' ? this.rows : this.columns;
    let members: data.PivotMember[] = [];
    let parents: (readonly unknown[])[] = [[]];
    for (let depth = 0; depth <= level && depth < levels.length && parents.length && !this.disposed; depth++) {
      const r = await this.source.loadPivotMembers({ filter: fields.filter(), keep: fields.keep(), measures: fields.options(true, true).measures ?? [], levels: levels.slice(0, depth + 1), slices: parents.map((parent) => ({ parent })), sortBySummary: this.orders[axis][depth] ?? undefined, ...this.nonEmpty(axis) });
      const order = window.orderOf(depth);
      members = r.slices.flatMap((slice) => (order ? [...slice.members].sort(order) : slice.members)).map((m) => ({ key: m.key, path: m.path, count: m.count }));
      parents = members.map((m) => m.path);
    }
    // With the grand total, which a chart may draw after them.
    const own = [...parents, []];
    if (members.length && others.length && !this.disposed) await (axis === 'row' ? this.cells.want(own, others) : this.cells.want(others, own));
    return members;
  }

  /**
   * Reads the whole table for an export: every column line first, kept until the end (`columnsRead` is told then), then
   * the rows a run at a time with their values, a run as many rows as `cells` allows across every column; `take` writes
   * each run before the next one is read, a run's lines kept until then whatever `cacheBlocks` says and let go of after.
   * `progress` is told the rows read of all. Stops with an `AbortError` at `signal`, and where the windows are let go of
   * or a member opens or closes meanwhile.
   */
  async readAll(take: (first: number, end: number) => void, columnsRead: () => void, progress: (loaded: number, total: number) => void, signal: AbortSignal, cells: number): Promise<void> {
    const opened = this.opened;
    const check = () => {
      signal.throwIfAborted();
      if (this.disposed || this.opened !== opened) throw new DOMException('The pivot changed while it was exported.', 'AbortError');
    };
    this.copying++;
    this.columns.hold(true);
    try {
      // What the view reads meanwhile is passed over by `want`: it is waited for.
      const columns = this.columns.length;
      await this.columns.want(0, columns);
      await this.columns.idle();
      check();
      columnsRead();
      const total = this.rows.length;
      const run = Math.max(1, Math.floor(cells / Math.max(1, columns)));
      progress(0, total);
      // A run's lines, kept until the run is written.
      const read = (first: number) => {
        this.rows.hold(true);
        const lines = this.rows.want(first, Math.min(total, first + run)).then(() => this.rows.idle());
        lines.catch(() => undefined);
        return lines;
      };
      let ahead: Promise<void> | null = total ? read(0) : null;
      try {
        for (let first = 0; first < total; first += run) {
          const end = Math.min(total, first + run);
          const lines = ahead;
          ahead = null;
          try {
            await lines;
            check();
            // Read again once the reads on their way came: the siblings they brought have values to read as well.
            await this.values({ first, end }, { first: 0, end: columns });
            await Promise.all([this.rows.idle(), this.columns.idle(), this.cells.idle()]);
            check();
            await this.values({ first, end }, { first: 0, end: columns });
            await this.cells.idle();
            check();
            // The next run's lines are read while this one is written.
            if (end < total) ahead = read(end);
            take(first, end);
          } finally {
            this.rows.hold(false);
          }
          progress(end, total);
        }
      } finally {
        // A next run read and never written.
        if (ahead) this.rows.hold(false);
      }
    } finally {
      this.copying--;
      this.columns.hold(false);
    }
  }

  /** Opens or closes a member; the table is made anew. */
  async setOpen(axis: Axis, path: readonly unknown[], open: boolean): Promise<void> {
    this.opened++;
    await (axis === 'row' ? this.rows : this.columns).setOpen(path, open);
    this.drawn = null;
  }

  dispose() {
    this.disposed = true;
    clearTimeout(this.timer);
    this.rows.dispose();
    this.columns.dispose();
  }

  /**
   * Reads the parts of the lines in view and then their values; whether this call read anything. A part another call
   * has on its way is drawn when that one ends: telling it here as well would draw again and again, never letting it end.
   */
  private async read(rows: Range, columns: Range): Promise<boolean> {
    const rowLines = reach(rows, this.options.rowBlock);
    const columnLines = reach(columns, this.options.columnBlock);
    const [rowParts, columnParts] = await Promise.all([this.rows.want(rowLines.first, rowLines.end), this.columns.want(columnLines.first, columnLines.end)]);
    if (this.disposed) return false;
    const values = await this.values(rowLines, columnLines);
    return rowParts || columnParts || values;
  }

  /**
   * Reads the values of the lines read in two ranges, with what display calculations need of them: the parts of the
   * siblings before and after, then the values where the members, their parents, those siblings and the grand totals
   * cross, with the running totals. Whether it read any.
   */
  private async values(rowLines: Range, columnLines: Range): Promise<boolean> {
    let rowPaths = this.paths(this.rows, rowLines);
    let columnPaths = this.paths(this.columns, columnLines);
    let near = false;
    if (this.displays) {
      const [rows, columns] = await Promise.all([this.beside.row.siblings ? this.rows.wantSiblings(rowPaths) : false, this.beside.column.siblings ? this.columns.wantSiblings(columnPaths) : false]);
      if (this.disposed) return false;
      near = rows || columns;
      rowPaths = this.around('row', rowPaths);
      columnPaths = this.around('column', columnPaths);
    }
    const values = rowPaths.length && columnPaths.length ? await this.cells.want(rowPaths, columnPaths, [...this.runs.values()]) : false;
    return near || values;
  }

  /**
   * Members with what display calculations read beside them: the grand total, each one's parent and the siblings just
   * before and after it where a calculation reads them, and where a running total is added up here, every sibling before it.
   */
  private around(axis: Axis, paths: readonly (readonly unknown[])[]): (readonly unknown[])[] {
    const window = axis === 'row' ? this.rows : this.columns;
    const { siblings: near, parent } = this.beside[axis];
    const here = this.fields.data.some((f) => f.runningTotal === axis);
    const seen = new Map<string, readonly unknown[]>([['[]', []]]);
    const add = (path: readonly unknown[] | undefined) => path && seen.set(JSON.stringify(path), path);
    for (const path of paths) {
      add(path);
      if (!path.length) continue;
      if (parent) add(path.slice(0, -1));
      const all = here && window.orderedHere(path);
      if (!near && !all) continue;
      const siblings = window.siblings(path);
      if (!siblings) continue;
      const first = all ? 0 : siblings.index - 1;
      const last = near ? siblings.index + 1 : siblings.index;
      for (let i = Math.max(0, first); i <= Math.min(siblings.count - 1, last); i++) add(siblings.at(i));
    }
    return [...seen.values()];
  }

  /** The members of the lines read in a range whose values are wanted: members, totals and the grand total. */
  private paths(window: PivotAxisWindow<T>, range: Range): (readonly unknown[])[] {
    const seen = new Map<string, readonly unknown[]>();
    for (const line of window.lines(range.first, range.end)) {
      if (line.kind === 'loading' || line.kind === 'header') continue;
      seen.set(JSON.stringify(line.member.path), line.member.path);
    }
    return [...seen.values()];
  }

  /** What the data layer is asked for the members of an axis that leaves out the empty ones (`showEmpty…: false`). */
  private nonEmpty(axis: Axis): { nonEmpty?: true } {
    return (axis === 'row' ? this.layout.showEmptyRows : this.layout.showEmptyColumns) === false ? { nonEmpty: true } : {};
  }

  private axis(axis: Axis): PivotAxisWindow<T> {
    const fields = this.fields;
    const levels = axis === 'row' ? fields.rows : fields.columns;
    const o = this.layout;
    const here = fields.data.length > 1 && o.dataFieldArea === axis;
    const totals = axis === 'row' ? o.showRowTotals : o.showColumnTotals;
    const own = levels.map((l, i) => this.level(axis, l, i, totals));
    this.orders[axis] = own.map((l) => l.summary ?? null);
    return new PivotAxisWindow<T>(
      {
        levels: own,
        unit: here ? fields.data.length : 1,
        prior: o.showTotalsPrior === 'both' || o.showTotalsPrior === (axis === 'row' ? 'rows' : 'columns'),
        tree: axis === 'row' && o.rowHeaderLayout === 'tree',
        grand: (axis === 'row' ? o.showRowGrandTotals : o.showColumnGrandTotals) || !levels.length,
        block: axis === 'row' ? this.options.rowBlock : this.options.columnBlock,
        cacheBlocks: this.options.cacheBlocks,
        explicit: this.expansion.explicit(axis),
        emptyParents: !!this.nonEmpty(axis).nonEmpty && fields.data.some((f) => f.summaryType === 'custom'),
        counts: !!this.source.adapter.capabilities.pivotBlocks,
      },
      {
        members: (levelsAsked, slices, more, signal) => this.source.loadPivotMembers({ filter: fields.filter(), keep: fields.keep(), measures: fields.options(true, true).measures ?? [], levels: levelsAsked, slices, ...more, ...this.nonEmpty(axis), signal }),
        counts: (levelsAsked, paths, signal) =>
          this.source.loadPivotCounts({ filter: fields.filter(), keep: fields.keep(), levels: levelsAsked, paths, ...(this.nonEmpty(axis).nonEmpty ? { measures: fields.options(true, true).measures ?? [], nonEmpty: true } : {}), signal }),
        blocks: (levelsAsked, parents, size, depth, more, signal) =>
          this.source.loadPivotBlocks({ filter: fields.filter(), keep: fields.keep(), measures: fields.options(true, true).measures ?? [], levels: levelsAsked, parents, size, depth, ...more, ...this.nonEmpty(axis), signal }),
      },
      // A member's own values at the other axis's total come with it.
      (path, values) => (axis === 'row' ? this.cells.seed(path, [], values) : this.cells.seed([], path, values)),
    );
  }

  /**
   * A level as its axis window reads it: ordered on the data layer, by a data field or by its values; with totals where
   * the field shows them; open as the expansion opens its members.
   */
  private level(axis: Axis, l: PivotAxisLevel<T>, at: number, totals: boolean): PivotWindowLevel<T> {
    const fields = this.fields;
    const field = l.field;
    const levels = axis === 'row' ? fields.rows : fields.columns;
    const by = fields.dataIndex(field.sortBySummaryField);
    const out: { -readonly [K in keyof PivotWindowLevel<T>]: PivotWindowLevel<T>[K] } = {
      level: fields.level(l),
      totals: totals && field.showTotals !== false,
      open: this.expansion.levelOpen(axis, at, levels),
    };
    if (by >= 0) {
      out.summary = { measure: by, levels: this.dataLevels(axis === 'row' ? 'column' : 'row'), path: [...(field.sortBySummaryPath ?? [])] };
      return out;
    }
    // An order of the browser's own would need every member of each parent first: read in parts, the members come in the
    // server's order (by their values) and development hears of it once.
    if ((field.compare || field.sortBy === 'text') && errorHandler.isDevelopment()) {
      const name = fields.title(field);
      if (!unordered.has(name)) {
        unordered.add(name);
        errorHandler.reportSuppressed('PivotGrid', new Error(`PivotGrid: the field "${name}" is read in parts, so its members come in the server's order by their values, not by ${field.compare ? 'compare' : 'their texts'}.`));
      }
    }
    return out;
  }

  private dataLevels(axis: Axis): data.PivotLevel<T>[] {
    return (axis === 'row' ? this.fields.rows : this.fields.columns).map((l) => this.fields.level(l));
  }
}

/**
 * The lines read for a view: the whole parts of lines that it and half a part past each edge reach. The next part is
 * read as the view nears it, and a scroll within the parts read asks for nothing.
 */
function reach(range: Range, block: number): Range {
  const more = Math.floor(block / 2);
  return { first: Math.floor(Math.max(0, range.first - more) / block) * block, end: Math.ceil((range.end + more) / block) * block };
}
