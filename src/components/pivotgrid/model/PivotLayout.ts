import { data } from '@motifx-community/data';
import type { PivotSiblings } from './PivotDisplay';
import type { PivotExpansion } from './PivotExpansion';
import type { PivotAxisLevel, PivotFields } from './PivotFields';
import type { PivotHeaderCell } from './pivot-header-cell';
import type { PivotLine } from './pivot-line';

type Axis = 'row' | 'column';

/** How a result is laid out (the pivot's settings as they read now). */
export interface PivotLayoutOptions {
  rowHeaderLayout: 'tree' | 'tabular';
  /** Where the data fields run when there are several. */
  dataFieldArea: 'column' | 'row';
  showRowTotals: boolean;
  showColumnTotals: boolean;
  showRowGrandTotals: boolean;
  showColumnGrandTotals: boolean;
  showTotalsPrior: 'none' | 'rows' | 'columns' | 'both';
  /** `false` leaves out the members of an axis whose data fields' values over their own rows are all empty. */
  showEmptyRows?: boolean;
  showEmptyColumns?: boolean;
}

const rank = (v: unknown) => (typeof v === 'number' ? v : v instanceof Date ? v.getTime() : null);

/**
 * A pivot result laid out: the lines of both axes in order, the totals where the options put them, and each axis's
 * header cells with what they span. Members open as `PivotExpansion` says; their order is the data layer's (by value),
 * or by their text (`sortBy: 'text'`), or the field's own (`compare`), or by a data field's grand total
 * (`sortBySummaryField`) or its value in a member of the other axis (`sortBySummaryPath`).
 */
export class PivotLayout<T> {
  readonly rows: readonly PivotLine[];
  readonly columns: readonly PivotLine[];
  readonly rowHeaders: readonly PivotHeaderCell[];
  readonly columnHeaders: readonly PivotHeaderCell[];
  /** The levels of row headers: a column per level (and one for data field titles), or one in the tree layout (two with titles). */
  readonly rowDepth: number;
  /** The rows of column headers: one per level, and one for data field titles. */
  readonly columnDepth: number;
  private readonly members = new Map<string, data.PivotMember>();
  /** Each member laid out, by axis and path: its siblings in the order shown and its place among them. */
  private readonly places = new Map<string, { list: readonly data.PivotMember[]; index: number }>();

  constructor(
    readonly result: data.PivotLoadResult,
    readonly fields: PivotFields<T>,
    private readonly expansion: PivotExpansion,
    readonly options: PivotLayoutOptions,
    private readonly textOf: (axis: Axis, member: data.PivotMember) => string,
    private readonly collator: Intl.Collator,
  ) {
    this.rows = this.lines('row');
    this.columns = this.lines('column');
    const rows = this.headers('row', this.rows);
    const columns = this.headers('column', this.columns);
    this.rowHeaders = rows.cells;
    this.rowDepth = rows.depth;
    this.columnHeaders = columns.cells;
    this.columnDepth = columns.depth;
  }

  /** The data field a cell shows: the row's, else the column's, else the only one; -1 without data fields. */
  measureOf(row: PivotLine, column: PivotLine): number {
    if (row.measure >= 0) return row.measure;
    if (column.measure >= 0) return column.measure;
    return this.fields.data.length ? 0 : -1;
  }

  /** The value where a row line and a column line cross; `undefined` for none and on a tree layout's heading line. */
  value(row: PivotLine, column: PivotLine): unknown {
    if (row.kind === 'header' || column.kind === 'header') return undefined;
    const measure = this.measureOf(row, column);
    return measure < 0 ? undefined : this.result.values(row.member, column.member)?.[measure];
  }

  /** Whether the data fields run along an axis: there are several, placed on it. */
  measuresOn(axis: Axis): boolean {
    return this.fields.data.length > 1 && this.options.dataFieldArea === axis;
  }

  /** Members of one parent in the order the axis shows them, those it leaves out left out. */
  ordered(axis: Axis, members: readonly data.PivotMember[]): readonly data.PivotMember[] {
    return this.sorted(axis, this.shown(axis, members));
  }

  /** The summaries where two members cross, by their paths; `null` where no row falls or a member is not laid out. */
  valuesAt(rowPath: readonly unknown[], columnPath: readonly unknown[]): readonly unknown[] | null {
    const row = rowPath.length ? this.members.get('row' + JSON.stringify(rowPath)) : this.result.rows;
    const column = columnPath.length ? this.members.get('column' + JSON.stringify(columnPath)) : this.result.columns;
    return row && column ? (this.result.values(row, column) ?? null) : null;
  }

  /** A member's siblings in the order shown, and its place among them; `null` for the grand total and a member not laid out. */
  siblings(axis: Axis, path: readonly unknown[]): PivotSiblings | null {
    const place = this.places.get(axis + JSON.stringify(path));
    return place ? { index: place.index, count: place.list.length, at: (i) => place.list[i]?.path } : null;
  }

  private levelsOf(axis: Axis): readonly PivotAxisLevel<T>[] {
    return axis === 'row' ? this.fields.rows : this.fields.columns;
  }

  /** The member of an axis at a path of keys, if the result has it. */
  private memberAt(root: data.PivotMember, path: readonly unknown[]): data.PivotMember | null {
    let member: data.PivotMember | undefined = root;
    for (const key of path) {
      const k = JSON.stringify(key);
      member = member?.children?.find((c) => JSON.stringify(c.key) === k);
    }
    return member ?? null;
  }

  private lines(axis: Axis): PivotLine[] {
    const o = this.options;
    const row = axis === 'row';
    const levels = this.levelsOf(axis);
    const root = row ? this.result.rows : this.result.columns;
    const count = this.fields.data.length;
    const here = this.measuresOn(axis);
    const totals = row ? o.showRowTotals : o.showColumnTotals;
    const grand = (row ? o.showRowGrandTotals : o.showColumnGrandTotals) || !levels.length;
    const prior = o.showTotalsPrior === 'both' || o.showTotalsPrior === (row ? 'rows' : 'columns');
    const tree = row && o.rowHeaderLayout === 'tree';
    const out: PivotLine[] = [];
    let position = 0;
    const push = (member: data.PivotMember, kind: PivotLine['kind']) => {
      if (here && kind !== 'header') for (let m = 0; m < count; m++) out.push({ member, kind, measure: m, position });
      else out.push({ member, kind, measure: -1, position });
      position++;
    };
    // `list` holds only the members shown: one left out takes its children and its total with it.
    const walk = (list: readonly data.PivotMember[]) => {
      const sorted = this.sorted(axis, list);
      sorted.forEach((member, index) => this.places.set(axis + JSON.stringify(member.path), { list: sorted, index }));
      for (const member of sorted) {
        this.members.set(axis + JSON.stringify(member.path), member);
        const depth = member.path.length;
        const children = member.children && depth < levels.length ? this.shown(axis, member.children) : [];
        // A member whose children are all left out (a custom summary's own) stands as one that does not open.
        const open = children.length > 0 && this.expansion.isOpen(axis, member, levels);
        if (!open) {
          push(member, 'member');
          continue;
        }
        const own = totals && levels[depth - 1].field.showTotals !== false;
        // In the tree layout the open member heads its children; with totals before them, its line is the total.
        if (tree) push(member, own && prior ? 'total' : 'header');
        else if (own && prior) push(member, 'total');
        walk(children);
        if (own && !prior) push(member, 'total');
      }
    };
    if (grand && prior) push(root, 'grand');
    if (levels.length) walk(this.shown(axis, root.children ?? []));
    if (grand && !prior) push(root, 'grand');
    return out;
  }

  /**
   * The members an axis shows of a list: with `showEmpty…: false`, those whose data fields' values over their own rows
   * (at the other axis's grand total) are not all empty.
   */
  private shown(axis: Axis, list: readonly data.PivotMember[]): readonly data.PivotMember[] {
    if ((axis === 'row' ? this.options.showEmptyRows : this.options.showEmptyColumns) !== false) return list;
    const result = this.result;
    const other = axis === 'row' ? result.columns : result.rows;
    return list.filter((m) => !data.allEmpty((axis === 'row' ? result.values(m, other) : result.values(other, m)) ?? []));
  }

  private sorted(axis: Axis, list: readonly data.PivotMember[]): readonly data.PivotMember[] {
    if (list.length < 2) return list;
    const field = this.levelsOf(axis)[list[0].path.length - 1].field;
    const desc = field.sortOrder === 'desc';
    const by = this.fields.dataIndex(field.sortBySummaryField);
    if (by >= 0) {
      const result = this.result;
      // The grand total of the other axis, or its member at `sortBySummaryPath`; one the result has not: no totals.
      const other = this.memberAt(axis === 'row' ? result.columns : result.rows, field.sortBySummaryPath ?? []);
      const total = (m: data.PivotMember) => (other ? rank((axis === 'row' ? result.values(m, other) : result.values(other, m))?.[by]) : null);
      // Members without a total go last either way.
      return [...list].sort((a, b) => {
        const x = total(a);
        const y = total(b);
        if (x === null || y === null) return x === null ? (y === null ? 0 : 1) : -1;
        return desc ? y - x : x - y;
      });
    }
    const compare = field.compare;
    if (compare) {
      return [...list].sort((a, b) => {
        if (a.key === null || b.key === null) return a.key === null ? (b.key === null ? 0 : 1) : -1;
        const c = compare(a.key, b.key);
        return desc ? -c : c;
      });
    }
    if (field.sortBy === 'text') {
      return [...list].sort((a, b) => {
        if (a.key === null || b.key === null) return a.key === null ? (b.key === null ? 0 : 1) : -1;
        const c = this.collator.compare(this.textOf(axis, a), this.textOf(axis, b));
        return desc ? -c : c;
      });
    }
    return list;
  }

  private headers(axis: Axis, lines: readonly PivotLine[]): { cells: PivotHeaderCell[]; depth: number } {
    const levels = this.levelsOf(axis);
    const here = this.measuresOn(axis);
    const cells: PivotHeaderCell[] = [];
    if (axis === 'row' && this.options.rowHeaderLayout === 'tree') {
      const prior = this.options.showTotalsPrior === 'both' || this.options.showTotalsPrior === 'rows';
      for (let i = 0; i < lines.length; ) {
        let j = i + 1;
        while (j < lines.length && lines[j].position === lines[i].position) j++;
        const line = lines[i];
        // A heading line, or a total before the children, is the open member's own line.
        const heads = line.kind === 'header' || (line.kind === 'total' && prior);
        cells.push({ line: i, span: j - i, depth: 0, depthSpan: 1, kind: heads ? 'member' : line.kind, member: line.member, measure: -1, open: heads ? true : this.openOf(axis, line) });
        i = j;
      }
      if (here) this.titles(lines, 1, cells);
      return { cells, depth: here ? 2 : 1 };
    }
    const depth = Math.max(1, levels.length);
    // The cell a line has at level `k` (from 1): an open member above it, its own, or none (its own covers the level).
    const at = (line: PivotLine, k: number): string | null => {
      const own = line.kind === 'grand' ? 1 : line.member.path.length;
      if (k < own) return `a${JSON.stringify(line.member.path.slice(0, k))}`;
      return k === own ? `o${line.position}` : null;
    };
    for (let k = 1; k <= depth; k++) {
      for (let i = 0; i < lines.length; ) {
        const id = at(lines[i], k);
        if (id === null) {
          i++;
          continue;
        }
        let j = i + 1;
        while (j < lines.length && at(lines[j], k) === id) j++;
        const line = lines[i];
        if (id[0] === 'a') {
          const member = this.members.get(axis + JSON.stringify(line.member.path.slice(0, k)))!;
          cells.push({ line: i, span: j - i, depth: k - 1, depthSpan: 1, kind: 'member', member, measure: -1, open: true });
        } else {
          cells.push({ line: i, span: j - i, depth: k - 1, depthSpan: depth - k + 1, kind: line.kind === 'header' ? 'member' : line.kind, member: line.member, measure: -1, open: this.openOf(axis, line) });
        }
        i = j;
      }
    }
    if (here) this.titles(lines, depth, cells);
    return { cells, depth: here ? depth + 1 : depth };
  }

  /** The data field titles, one per line, at level `depth`. */
  private titles(lines: readonly PivotLine[], depth: number, cells: PivotHeaderCell[]) {
    lines.forEach((line, i) => {
      if (line.measure >= 0) cells.push({ line: i, span: 1, depth, depthSpan: 1, kind: 'measure', member: line.member, measure: line.measure, open: null });
    });
  }

  /** Whether a member's own cell opens: `false` for a closed member that has a level below and children to show; `null` otherwise. */
  private openOf(axis: Axis, line: PivotLine): boolean | null {
    if (line.kind !== 'member' || line.member.path.length >= this.levelsOf(axis).length) return null;
    const children = line.member.children;
    return children && !this.shown(axis, children).length ? null : false;
  }
}
