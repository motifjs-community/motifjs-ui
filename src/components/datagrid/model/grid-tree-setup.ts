import type { GridTreeFilterMode } from './grid-tree-filter-mode';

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
  /** Rows that load when their parent first opens (`loadChildren`, a source read on demand). */
  lazy?: GridTreeLazy<T>;
  /** How filtered rows show; read on every load (`withAncestors` when not given). */
  filterMode?: () => GridTreeFilterMode;
}

/** How a tree loads its rows on demand. */
export interface GridTreeLazy<T> {
  /** Whether a row has rows below it before they load: `false` for none, `undefined` when it is not known. */
  hasChildren: (row: T) => boolean | undefined;
  /** The rows right below a row. */
  load: (parent: T) => Promise<readonly T[]>;
  /** Holds rows that loaded below a row; the grid reads its rows again after. */
  add: (parent: T, rows: readonly T[]) => void;
  /** Waits for the roots before the rows are read, when they load too; resolved at once when they need not. */
  ready: () => Promise<void>;
  /** Drops every row that loaded, the roots too: they load again. */
  clear: () => void;
}
