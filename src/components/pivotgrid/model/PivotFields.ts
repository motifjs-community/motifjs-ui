import { data } from '@motifx-community/data';
import type { PivotGridArea } from '../pivot-grid-area';
import type { PivotGridCustomSummaryInfo } from '../pivot-grid-custom-summary-info';
import type { PivotGridField } from '../pivot-grid-field';

/** A level of an axis: its field, and the interval it groups by (a field with a list of intervals makes a level each). */
export interface PivotAxisLevel<T> {
  readonly field: PivotGridField<T>;
  readonly interval: data.PivotInterval | undefined;
  /** The level's place in its field's list of intervals (0 for a field with one). */
  readonly part: number;
}

type Steps<T> = { -readonly [K in keyof PivotGridCustomSummaryInfo<T>]: PivotGridCustomSummaryInfo<T>[K] };

/**
 * The fields of a pivot by area, and what they ask of the data layer: the levels of both axes, the measures of the
 * data fields and the filter of `filterValues`.
 */
export class PivotFields<T> {
  readonly rows: readonly PivotAxisLevel<T>[];
  readonly columns: readonly PivotAxisLevel<T>[];
  readonly data: readonly PivotGridField<T>[];

  constructor(readonly fields: readonly PivotGridField<T>[]) {
    this.rows = this.levels('row');
    this.columns = this.levels('column');
    this.data = this.inArea('data');
  }

  /** The visible fields of an area, by `areaIndex` and then as given. */
  inArea(area: PivotGridArea): PivotGridField<T>[] {
    const list = this.fields.map((field, at) => ({ field, at })).filter((e) => e.field.area === area && e.field.visible !== false);
    list.sort((a, b) => (a.field.areaIndex ?? Infinity) - (b.field.areaIndex ?? Infinity) || a.at - b.at);
    return list.map((e) => e.field);
  }

  /** The name the data layer knows a field by: its `field`, or for a field read with `value` alone its place in `fields`. */
  nameOf(field: PivotGridField<T>): string {
    return field.field ?? `#${this.fields.indexOf(field)}`;
  }

  title(field: PivotGridField<T>): string {
    return field.title ?? field.field ?? '';
  }

  /**
   * The data field `sortBySummaryField` names: by its `name`, its title, its `field` or its place among the data fields;
   * -1 for none.
   */
  dataIndex(name: string | number | undefined): number {
    if (name === undefined) return -1;
    if (typeof name === 'number') return Number.isInteger(name) && name >= 0 && name < this.data.length ? name : -1;
    for (const read of [(f: PivotGridField<T>) => f.name, (f: PivotGridField<T>) => f.title, (f: PivotGridField<T>) => f.field]) {
      const at = this.data.findIndex((f) => read(f) === name);
      if (at >= 0) return at;
    }
    return -1;
  }

  /** How `sortBySummaryField` names a data field so that it finds that one: its `name`, title or `field`, else its place. */
  dataRef(at: number): string | number {
    const f = this.data[at];
    return [f?.name, f?.title, f?.field].find((ref) => ref !== undefined && this.dataIndex(ref) === at) ?? at;
  }

  /** What the data layer is asked: the levels, the measures, the filter and the members kept, with those open on each axis. */
  options(expandedRows: true | unknown[][], expandedColumns: true | unknown[][]): data.PivotLoadOptions<T> {
    return {
      filter: this.filter(),
      keep: this.keep(),
      rows: this.rows.map((l) => this.level(l)),
      columns: this.columns.map((l) => this.level(l)),
      measures: this.data.map((f) => this.measure(f)),
      expandedRows,
      expandedColumns,
    };
  }

  /**
   * The rows the `filterValues` of the fields read from `field` as they are keep: one of the values or a row a filter
   * expression among them passes (`include`), or none of them (`exclude`); `null` among them stands for empty values.
   * The others are kept by their members (`keep`).
   */
  filter(): data.FilterExpression | null {
    const parts: data.FilterExpression[] = [];
    for (const f of this.fields) {
      const values = f.filterValues;
      if (!values?.length || f.field === undefined || f.value || f.groupInterval !== undefined) continue;
      const { members, passes } = this.splitFilter(values);
      const given = members.filter((v) => v !== null && v !== undefined);
      const kept = data.or(given.length ? data.where(f.field, 'in', given) : null, given.length < members.length ? data.where(f.field, 'isblank') : null, passes)!;
      parts.push(f.filterType === 'exclude' ? data.not(kept) : kept);
    }
    return data.and(...parts);
  }

  /**
   * The members the `filterValues` of the fields grouped by an interval or read with `value` keep: a value names a
   * member of the field's first level, a list of values a member from the first level down (`[2024, 2]`); the rows the
   * filter expressions among them pass count as members.
   */
  keep(): data.PivotKeep<T>[] {
    const out: data.PivotKeep<T>[] = [];
    for (const f of this.fields) {
      const values = f.filterValues;
      if (!values?.length || (!f.value && f.groupInterval === undefined)) continue;
      const given = f.groupInterval;
      const intervals = given === undefined ? [] : Array.isArray(given) ? [...(given as readonly data.PivotInterval[])] : [given as data.PivotInterval];
      const { members, passes } = this.splitFilter(values);
      const keep: data.PivotKeep<T> = { field: this.nameOf(f), intervals, paths: members.map((v) => (Array.isArray(v) ? v : [v])), type: f.filterType ?? 'include' };
      if (f.value) keep.value = f.value;
      if (passes) keep.filter = passes;
      out.push(keep);
    }
    return out;
  }

  /** A field's `filterValues` as the members they name and the filter expressions among them, joined with `or`. */
  private splitFilter(values: readonly unknown[]): { members: unknown[]; passes: data.FilterExpression | null } {
    const members = values.filter((v) => !data.isFilterExpression(v));
    return { members, passes: data.or(...values.filter((v): v is data.FilterExpression => data.isFilterExpression(v))) };
  }

  /** A field's levels, one per interval of its list, wherever it stands. */
  levelsOf(field: PivotGridField<T>): PivotAxisLevel<T>[] {
    const given = field.groupInterval;
    const intervals = Array.isArray(given) ? (given as readonly data.PivotInterval[]) : [given as data.PivotInterval | undefined];
    return intervals.map((interval, part) => ({ field, interval, part }));
  }

  /** A level as the data layer is asked for it. */
  level(l: PivotAxisLevel<T>): data.PivotLevel<T> {
    const out: data.PivotLevel<T> = { field: this.nameOf(l.field) };
    if (l.interval !== undefined) out.interval = l.interval;
    if (l.field.sortOrder) out.dir = l.field.sortOrder;
    if (l.field.value) out.value = l.field.value;
    return out;
  }

  private levels(area: 'row' | 'column'): PivotAxisLevel<T>[] {
    return this.inArea(area).flatMap((field) => this.levelsOf(field));
  }

  private measure(f: PivotGridField<T>): data.PivotMeasure<T> {
    const type = f.summaryType ?? 'count';
    if (type !== 'custom') {
      const out: data.PivotSummary<T> = { type };
      if (type !== 'count') out.field = this.nameOf(f);
      if (f.value && type !== 'count') out.value = f.value;
      return out;
    }
    const calculate = f.calculateCustomSummary;
    // Without `field` or `value` a step gets the row itself.
    const own = f.field !== undefined || !!f.value;
    return {
      type: 'custom',
      field: f.field,
      value: f.value,
      start: () => {
        const info: Steps<T> = { field: f, summaryProcess: 'start', value: undefined, row: undefined, totalValue: undefined };
        calculate?.(info);
        return info;
      },
      add: (info: Steps<T>, value: unknown, row: T) => {
        info.summaryProcess = 'calculate';
        info.value = own ? value : row;
        info.row = row;
        calculate?.(info);
        return info;
      },
      result: (info: Steps<T>) => {
        info.summaryProcess = 'finalize';
        info.value = undefined;
        info.row = undefined;
        calculate?.(info);
        return info.totalValue;
      },
    };
  }
}
