import type { data } from '@motifx-community/data';

/** The crossings a cell window reads, with running totals; the pivot adds its filter, kept members, levels and data fields. */
export type PivotCellSource = (
  rowPaths: readonly (readonly unknown[])[],
  columnPaths: readonly (readonly unknown[])[],
  running: readonly data.PivotRunningTotal<any>[],
  signal: AbortSignal,
) => Promise<data.PivotCellsResult>;

/** A running total a data field shows, under the name its values are kept by. */
export interface PivotCellRunning {
  readonly key: string;
  readonly total: data.PivotRunningTotal<any>;
}

/**
 * The values of a pivot loaded in parts, for the cells a view shows: the crossings of the row and column members in
 * view are read where they are missing, those read stay (up to `limit`, the first read going first), and the members'
 * own values at the other axis's total come with the members. Running totals are read with them where asked for.
 */
export class PivotCellWindow {
  /** The values of crossings by their paths; `null` for a crossing no row falls in. */
  private readonly cells = new Map<string, readonly unknown[] | null>();
  /** The running totals of crossings, by the running total's name; `null` for none. */
  private readonly runs = new Map<string, Map<string, unknown>>();
  private readonly asked = new Set<string>();
  /** The reads on their way. */
  private readonly flying = new Set<Promise<unknown>>();
  private controller = new AbortController();

  constructor(
    private readonly source: PivotCellSource,
    private readonly limit = 200000,
  ) {}

  /** The values where a row member and a column member cross: `undefined` while not read, `null` for no rows. */
  values(rowPath: readonly unknown[], columnPath: readonly unknown[]): readonly unknown[] | null | undefined {
    return this.cells.get(idOf(rowPath, columnPath));
  }

  /** Takes values read with the members (a member's at the other axis's total). */
  seed(rowPath: readonly unknown[], columnPath: readonly unknown[], values: readonly unknown[]) {
    this.put(idOf(rowPath, columnPath), values);
  }

  /** A running total read where a row member and a column member cross: `{ value }`, `undefined` while not read. */
  running(key: string, rowPath: readonly unknown[], columnPath: readonly unknown[]): { value: unknown } | undefined {
    const runs = this.runs.get(key);
    const id = idOf(rowPath, columnPath);
    return runs?.has(id) ? { value: runs.get(id) } : undefined;
  }

  /**
   * Reads the crossings of these members not read yet, and their running totals asked for; resolves once they came, to
   * whether this call read any (`false` at once when none is missing, or when they were let go of).
   */
  async want(rowPaths: readonly (readonly unknown[])[], columnPaths: readonly (readonly unknown[])[], running: readonly PivotCellRunning[] = []): Promise<boolean> {
    // A crossing asked for with other running totals is asked for again.
    const totals = running.map((r) => r.key).join('\u0003');
    const missing = (r: Named, c: Named) => {
      const id = `${r.text}\u0002${c.text}`;
      return (!this.cells.has(id) || running.some((s) => !this.runs.get(s.key)?.has(id))) && !this.asked.has(`${id}\u0003${totals}`);
    };
    const allColumns = namedPaths(columnPaths);
    // The rows that miss the same columns are read together: what most rows miss (the members in view) is not read with
    // what one row misses (where the grand totals cross), which a backend may find far dearer as one rectangle.
    const parts = new Map<string, { rows: Named[]; columns: Named[] }>();
    for (const r of namedPaths(rowPaths)) {
      const columns = allColumns.filter((c) => missing(r, c));
      if (!columns.length) continue;
      const key = columns.map((c) => c.text).join('\u0004');
      const part = parts.get(key);
      if (part) part.rows.push(r);
      else parts.set(key, { rows: [r], columns });
    }
    if (!parts.size) return false;
    // Rows that miss many different sets are read as one rectangle: a few reads, not one a row.
    if (parts.size > MAX_PARTS) {
      const rows = [...parts.values()].flatMap((p) => p.rows);
      const columns = allColumns.filter((c) => rows.some((r) => missing(r, c)));
      return this.read(rows, columns, running, totals);
    }
    const reads = await Promise.all([...parts.values()].map((p) => this.read(p.rows, p.columns, running, totals)));
    return reads.some(Boolean);
  }

  /** Reads one rectangle of crossings; whether it read them (`false` when they were let go of). */
  private async read(rows: readonly Named[], columns: readonly Named[], running: readonly PivotCellRunning[], totals: string): Promise<boolean> {
    const ids = rows.flatMap((r) => columns.map((c) => `${r.text}\u0002${c.text}\u0003${totals}`));
    for (const id of ids) this.asked.add(id);
    const signal = this.controller.signal;
    const read = this.source(rows.map((r) => r.path), columns.map((c) => c.path), running.map((r) => r.total), signal);
    this.flying.add(read);
    try {
      const result = await read;
      if (signal.aborted) return false;
      for (const r of rows) {
        for (const c of columns) {
          const id = `${r.text}\u0002${c.text}`;
          this.put(id, result.values(r.path, c.path) ?? null);
          const sums = running.length ? result.running?.(r.path, c.path) : undefined;
          running.forEach((s, k) => this.putRun(s.key, id, sums?.[k] ?? null));
        }
      }
      return true;
    } catch (error) {
      // A read let go of is no failure.
      if (signal.aborted) return false;
      throw error;
    } finally {
      this.flying.delete(read);
      // After a drop the crossings are asked for anew, under the same names.
      if (this.controller.signal === signal) for (const id of ids) this.asked.delete(id);
    }
  }

  /** Resolves once the reads on their way now have ended: `want` passes over the crossings they read. */
  async idle(): Promise<void> {
    await Promise.allSettled([...this.flying]);
  }

  /** Lets go of the values on their way: the view moved far from them. */
  drop() {
    this.controller.abort();
    this.controller = new AbortController();
    this.asked.clear();
  }

  /** Forgets every value and stops what it reads: the pivot's rows changed. */
  clear() {
    this.drop();
    this.cells.clear();
    this.runs.clear();
  }

  private put(id: string, values: readonly unknown[] | null) {
    this.cells.delete(id);
    this.cells.set(id, values);
    if (this.cells.size > this.limit) trim(this.cells, this.limit);
  }

  private putRun(key: string, id: string, value: unknown) {
    let runs = this.runs.get(key);
    if (!runs) this.runs.set(key, (runs = new Map()));
    runs.delete(id);
    runs.set(id, value);
    if (runs.size > this.limit) trim(runs, this.limit);
  }
}

/**
 * Lets go of the first entries read, down to nine tenths of `limit`, in one pass. One at a time, finding the first
 * would pass over every entry let go of before it: a map keeps their places until it grows again.
 */
function trim(map: Map<string, unknown>, limit: number) {
  let excess = map.size - Math.floor(limit * 0.9);
  for (const key of map.keys()) {
    if (excess-- <= 0) break;
    map.delete(key);
  }
}

/** The most rectangles one `want` reads its crossings in. */
const MAX_PARTS = 3;

/** A member's path and its text, written once for every crossing it is in. */
interface Named {
  path: readonly unknown[];
  text: string;
}

function idOf(rowPath: readonly unknown[], columnPath: readonly unknown[]): string {
  return `${JSON.stringify(rowPath)}\u0002${JSON.stringify(columnPath)}`;
}

/** The paths with their texts, each once. */
function namedPaths(paths: readonly (readonly unknown[])[]): Named[] {
  const seen = new Map<string, Named>();
  for (const path of paths) {
    const text = JSON.stringify(path);
    if (!seen.has(text)) seen.set(text, { path, text });
  }
  return [...seen.values()];
}
