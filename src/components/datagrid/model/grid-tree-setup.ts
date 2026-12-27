import type { data } from '@motifx-community/data';
import type { TreeListNodeSummaryItem } from '../../treelist/tree-list-node-summary-item';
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
  /** Selecting a row selects the rows below it, and a row is selected while every row below it is; read on every change. */
  recursiveSelection?: () => boolean;
  /** Where saved rows are written as well (a source read on demand): the grid holds them after it took them. */
  writes?: data.DataAdapter<T, unknown>;
  /** A row was added through the grid: it goes into the rows given too (below its parent in nested rows). */
  inserted?: (row: T) => void;
  /** A row was removed through the grid: it leaves the rows given too. */
  removed?: (key: unknown) => void;
  /**
   * Moves a row below `parent` (`undefined`: a root), before `before`, a row beside it there (`undefined`: last), in the
   * rows given or the source; the grid reads its rows again after. Without it, rows do not move in the tree.
   */
  move?: (row: T, parent: T | undefined, before: T | undefined) => void | Promise<void>;
  /** The summaries of the rows below a row, by column (`nodeSummary`); read as they show. */
  nodeSummary?: () => readonly TreeListNodeSummaryItem<T>[] | null | undefined;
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
