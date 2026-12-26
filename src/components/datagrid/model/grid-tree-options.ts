import type { TreeNode } from './tree-node';

/** How `GridData` arranges rows held in memory as a tree. */
export interface GridTreeOptions<T> {
  /** The key of a row's parent; `null` or `undefined` for a root. A row whose parent is not among the rows is a root too. */
  parentKey: (row: T) => unknown;
  /** Whether the rows below a row show. */
  expanded: (node: TreeNode) => boolean;
}
