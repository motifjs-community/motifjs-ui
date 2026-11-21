import { data } from '@motifx-community/data';
import type { PivotAxisLevel, PivotFields } from './PivotFields';

type Path = readonly unknown[];

/**
 * The rows of a cell as filters: its row's and its column's members on every level, and the rows the fields'
 * filters keep. A condition on a field read with `value` can only be tested in memory: it reads the field by a name of
 * its own, through `reads`.
 */
export interface PivotDrill<T> {
  /** Conditions on the rows' own fields, one per part: a backend applies those it can. */
  readonly parts: data.FilterExpression[];
  /** Conditions on fields read with `value`. */
  readonly memory: data.FilterExpression[];
  /** How the conditions in `memory` read their fields, by name. */
  readonly reads: ReadonlyMap<string, (row: T) => unknown>;
}

/** The filters of a cell's rows, by its members' paths. */
export function drillOf<T>(fields: PivotFields<T>, rowPath: Path, columnPath: Path): PivotDrill<T> {
  const parts: data.FilterExpression[] = [];
  const memory: data.FilterExpression[] = [];
  const reads = new Map<string, (row: T) => unknown>();
  const named = new Map<(row: T) => unknown, string>();
  // A field read with `value` has a name no row has: memory reads it through the function.
  const nameOf = (field: string, value: ((row: T) => unknown) | undefined) => {
    if (!value) return field;
    let name = named.get(value);
    if (!name) {
      name = `\u0000value${named.size}`;
      named.set(value, name);
      reads.set(name, value);
    }
    return name;
  };
  const member = (l: PivotAxisLevel<T>, key: unknown) => {
    const name = nameOf(fields.nameOf(l.field), l.field.value);
    (l.field.value ? memory : parts).push(condition(name, key, l.interval));
  };
  rowPath.forEach((key, k) => fields.rows[k] && member(fields.rows[k], key));
  columnPath.forEach((key, k) => fields.columns[k] && member(fields.columns[k], key));
  const filter = fields.filter();
  if (filter) parts.push(filter);
  for (const keep of fields.keep()) (keep.value ? memory : parts).push(kept(keep, nameOf(keep.field, keep.value)));
  return { parts, memory, reads };
}

/** A member's key on a level: the rows whose value, through the level's interval, is the key; blank for an empty one. */
function condition(name: string, key: unknown, interval: data.PivotInterval | undefined): data.FilterExpression {
  return key === null || key === undefined ? data.where(name, 'isblank', undefined, { interval }) : data.where(name, '=', key, { interval });
}

/** The rows a field's `keep` keeps: one of its members, through its intervals, or a row its filter passes; or none of them. */
function kept<T>(keep: data.PivotKeep<T>, name: string): data.FilterExpression {
  const intervals: readonly (data.PivotInterval | undefined)[] = keep.intervals?.length ? keep.intervals : [undefined];
  const one = (path: Path) => data.and(...path.slice(0, intervals.length).map((key, k) => condition(name, key, intervals[k])));
  const any = data.or(...keep.paths.filter((path) => path.length).map(one), keep.filter ?? null) ?? data.none();
  return keep.type === 'exclude' ? data.not(any) : any;
}
