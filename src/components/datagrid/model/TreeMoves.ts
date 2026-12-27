import { untracked } from '@motifx/core';
import { data } from '@motifx-community/data';
import type { GridRowReorderingEventArgs } from '../grid-row-reordering-event-args';
import type { RowDragTree, TreeDropPlace } from '../view/row-drag-tree';
import type { GridModel } from './GridModel';
import type { TreeNode } from './tree-node';

/** What moving a tree's rows asks of the grid. */
export interface TreeMovesHost {
  /** Loads the rows below a row, which opens, before a row goes there (rows that load on demand). */
  load(node: TreeNode): Promise<void>;
  /** Opens the row with this key, so that the row moved below it shows. */
  open(key: unknown): void;
  /** Whether the page reads right to left: Alt+Shift+Left then moves a row in. */
  isRtl(): boolean;
}

/** Whether `node` is `top` or a row below it. */
function within(node: TreeNode, top: TreeNode): boolean {
  for (let n: TreeNode | null = node; n; n = n.parent) if (n === top) return true;
  return false;
}

/**
 * Moving a tree's rows (`TreeList`): where a dragged row lands (below a row, before a row beside it), the moves of the
 * keys (a place up or down among the rows beside it, below the row before it, out beside its parent) and `moveNode()`.
 * Each move raises `onRowReordering` (it can be canceled), moves the row in the data (`GridTreeSetup.move`), opens the
 * row it went below, is announced, and raises `onRowReordered`. A row does not go into its own branch.
 */
export class TreeMoves<T> implements RowDragTree<T> {
  constructor(
    private readonly model: GridModel<T>,
    private readonly host: TreeMovesHost,
  ) {}

  place(row: T, at: { inside: number; before: number }): TreeDropPlace | null {
    const { model } = this;
    const node = this.nodeOf(row);
    if (!node) return null;
    // Where it is now is no place to go: it shows no drop there.
    const last = (n: TreeNode) => n.index === this.besideOf(n.parent).length - 1;
    if (at.inside >= 0) {
      const target = model.treeNodeAt(at.inside);
      if (!target || within(target, node) || (node.parent === target && last(node))) return null;
      return { parent: target, before: null };
    }
    const below = at.before >= 0 ? model.treeNodeAt(at.before) : null;
    if (!below) return node.parent === null && last(node) ? null : { parent: null, before: null };
    // Right above the row or right above the row after it is where it is; between it and the rows below it is in its own branch.
    if (within(below, node) || (below.parent === node.parent && below.index === node.index + 1)) return null;
    return { parent: below.parent, before: below };
  }

  drop(row: T, place: TreeDropPlace): Promise<boolean> {
    const { model } = this;
    const parent = place.parent ? model.rowOfTreeNode(place.parent) : undefined;
    const before = place.before ? model.rowOfTreeNode(place.before) : undefined;
    return this.moveTo(row, parent, before);
  }

  key(e: KeyboardEvent, row: T, step: 'up' | 'down' | null): Promise<boolean> | null {
    let move: 'up' | 'down' | 'in' | 'out' | null = step;
    if (!move && e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      move = (e.key === 'ArrowRight') !== this.host.isRtl() ? 'in' : 'out';
    }
    if (!move) return null;
    const { model } = this;
    const node = this.nodeOf(row);
    if (!node) return Promise.resolve(false);
    const beside = this.besideOf(node.parent);
    const i = beside.indexOf(node);
    const rowOf = (n: TreeNode | undefined | null) => (n ? model.rowOfTreeNode(n) : undefined);
    const refuse = (text: 'gridRowMoveFirst' | 'gridRowMoveLast' | 'gridTreeRowNoIndent' | 'gridTreeRowNoOutdent') => {
      model.announce(model.text(text));
      return Promise.resolve(false);
    };
    switch (move) {
      case 'up':
        return i <= 0 ? refuse('gridRowMoveFirst') : this.moveTo(row, rowOf(node.parent), rowOf(beside[i - 1]));
      case 'down':
        return i >= beside.length - 1 ? refuse('gridRowMoveLast') : this.moveTo(row, rowOf(node.parent), rowOf(beside[i + 2]));
      case 'in':
        // Below the row before it, after the rows already there.
        return i <= 0 ? refuse('gridTreeRowNoIndent') : this.moveTo(row, rowOf(beside[i - 1]), undefined);
      default: {
        // Out beside its parent, right after it.
        const parent = node.parent;
        if (!parent) return refuse('gridTreeRowNoOutdent');
        const around = this.besideOf(parent.parent);
        return this.moveTo(row, rowOf(parent.parent), rowOf(around[around.indexOf(parent) + 1]));
      }
    }
  }

  /**
   * Moves `row` below `parent` (`undefined`: a root), before `before`, a row beside it there (`undefined`: last). The rows
   * below a parent that load on demand load first. Resolves to whether it moved.
   */
  async moveTo(row: T, parent: T | undefined, before: T | undefined): Promise<boolean> {
    const { model } = this;
    if (before === row) return false;
    let node = this.nodeOf(row);
    let parentNode = parent === undefined ? null : this.nodeOf(parent);
    if (!node || (parent !== undefined && !parentNode) || (parentNode && within(parentNode, node))) return false;
    if (parentNode && model.treeNeedsLoad(parentNode)) {
      await this.host.load(parentNode);
      node = this.nodeOf(row);
      parentNode = this.nodeOf(parent!);
      if (!node || !parentNode) return false;
    }
    const adapter = model.data.source.adapter;
    const keyOf = (n: TreeNode | null) => {
      const r = n ? model.rowOfTreeNode(n) : undefined;
      return r === undefined ? null : adapter.keyOf(r);
    };
    const others = this.besideOf(parentNode).filter((n) => n !== node);
    const at = before === undefined ? -1 : others.findIndex((n) => model.rowOfTreeNode(n) === before);
    const index = at < 0 ? others.length : at;
    const fromIndex = this.besideOf(node.parent).indexOf(node);
    if (node.parent === parentNode && index === fromIndex) return false;
    const key = adapter.keyOf(row);
    const e: GridRowReorderingEventArgs<T> = { key, row, parentKey: keyOf(parentNode), index, fromParentKey: keyOf(node.parent), fromIndex, cancel: false };
    model.events.rowReordering.fire(e);
    if (e.cancel) return false;
    const next = index < others.length ? model.rowOfTreeNode(others[index]) : undefined;
    try {
      await model.treeMoveRow(row, parent, next);
    } catch (error) {
      model.announce(model.text('gridSaveFailed'));
      model.events.tell(model.events.dataErrorOccurred, () => ({ error: data.DataError.from(error, 'save'), operation: 'save' as const, row }));
      return false;
    }
    await model.data.source.reload();
    if (parent !== undefined) this.host.open(e.parentKey);
    const now = this.nodeOf(row);
    if (now) {
      const f = model.formatter;
      model.announce(model.text('gridTreeRowMoved', { level: f.count(now.level + 1), position: f.count(now.index + 1), count: f.count(this.besideOf(now.parent).length) }));
    }
    const { cancel: _, ...done } = e;
    model.events.rowReordered.fire(done);
    return true;
  }

  private nodeOf(row: T): TreeNode | null {
    return untracked(() => this.model.data.treeNodeOf(row));
  }

  /** The rows right below `parent`, or the roots. */
  private besideOf(parent: TreeNode | null): readonly TreeNode[] {
    return parent ? parent.children : (untracked(() => this.model.data.treeView())?.roots ?? []);
  }
}
