/** A row of a tree as the grid holds it: where it stands among the rows in tree order and in the tree. */
export interface TreeNode {
  /** The row's key as text: it names the row across loads. */
  readonly id: string;
  /** Index of the row among the rows in tree order: every row, open or not, each before the rows below it. */
  readonly data: number;
  /** 0 for a root. */
  readonly level: number;
  readonly parent: TreeNode | null;
  /** The rows right below it, in order. */
  readonly children: readonly TreeNode[];
  /** Rows below it, every level. */
  readonly size: number;
  /** Its place among its parent's children (or the roots), from 0. */
  readonly index: number;
}
