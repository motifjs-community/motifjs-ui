import type { data } from '@motifx-community/data';
import { PivotAxisWindow, type PivotWindowLevel } from './PivotAxisWindow';
import { PivotCellWindow } from './PivotCellWindow';
import type { PivotExpansion } from './PivotExpansion';
import type { PivotAxisLevel, PivotFields } from './PivotFields';
import type { PivotLayoutOptions } from './PivotLayout';
import { PivotWindowTable } from './PivotTable';
import type { PivotTexts } from './PivotTexts';

type Axis = 'row' | 'column';
type Range = { first: number; end: number };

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
  /** The copies reading their cells now: what they read is not let go of. */
  private copying = 0;
  private disposed = false;

  constructor(
    private readonly source: data.DataSource<T, any>,
    private readonly fields: PivotFields<T>,
    private readonly expansion: PivotExpansion,
    private readonly layout: PivotLayoutOptions,
    private readonly texts: PivotTexts<T>,
    private readonly collator: Intl.Collator,
    private readonly options: PivotWindowsOptions,
    cells?: PivotCellWindow,
  ) {
    const base = { filter: fields.filter(), keep: fields.keep(), measures: fields.options(true, true).measures ?? [] };
    this.cells = cells ?? new PivotCellWindow((rowPaths, columnPaths, signal) => source.loadPivotCells({ ...base, rows: this.dataLevels('row'), columns: this.dataLevels('column'), rowPaths, columnPaths, signal }));
    this.rows = this.axis('row');
    this.columns = this.axis('column');
  }

  /** Reads where the open members stand on both axes. */
  async prepare(): Promise<void> {
    await Promise.all([this.rows.prepare(), this.columns.prepare()]);
    this.drawn = null;
  }

  /** The table as it stands now. */
  table(): PivotWindowTable<T> {
    this.drawn ??= new PivotWindowTable(this.fields, this.layout, this.rows, this.columns, this.cells);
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
        const rowPaths = this.paths(this.rows, { first: r.top, end: r.bottom + 1 });
        const columnPaths = this.paths(this.columns, { first: r.start, end: r.end + 1 });
        if (rowPaths.length && columnPaths.length) await this.cells.want(rowPaths, columnPaths);
      }
    } finally {
      this.copying--;
      if (!this.copying) {
        this.rows.hold(false);
        this.columns.hold(false);
      }
    }
  }

  /** Opens or closes a member; the table is made anew. */
  async setOpen(axis: Axis, path: readonly unknown[], open: boolean): Promise<void> {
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
    const rowPaths = this.paths(this.rows, rowLines);
    const columnPaths = this.paths(this.columns, columnLines);
    const values = rowPaths.length && columnPaths.length ? await this.cells.want(rowPaths, columnPaths) : false;
    return rowParts || columnParts || values;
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

  private axis(axis: Axis): PivotAxisWindow<T> {
    const fields = this.fields;
    const levels = axis === 'row' ? fields.rows : fields.columns;
    const o = this.layout;
    const here = fields.data.length > 1 && o.dataFieldArea === axis;
    const totals = axis === 'row' ? o.showRowTotals : o.showColumnTotals;
    return new PivotAxisWindow<T>(
      {
        levels: levels.map((l, i) => this.level(axis, l, i, totals)),
        unit: here ? fields.data.length : 1,
        prior: o.showTotalsPrior === 'both' || o.showTotalsPrior === (axis === 'row' ? 'rows' : 'columns'),
        tree: axis === 'row' && o.rowHeaderLayout === 'tree',
        grand: (axis === 'row' ? o.showRowGrandTotals : o.showColumnGrandTotals) || !levels.length,
        block: axis === 'row' ? this.options.rowBlock : this.options.columnBlock,
        cacheBlocks: this.options.cacheBlocks,
        explicit: this.expansion.explicit(axis),
      },
      {
        members: (levelsAsked, slices, more, signal) => this.source.loadPivotMembers({ filter: fields.filter(), keep: fields.keep(), measures: fields.options(true, true).measures ?? [], levels: levelsAsked, slices, ...more, signal }),
        counts: (levelsAsked, paths, signal) => this.source.loadPivotCounts({ filter: fields.filter(), keep: fields.keep(), levels: levelsAsked, paths, signal }),
      },
      // A member's own values at the other axis's total come with it.
      (path, values) => (axis === 'row' ? this.cells.seed(path, [], values) : this.cells.seed([], path, values)),
    );
  }

  /**
   * A level as its axis window reads it: ordered by a data field on the data layer, or here by the field's `compare` or
   * by its members' texts; with totals where the field shows them; open as the expansion opens its members.
   */
  private level(axis: Axis, l: PivotAxisLevel<T>, at: number, totals: boolean): PivotWindowLevel<T> {
    const fields = this.fields;
    const field = l.field;
    const desc = field.sortOrder === 'desc';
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
    const empty = (a: data.PivotMember, b: data.PivotMember) => (a.key === null || b.key === null ? (a.key === null ? (b.key === null ? 0 : 1) : -1) : null);
    if (field.compare) {
      const compare = field.compare;
      out.order = (a, b) => empty(a, b) ?? (desc ? -compare(a.key, b.key) : compare(a.key, b.key));
    } else if (field.sortBy === 'text') {
      out.order = (a, b) => {
        const e = empty(a, b);
        if (e !== null) return e;
        const n = this.collator.compare(this.texts.member(axis, a), this.texts.member(axis, b));
        return desc ? -n : n;
      };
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
