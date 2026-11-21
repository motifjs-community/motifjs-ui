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

  /** Reads the crossings of these members not read yet; resolves once they came (or at once when none is missing). */
  async want(rowPaths: readonly (readonly unknown[])[], columnPaths: readonly (readonly unknown[])[]): Promise<boolean> {
    const missing = (r: readonly unknown[], c: readonly unknown[]) => {
      const id = idOf(r, c);
      return !this.cells.has(id) && !this.asked.has(id);
    };
    const rows = unique(rowPaths).filter((r) => columnPaths.some((c) => missing(r, c)));
    if (!rows.length) return false;
    const columns = unique(columnPaths).filter((c) => rows.some((r) => missing(r, c)));
    const ids = rows.flatMap((r) => columns.map((c) => idOf(r, c)));
    for (const id of ids) this.asked.add(id);
    const signal = this.controller.signal;
    try {
      const result = await this.source(rows, columns, signal);
      if (signal.aborted) return false;
      for (const r of rows) for (const c of columns) this.put(idOf(r, c), result.values(r, c) ?? null);
      return true;
    } finally {
      for (const id of ids) this.asked.delete(id);
    }
  }

  /** Forgets every value and stops what it reads: the pivot's rows changed. */
  clear() {
    this.controller.abort();
    this.controller = new AbortController();
    this.cells.clear();
    this.asked.clear();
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

function idOf(rowPath: readonly unknown[], columnPath: readonly unknown[]): string {
  return `${JSON.stringify(rowPath)}\u0002${JSON.stringify(columnPath)}`;
}

function unique(paths: readonly (readonly unknown[])[]): (readonly unknown[])[] {
  const seen = new Map<string, readonly unknown[]>();
  for (const path of paths) seen.set(JSON.stringify(path), path);
  return [...seen.values()];
}
