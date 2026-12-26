import type { Bind } from '@motifx/core';
import type { DataGridProps } from '../datagrid/data-grid-props';
import type { ItemField } from '../../parts/list/item-field';

/**
 * A `TreeList`'s props: every `DataGrid` prop (columns, editing, selection, filters, export …) but grouping, and how its
 * rows make a tree. `rowKey` is `'id'` by default.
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
  /** Opens every row at the start. The default is `false`. */
  autoExpandAll?: boolean;
  /** The keys of the open rows. Rows opened and closed by the user show in it, and in `onRowExpanded` / `onRowCollapsed`. */
  expandedKeys?: Bind<readonly unknown[]>;
  /** The column that shows the tree: the indent and the arrow. The default is the first visible column. */
  treeColumn?: string;
}
