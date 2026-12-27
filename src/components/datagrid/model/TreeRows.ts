import type { GroupItemEntry } from './group-item-entry';
import type { RowPlaces } from './row-places';
import type { TreeNode } from './tree-node';

/** A run of the list: data rows `from` to `to - 1` (in tree order), shown from place `at`. */
interface Run {
  at: number;
  from: number;
  to: number;
}

/**
 * A tree's rows as one list, the way they show: each root, then, while a row is open, the rows below it. A closed row
 * hides every row below it. Rows below an open row follow it in tree order, so the list is kept as runs of rows in a
 * row, and finding a place is a binary search however many rows there are.
 */
export class TreeRows implements RowPlaces {
  readonly size: number;
  private readonly runs: Run[] = [];

  constructor(
    readonly roots: readonly TreeNode[],
    /** Every node by its index in tree order. */
    readonly nodes: readonly TreeNode[],
    readonly expanded: (node: TreeNode) => boolean,
  ) {
    let at = 0;
    const stack: TreeNode[] = [];
    for (let r = roots.length - 1; r >= 0; r--) stack.push(roots[r]);
    while (stack.length) {
      const node = stack.pop()!;
      const last = this.runs[this.runs.length - 1];
      if (last && last.to === node.data) last.to++;
      else this.runs.push({ at, from: node.data, to: node.data + 1 });
      at++;
      if (!node.children.length || !expanded(node)) continue;
      for (let c = node.children.length - 1; c >= 0; c--) stack.push(node.children[c]);
    }
    this.size = at;
  }

  get rowCount(): number {
    return this.nodes.length;
  }

  /** Every place is a data row. */
  get shownRowCount(): number {
    return this.size;
  }

  itemAt(i: number): GroupItemEntry | null {
    if (i < 0 || i >= this.size) return null;
    const run = this.runs[this.runAt(i)];
    return { node: null, data: run.from + i - run.at, footer: false };
  }

  /** The node shown at place `i`, or `null` past the end. */
  nodeAt(i: number): TreeNode | null {
    const entry = this.itemAt(i);
    return entry ? this.nodes[entry.data] : null;
  }

  placeOfRow(d: number): number {
    let lo = 0;
    let hi = this.runs.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const run = this.runs[mid];
      if (d < run.from) hi = mid - 1;
      else if (d >= run.to) lo = mid + 1;
      else return run.at + d - run.from;
    }
    return -1;
  }

  /** Where a row shows: its own place, else the place of the topmost closed row above it. */
  shownPlaceOfRow(d: number): number {
    const own = this.placeOfRow(d);
    if (own >= 0) return own;
    const node = this.nodes[d];
    if (!node) return -1;
    let hiding: TreeNode | null = null;
    for (let above = node.parent; above; above = above.parent) if (!this.expanded(above)) hiding = above;
    return hiding ? this.placeOfRow(hiding.data) : -1;
  }

  rowsBetween(first: number, end: number): [number, number][] {
    const out: [number, number][] = [];
    if (end <= first || !this.runs.length) return out;
    for (let r = this.runAt(Math.max(0, first)); r < this.runs.length; r++) {
      const run = this.runs[r];
      if (run.at >= end) break;
      const from = run.from + Math.max(0, first - run.at);
      const to = run.from + Math.min(run.to - run.from, end - run.at);
      if (to > from) out.push([from, to]);
    }
    return out;
  }

  private runAt(i: number): number {
    let lo = 0;
    let hi = this.runs.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (this.runs[mid].at <= i) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  }
}
