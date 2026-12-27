import { reactive, untracked } from '@motifx/core';
import { data } from '@motifx-community/data';
import { fillTemplate } from '../../../core/fill-template';
import type { TreeListNodeSummaryItem } from '../../treelist/tree-list-node-summary-item';
import type { GridModel } from './GridModel';
import type { TreeNode } from './tree-node';

/** A row's summary in a column: its value and its text. */
export interface TreeSummaryCell {
  readonly value: unknown;
  readonly text: string;
  /** The text is the value as its column formats it (no `displayFormat`, no `customizeText`). */
  readonly plain: boolean;
  readonly type: NonNullable<TreeListNodeSummaryItem['summaryType']>;
}

/**
 * A tree's node summaries (`nodeSummary`): in a column, each row with rows below it shows a summary of them. Values are
 * read from the rows the tree holds now, unsaved edits included, and kept until the rows, the edits or the items change.
 */
export class TreeSummaries<T> {
  /** Called when the items changed (the grid tells its views). */
  notify: ((name: string) => void) | null = null;
  /** Raised when the items change. Reactive. */
  readonly state = reactive({ version: 0 });
  private memo: { keys: readonly unknown[]; cells: Map<string, TreeSummaryCell | null> } | null = null;

  constructor(
    private readonly model: GridModel<T>,
    private readonly items: () => readonly TreeListNodeSummaryItem<T>[] | null | undefined,
  ) {}

  /** The items changed: every value is worked out again. */
  changed() {
    this.state.version++;
    this.notify?.('treeSummary');
  }

  /** Whether a column shows a summary. Reactive. */
  has(field: string): boolean {
    void this.state.version;
    return !!this.itemOf(field);
  }

  /** The summary a row shows in a column; `null` when the column has none or the row has no rows below it. Reactive. */
  cell(row: T, field: string): TreeSummaryCell | null {
    void this.state.version;
    const item = this.itemOf(field);
    if (!item) return null;
    const { model } = this;
    const node = model.data.treeNodeOf(row);
    if (!node) return null;
    if (item.valueField !== undefined) return model.treeCanOpen(node) ? this.made(item, row, untracked(() => data.getField(row, item.valueField!))) : null;
    if (!node.children.length) return null;
    // Kept while the rows, the edits and the items are the ones they were.
    const keys = [model.data.treeView(), model.state.edits, model.state.version, this.items()];
    if (!this.memo || keys.some((k, i) => k !== this.memo!.keys[i])) this.memo = { keys, cells: new Map() };
    const id = `${field}\u0000${node.id}`;
    let cell = this.memo.cells.get(id);
    if (cell === undefined) {
      cell = untracked(() => this.work(item, node, row));
      this.memo.cells.set(id, cell);
    }
    return cell;
  }

  private itemOf(field: string): TreeListNodeSummaryItem<T> | undefined {
    return this.items()?.find((i) => i.column === field);
  }

  /** The summary of the rows below `node`: the rows after it in tree order while they are deeper. */
  private work(item: TreeListNodeSummaryItem<T>, node: TreeNode, row: T): TreeSummaryCell | null {
    const { model } = this;
    const view = model.data.treeView();
    if (!view) return null;
    const col = model.columns.get(item.column);
    const rows: T[] = [];
    for (let d = node.data + 1; d <= node.data + node.size && d < view.nodes.length; d++) {
      const below = view.nodes[d];
      if (item.leavesOnly && below.children.length) continue;
      const r = model.rowOfTreeNode(below);
      if (r !== undefined) rows.push(r);
    }
    const type = item.summaryType ?? 'sum';
    if (type === 'custom') return this.made(item, row, item.calculate ? item.calculate(rows, row) : undefined);
    if (type === 'count') return this.made(item, row, rows.length);
    let sum = 0;
    let count = 0;
    let low: unknown = undefined;
    let high: unknown = undefined;
    for (const r of rows) {
      const v = model.value(model.rowIdOf(r), r, col);
      if (data.isEmpty(v)) continue;
      count++;
      if (typeof v === 'number') sum += v;
      if (low === undefined || less(v, low)) low = v;
      if (high === undefined || less(high, v)) high = v;
    }
    const value = type === 'sum' ? sum : type === 'avg' ? (count ? sum / count : null) : type === 'min' ? low : high;
    return this.made(item, row, value ?? null);
  }

  private made(item: TreeListNodeSummaryItem<T>, row: T, value: unknown): TreeSummaryCell {
    const { model } = this;
    const type = item.summaryType ?? 'sum';
    const col = model.columns.get(item.column);
    const formatter = model.formatter;
    const valueText = data.isEmpty(value) ? '' : type === 'count' && typeof value === 'number' ? formatter.count(value) : formatter.text(col, row, value);
    const plain = !item.customizeText && item.displayFormat === undefined;
    const text = item.customizeText ? item.customizeText({ value, valueText }) : plain || !valueText ? valueText : fillTemplate(item.displayFormat!, { 0: valueText });
    return { value, text, plain, type };
  }
}

/** Whether `a` comes before `b`: numbers, dates and texts. */
function less(a: unknown, b: unknown): boolean {
  const x = a instanceof Date ? a.getTime() : a;
  const y = b instanceof Date ? b.getTime() : b;
  return typeof x === typeof y ? (x as number) < (y as number) : String(x) < String(y);
}
