import type { data } from '@motifx-community/data';

/** The crossings a cell window reads; the pivot adds its filter, kept members, levels and data fields. */
export type PivotCellSource = (rowPaths: readonly (readonly unknown[])[], columnPaths: readonly (readonly unknown[])[], signal: AbortSignal) => Promise<data.PivotCellsResult>;

/**
 * The values of a pivot loaded in parts, for the cells a view shows: the crossings of the row and column members in
 * view are read where they are missing, those read stay (up to `limit`, the first read going first), and the members'
 * own values at the other axis's total come with the members.
 */
export class PivotCellWindow {
  /** The values of crossings by their paths; `null` for a crossing no row falls in. */
  private readonly cells = new Map<string, readonly unknown[] | null>();
  private readonly asked = new Set<string>();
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

  /**
   * Reads the crossings of these members not read yet; resolves once they came, to whether this call read any (`false`
   * at once when none is missing, or when they were let go of).
   */
  async want(rowPaths: readonly (readonly unknown[])[], columnPaths: readonly (readonly unknown[])[]): Promise<boolean> {
    const missing = (r: Named, c: Named) => {
      const id = `${r.text}\u0002${c.text}`;
      return !this.cells.has(id) && !this.asked.has(id);
    };
    const allColumns = named(columnPaths);
    const rows = named(rowPaths).filter((r) => allColumns.some((c) => missing(r, c)));
    if (!rows.length) return false;
    const columns = allColumns.filter((c) => rows.some((r) => missing(r, c)));
    const ids = rows.flatMap((r) => columns.map((c) => `${r.text}\u0002${c.text}`));
    for (const id of ids) this.asked.add(id);
    const signal = this.controller.signal;
    try {
      const result = await this.source(rows.map((r) => r.path), columns.map((c) => c.path), signal);
      if (signal.aborted) return false;
      for (const r of rows) for (const c of columns) this.put(`${r.text}\u0002${c.text}`, result.values(r.path, c.path) ?? null);
      return true;
    } catch (error) {
      // A read let go of is no failure.
      if (signal.aborted) return false;
      throw error;
    } finally {
      // After a drop the crossings are asked for anew, under the same names.
      if (this.controller.signal === signal) for (const id of ids) this.asked.delete(id);
    }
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
  }

  private put(id: string, values: readonly unknown[] | null) {
    this.cells.delete(id);
    this.cells.set(id, values);
    if (this.cells.size > this.limit) {
      const first = this.cells.keys().next().value;
      if (first !== undefined) this.cells.delete(first);
    }
  }
}

/** A member's path and its text, written once for every crossing it is in. */
interface Named {
  path: readonly unknown[];
  text: string;
}

function idOf(rowPath: readonly unknown[], columnPath: readonly unknown[]): string {
  return `${JSON.stringify(rowPath)}\u0002${JSON.stringify(columnPath)}`;
}

/** The paths with their texts, each once. */
function named(paths: readonly (readonly unknown[])[]): Named[] {
  const seen = new Map<string, Named>();
  for (const path of paths) {
    const text = JSON.stringify(path);
    if (!seen.has(text)) seen.set(text, { path, text });
  }
  return [...seen.values()];
}
