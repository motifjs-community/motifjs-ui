/** How a grid whose rows are a tree (`TreeList`) reads them; given once, when the grid is created. */
export interface GridTreeSetup<T> {
  /** The key of a row's parent; `null` or `undefined` for a root. */
  parentKey: (row: T) => unknown;
  /** The rows the grid holds, from the rows given (`rows`): nested rows become one list of every row. */
  rows?: (given: readonly T[]) => T[];
  /** Whether every row starts open. */
  autoExpandAll: boolean;
  /** The column that shows the tree (the indent and the arrow); the first visible column by default. */
  treeColumn?: string;
}
