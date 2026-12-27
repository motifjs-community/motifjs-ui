import type { Bind } from '@motifx/core';
import type { DataGridProps } from '../datagrid/data-grid-props';
import type { GridRowReorderedEventArgs } from '../datagrid/grid-row-reordered-event-args';
import type { GridRowReorderingEventArgs } from '../datagrid/grid-row-reordering-event-args';
import type { ItemField } from '../../parts/list/item-field';
import type { TreeListDeleteMode } from './tree-list-delete-mode';
import type { TreeListFilterMode } from './tree-list-filter-mode';
import type { TreeListNodeSummaryItem } from './tree-list-node-summary-item';

/**
 * A `TreeList`'s props: every `DataGrid` prop (columns, editing, selection, filters, export …) but grouping, and how its
 * rows make a tree. `rowKey` is `'id'` by default. A `dataSource` with `loadMode: 'all'` is read whole; any other is read
 * on demand: the roots first (`parentField` blank, or `rootValue`), then the rows below a row (`parentField` = its key)
 * the first time it opens.
 */
export interface TreeListProps<T> extends DataGridProps<T> {
  /**
   * Flat rows: the key of a row's parent. The default is `'parentId'`. Setting it, or rows with a `parentId`, makes the
   * rows flat; a row whose parent is empty, `rootValue` or not among the rows is a root.
   */
  parentField?: ItemField<T>;
  /** Nested rows: the rows right below a row. The default is `'children'`. */
  childrenField?: ItemField<T>;
  /** Flat rows: the parent key of the roots, besides `null` and `undefined`. */
  rootValue?: unknown;
  /**
   * Whether a row has rows below it before they load (`loadChildren`, a source read on demand): `false` for none, so
   * the row has no arrow. The default is `'hasChildren'`. A row that does not say keeps its arrow until it opens empty.
   */
  hasChildrenField?: ItemField<T>;
  /**
   * Loads the rows right below a row the first time it opens. The row shows busy meanwhile; a failure marks it, raises
   * `onDataErrorOccurred`, and opening it again tries again.
   */
  loadChildren?: (row: T) => readonly T[] | Promise<readonly T[]>;
  /** Opens every row at the start. Rows read on demand then load level by level. The default is `false`. */
  autoExpandAll?: boolean;
  /**
   * The keys of the open rows. Rows opened and closed by the user show in it, and in `onRowExpanded` / `onRowCollapsed`.
   * Rows read on demand that are open load their rows below once they show.
   */
  expandedKeys?: Bind<readonly unknown[]>;
  /**
   * How filtered rows show (filters, the search, the header filter): `withAncestors` (the default) the rows that match
   * and the rows above them; `fullBranch` those and every row below a row that matches; `matchOnly` the rows that match
   * alone, as a flat list. While filtered every row shows open; the open rows before come back after.
   */
  filterMode?: Bind<TreeListFilterMode>;
  /**
   * With several rows selected (`settings.selection: 'multiple'`): selecting a row selects the rows below it, a row is
   * selected while every row below it is, and its check box is mixed while only some are. The default is `false`.
   */
  recursiveSelection?: Bind<boolean>;
  /** What deleting a row with rows below it does: `cascade` (the default) deletes them too, `restrict` deletes none of it. */
  deleteMode?: Bind<TreeListDeleteMode>;
  /**
   * Summaries of the rows below a row: each item names a column, whose cell in every row with rows below it shows the
   * sum, count, minimum, maximum, average or a value of your own of those rows, in place of the row's own value.
   */
  nodeSummary?: Bind<readonly TreeListNodeSummaryItem<T>[]>;
  /** The column that shows the tree: the indent and the arrow. The default is the first visible column. */
  treeColumn?: string;
  /**
   * Occurs before a row moves: dropped (`rowDragging`), moved with the keys, or by `moveNode()`. `e` names the row, the
   * row it goes below and its place there. Set `e.cancel = true` to keep it where it is.
   */
  onRowReordering?: (e: GridRowReorderingEventArgs<T>) => void;
  /** Occurs after a row moved, the data with it. */
  onRowReordered?: (e: GridRowReorderedEventArgs<T>) => void;
}
