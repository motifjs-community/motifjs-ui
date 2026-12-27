import type { TreeNode } from '../model/tree-node';

/** Where a row dragged in a tree lands: below `parent` (`null`: a root), before `before` (`null`: after the last one). */
export interface TreeDropPlace {
  parent: TreeNode | null;
  before: TreeNode | null;
}

/** A tree's part in row dragging (`TreeList`): where a drop lands, the move itself, and the keys that move a row. */
export interface RowDragTree<T> {
  /**
   * Where `row` lands dropped onto grid row `inside`, or before grid row `before` (-1: after the last row); `null`
   * where it may not go (into its own branch).
   */
  place(row: T, at: { inside: number; before: number }): TreeDropPlace | null;
  /** Moves `row` there. Resolves to whether it moved (`onRowReordering` may keep it). */
  drop(row: T, place: TreeDropPlace): Promise<boolean>;
  /**
   * A key on a row: `step` is `up` or `down` for the keys that move a row a place, else Alt+Shift+Right and Left move it
   * below the row before it and out beside its parent. Resolves to whether it moved; `null` for another key.
   */
  key(e: KeyboardEvent, row: T, step: 'up' | 'down' | null): Promise<boolean> | null;
}
