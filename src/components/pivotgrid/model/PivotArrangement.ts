import type { PivotGridArea } from '../pivot-grid-area';
import type { PivotGridField } from '../pivot-grid-field';
import { PivotFields } from './PivotFields';

/**
 * The fields as they are arranged now: the app's `fields`, with the changes made to them since (by the user in the field
 * panel, or by `fieldOption`) laid over them. A field keeps its object until it is changed; a changed one is a copy with
 * the changes. A new list of fields drops the changes: the app's word comes last.
 */
export class PivotArrangement<T> {
  private given: readonly PivotGridField<T>[] = [];
  private changes: Partial<PivotGridField<T>>[] = [];
  private current: readonly PivotGridField<T>[] = [];

  /** The fields as arranged. */
  get fields(): readonly PivotGridField<T>[] {
    return this.current;
  }

  /** Takes the app's fields; a list other than the last one drops the changes. Returns whether it was another list. */
  use(given: readonly PivotGridField<T>[]): boolean {
    if (given === this.given) return false;
    this.given = given;
    this.changes = given.map(() => ({}));
    this.current = given;
    return true;
  }

  /** The options of the field at `at` changed over `fields`; one taken away is there as `undefined`. */
  changesOf(at: number): Readonly<Partial<PivotGridField<T>>> {
    return this.changes[at] ?? {};
  }

  /** Drops every change: the fields are as `fields` gives them again. Returns whether there was any. */
  reset(): boolean {
    if (!this.changes.some((c) => Object.keys(c).length > 0)) return false;
    this.changes = this.given.map(() => ({}));
    this.current = this.given;
    return true;
  }

  /** The place in `fields` of a field named by that place, its `name`, its `field` or its `title`; -1 for none. */
  find(id: number | string): number {
    if (typeof id === 'number') return Number.isInteger(id) && id >= 0 && id < this.current.length ? id : -1;
    for (const key of ['name', 'field', 'title'] as const) {
      const at = this.current.findIndex((f) => f[key] === id);
      if (at >= 0) return at;
    }
    return -1;
  }

  /** Lays `values` over the field at `at`; returns whether any of them changed it. */
  change(at: number, values: Partial<PivotGridField<T>>): boolean {
    const field = this.current[at];
    if (!field) return false;
    const changed = (Object.keys(values) as (keyof PivotGridField<T>)[]).filter((key) => !same(field[key], values[key]));
    if (!changed.length) return false;
    const own = this.changes[at];
    for (const key of changed) (own as Record<string, unknown>)[key] = values[key];
    const next = [...this.current];
    next[at] = { ...this.given[at], ...own };
    this.current = next;
    return true;
  }

  /**
   * Puts the field at `at` into `area` at `place` among that area's visible fields (past the end: last), and numbers
   * the area's fields in that order. `undefined` takes the field out of every area. Returns whether anything moved.
   */
  move(at: number, area: PivotGridArea | undefined, place: number): boolean {
    const field = this.current[at];
    if (!field) return false;
    if (area === undefined) return this.change(at, { area: undefined, areaIndex: undefined });
    const order = new PivotFields(this.current)
      .inArea(area)
      .filter((f) => f !== field)
      .map((f) => this.current.indexOf(f));
    order.splice(Math.max(0, Math.min(order.length, place)), 0, at);
    let moved = this.change(at, { area, visible: true });
    for (const [i, index] of order.entries()) moved = this.change(index, { areaIndex: i }) || moved;
    return moved;
  }
}

/** Equal values, lists of values compared item by item (a filter's values are a new list each time). */
function same(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  return a.every((v, i) => same(v, b[i]));
}
