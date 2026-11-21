import type { PivotAxisLines } from './PivotTable';

/** A data cell by the keys of its row line and its column line (`placeKey`). */
export interface PivotCellKey {
  row: string;
  column: string;
}

/** A range of data cells, from the cell where it started to its far corner. */
export interface PivotCellRangeKeys {
  from: PivotCellKey;
  to: PivotCellKey;
}

/** A range as places of the lines of a layout, both ends in. */
export interface PivotCellRect {
  top: number;
  bottom: number;
  start: number;
  end: number;
}

/** The lines of both axes, as a table has them. */
interface Lines {
  readonly rows: PivotAxisLines;
  readonly columns: PivotAxisLines;
}

/**
 * The cell ranges of a pivot, kept by the keys of their lines: a range stays on its cells through a new layout, as a
 * rectangle of the lines between its corners, and leaves once a corner is gone.
 */
export class PivotCellRanges {
  private list: PivotCellRangeKeys[] = [];
  private placed: { lines: Lines; rects: PivotCellRect[]; ends: { from: { row: number; column: number }; to: { row: number; column: number } }[] } | null = null;

  get ranges(): readonly PivotCellRangeKeys[] {
    return this.list;
  }

  get empty(): boolean {
    return this.list.length === 0;
  }

  /** Takes these ranges in place of the others; returns whether they are others. */
  set(list: readonly PivotCellRangeKeys[]): boolean {
    if (JSON.stringify(list) === JSON.stringify(this.list)) return false;
    this.list = list.map((r) => ({ from: { ...r.from }, to: { ...r.to } }));
    this.placed = null;
    return true;
  }

  clear(): boolean {
    return this.set([]);
  }

  /** A range of one cell, in place of the others or after them (`add`). */
  start(at: PivotCellKey, add: boolean): boolean {
    return this.set([...(add ? this.list : []), { from: at, to: at }]);
  }

  /** Moves the far corner of the last range, or starts one there. */
  extend(to: PivotCellKey): boolean {
    const last = this.list.at(-1);
    if (!last) return this.start(to, false);
    return this.set([...this.list.slice(0, -1), { from: last.from, to }]);
  }

  /** The ranges as rectangles of the lines of `lines`; those with a corner gone leave. */
  rects(lines: Lines): readonly PivotCellRect[] {
    const placed = this.placed;
    if (placed?.lines === lines) return placed.rects;
    const rects: PivotCellRect[] = [];
    const ends: { from: { row: number; column: number }; to: { row: number; column: number } }[] = [];
    const kept: PivotCellRangeKeys[] = [];
    for (const r of this.list) {
      const top = lines.rows.indexOf(r.from.row);
      const bottom = lines.rows.indexOf(r.to.row);
      const start = lines.columns.indexOf(r.from.column);
      const end = lines.columns.indexOf(r.to.column);
      if (top < 0 || bottom < 0 || start < 0 || end < 0) continue;
      kept.push(r);
      ends.push({ from: { row: top, column: start }, to: { row: bottom, column: end } });
      rects.push({ top: Math.min(top, bottom), bottom: Math.max(top, bottom), start: Math.min(start, end), end: Math.max(start, end) });
    }
    this.list = kept;
    this.placed = { lines, rects, ends };
    return rects;
  }

  /** The corners of the ranges as places of the lines of `lines`; those with a corner gone leave. */
  ends(lines: Lines): { from: { row: number; column: number }; to: { row: number; column: number } }[] {
    this.rects(lines);
    return this.placed!.ends;
  }

  /** Whether the cell of row line `row` and column line `column` of `lines` is in a range. */
  has(lines: Lines, row: number, column: number): boolean {
    return this.rects(lines).some((r) => row >= r.top && row <= r.bottom && column >= r.start && column <= r.end);
  }

  /** The number of cells in the ranges, each once. */
  size(lines: Lines): number {
    const rects = this.rects(lines);
    if (rects.length < 2) return rects.reduce((n, r) => n + (r.bottom - r.top + 1) * (r.end - r.start + 1), 0);
    return this.cells(lines).length;
  }

  /** The cells in a range, each once, row by row and in each row by column: places of the lines of `lines`. */
  cells(lines: Lines): { row: number; column: number }[] {
    const rects = this.rects(lines);
    const out: { row: number; column: number }[] = [];
    if (!rects.length) return out;
    const top = Math.min(...rects.map((r) => r.top));
    const bottom = Math.max(...rects.map((r) => r.bottom));
    for (let row = top; row <= bottom; row++) {
      const columns = new Set<number>();
      for (const r of rects) if (row >= r.top && row <= r.bottom) for (let c = r.start; c <= r.end; c++) columns.add(c);
      for (const column of [...columns].sort((a, b) => a - b)) out.push({ row, column });
    }
    return out;
  }
}
