import type { PivotGridField } from '../pivot-grid-field';
import type { PivotGridSummaryCell } from '../pivot-grid-summary-cell';
import type { PivotFields } from './PivotFields';

type Axis = 'row' | 'column';
type Path = readonly unknown[];
type Kind = 'member' | 'total' | 'grand';

/** A member's siblings, itself among them, in the order its axis shows them. */
export interface PivotSiblings {
  /** The member's place among them. */
  readonly index: number;
  readonly count: number;
  /** The path of the sibling at a place; `undefined` while it is not read. */
  at(i: number): Path | undefined;
}

/** What display calculations read. */
export interface PivotDisplaySource {
  /** The summaries where two members cross: `undefined` while not read, `null` where no row falls. */
  values(rowPath: Path, columnPath: Path): readonly unknown[] | null | undefined;
  /** A member's siblings; `null` for the grand total. */
  siblings(axis: Axis, path: Path): PivotSiblings | null;
  /**
   * A running total read with the values (a pivot read in parts): `{ value }`, `undefined` while not read, or `'here'`
   * where it is added up here from the siblings' values. Without it, every running total is added up here.
   */
  running?(axis: Axis, rowPath: Path, columnPath: Path, measure: number): { value: unknown } | 'here' | undefined;
}

/** What a cell shows of its data field, and whether everything it is worked out from is read. */
export interface PivotShown {
  readonly value: unknown;
  readonly ready: boolean;
}

/** Whether a data field works out what it shows from other cells, not from its own summary alone. */
export function computes(field: PivotGridField | undefined): boolean {
  return !!field && (!!field.runningTotal || !!field.calculateSummaryValue || (field.summaryDisplayMode ?? 'value') !== 'value');
}

/** Whether a data field shows a share: a percentage, unless it has a format of its own. */
export function shows(field: PivotGridField | undefined): 'percent' | 'value' {
  return !field?.calculateSummaryValue && (field?.summaryDisplayMode ?? 'value').startsWith('percent') ? 'percent' : 'value';
}

const isNumber = (v: unknown): v is number => typeof v === 'number' && !Number.isNaN(v);

/**
 * The display calculations of the data fields over a result: shares of totals and of parents, variations from the
 * member before, running totals among siblings, and a field's own calculation. A value not read yet makes the cell wait.
 */
export class PivotDisplay<T> {
  /** Running totals of a whole result, by axis, the other line, the parent and the data field: one sum per sibling. */
  private readonly sums = new Map<string, (number | null)[]>();

  constructor(
    private readonly fields: PivotFields<T>,
    private readonly source: PivotDisplaySource,
  ) {}

  /** What the cell where two members cross shows of a data field. */
  shown(rowPath: Path, columnPath: Path, rowKind: Kind, columnKind: Kind, measure: number): PivotShown {
    const field = this.fields.data[measure];
    const state = { ready: true };
    if (!field) return { value: undefined, ready: true };
    if (field.calculateSummaryValue) {
      const value = field.calculateSummaryValue(this.cell(rowPath, columnPath, rowKind, columnKind, measure, state));
      return { value: state.ready ? (value ?? undefined) : undefined, ready: state.ready };
    }
    const value = this.display(field, rowPath, columnPath, measure, state);
    return { value: state.ready ? value : undefined, ready: state.ready };
  }

  private display(field: PivotGridField<T>, rowPath: Path, columnPath: Path, measure: number, state: { ready: boolean }): unknown {
    const v = this.base(field, rowPath, columnPath, measure, state);
    const read = (r: Path, c: Path) => this.read(r, c, measure, state);
    switch (field.summaryDisplayMode ?? 'value') {
      case 'percentOfRowTotal':
        return ratio(v, read(rowPath, []));
      case 'percentOfColumnTotal':
        return ratio(v, read([], columnPath));
      case 'percentOfGrandTotal':
        return ratio(v, read([], []));
      case 'percentOfRowParent':
        return ratio(v, read(rowPath.slice(0, -1), columnPath));
      case 'percentOfColumnParent':
        return ratio(v, read(rowPath, columnPath.slice(0, -1)));
      case 'absoluteVariation':
      case 'percentVariation': {
        const axis = field.displayAlong ?? 'column';
        const before = this.neighbour(axis, axis === 'row' ? rowPath : columnPath, -1, state);
        if (!before) return undefined;
        const p = this.base(field, axis === 'row' ? before : rowPath, axis === 'row' ? columnPath : before, measure, state);
        if (!isNumber(v) || !isNumber(p)) return undefined;
        if (field.summaryDisplayMode === 'absoluteVariation') return v - p;
        return p === 0 ? undefined : (v - p) / p;
      }
      default:
        return v;
    }
  }

  /** A field's value before its display calculation: its summary, or its running total. */
  private base(field: PivotGridField<T>, rowPath: Path, columnPath: Path, measure: number, state: { ready: boolean }): unknown {
    const along = field.runningTotal;
    if (!along) return this.read(rowPath, columnPath, measure, state);
    const path = along === 'row' ? rowPath : columnPath;
    if (!path.length) return this.read(rowPath, columnPath, measure, state);
    const read = this.source.running?.(along, rowPath, columnPath, measure) ?? (this.source.running ? undefined : 'here');
    if (read === undefined) {
      state.ready = false;
      return undefined;
    }
    if (read !== 'here') return read.value ?? undefined;
    return this.sum(along, rowPath, columnPath, measure, state);
  }

  /** The running total added up from the siblings' values, up to the member. */
  private sum(along: Axis, rowPath: Path, columnPath: Path, measure: number, state: { ready: boolean }): unknown {
    const path = along === 'row' ? rowPath : columnPath;
    const siblings = this.source.siblings(along, path);
    if (!siblings) return this.read(rowPath, columnPath, measure, state);
    const other = along === 'row' ? columnPath : rowPath;
    const key = `${along}|${JSON.stringify(other)}|${JSON.stringify(path.slice(0, -1))}|${measure}`;
    const kept = this.sums.get(key);
    if (kept) return kept[siblings.index] ?? undefined;
    const sums: (number | null)[] = [];
    let total: number | null = null;
    let whole = true;
    for (let i = 0; i < siblings.count && (whole || i <= siblings.index); i++) {
      const at = siblings.at(i);
      const mine = { ready: true };
      const v = at ? this.read(along === 'row' ? at : rowPath, along === 'row' ? columnPath : at, measure, mine) : undefined;
      if (!at || !mine.ready) {
        whole = false;
        if (i <= siblings.index) state.ready = false;
      }
      if (isNumber(v)) total = (total ?? 0) + v;
      sums.push(total);
    }
    // Kept only when every sibling was read: a pivot read in parts adds up again as its values come.
    if (whole) this.sums.set(key, sums);
    return sums[siblings.index] ?? undefined;
  }

  /** The summary of a data field where two members cross; `undefined` where no row falls, or while not read. */
  private read(rowPath: Path, columnPath: Path, measure: number, state: { ready: boolean }): unknown {
    const values = this.source.values(rowPath, columnPath);
    if (values === undefined) {
      state.ready = false;
      return undefined;
    }
    return values === null ? undefined : values[measure];
  }

  /** The path of a member's sibling a step before or after it; `null` for none, and while it is not read. */
  private neighbour(axis: Axis, path: Path, step: number, state: { ready: boolean }): Path | null {
    if (!path.length) return null;
    const siblings = this.source.siblings(axis, path);
    const i = (siblings?.index ?? -1) + step;
    if (!siblings || i < 0 || i >= siblings.count) return null;
    const at = siblings.at(i);
    if (!at) state.ready = false;
    return at ?? null;
  }

  /** A cell as `calculateSummaryValue` reads it. */
  private cell(rowPath: Path, columnPath: Path, rowKind: Kind, columnKind: Kind, measure: number, state: { ready: boolean }): PivotGridSummaryCell<T> {
    const fields = this.fields;
    const make = (r: Path, c: Path, rk: Kind, ck: Kind): PivotGridSummaryCell<T> => ({
      rowPath: r,
      columnPath: c,
      rowKind: rk,
      columnKind: ck,
      dataField: fields.data[measure],
      value: (dataField) => {
        const m = dataField === undefined ? measure : fields.dataIndex(dataField);
        const field = fields.data[m];
        return field ? this.base(field, r, c, m, state) : undefined;
      },
      parent: (axis) => {
        const path = axis === 'row' ? r : c;
        if (!path.length) return null;
        const up = path.slice(0, -1);
        const kind: Kind = up.length ? 'total' : 'grand';
        return axis === 'row' ? make(up, c, kind, ck) : make(r, up, rk, kind);
      },
      previous: (axis) => step(r, c, rk, ck, axis, -1),
      next: (axis) => step(r, c, rk, ck, axis, 1),
      total: (axis) => (axis === 'row' ? make([], c, 'grand', ck) : make(r, [], rk, 'grand')),
      grandTotal: () => make([], [], 'grand', 'grand'),
    });
    const step = (r: Path, c: Path, rk: Kind, ck: Kind, axis: Axis, by: number): PivotGridSummaryCell<T> | null => {
      const at = this.neighbour(axis, axis === 'row' ? r : c, by, state);
      if (!at) return null;
      return axis === 'row' ? make(at, c, rk, ck) : make(r, at, rk, ck);
    };
    return make(rowPath, columnPath, rowKind, columnKind);
  }
}

function ratio(a: unknown, b: unknown): number | undefined {
  return isNumber(a) && isNumber(b) && b !== 0 ? a / b : undefined;
}
