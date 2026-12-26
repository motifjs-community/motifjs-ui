import type { Bind, IBaseProp } from '@motifx/core';
import { DataGrid } from '../datagrid/DataGrid';
import type { DataGridProps } from '../datagrid/data-grid-props';
import type { GridTreeSetup } from '../datagrid/model/grid-tree-setup';
import { readItemField } from '../../parts/list/read-item-field';
import type { TreeListNode } from './tree-list-node';
import type { TreeListProps } from './tree-list-props';

/**
 * A table whose rows make a tree: every row has the columns of a `DataGrid`, and the rows below a row show while it is
 * open. Rows come flat, each with its parent's key (`parentField`), or nested (`childrenField`). Everything a
 * `DataGrid` does but grouping is here: editing, selection, filters, search, summaries, export, virtual scrolling. The
 * tree column (the first visible one, or `treeColumn`) shows each row's level and its arrow; Right and Left there open
 * and close a row, and move to the row below or above it.
 */
export class TreeList<T = any> extends DataGrid<T> {
  /** The open rows changed here: `expandedKeys` takes them without opening them again. */
  private ownChange = false;

  constructor(props: IBaseProp<TreeListProps<T>>) {
    super(props as IBaseProp<DataGridProps<T>>);
    const own = (this.props ?? {}) as TreeListProps<T>;
    if (own.expandedKeys !== undefined) this.bindProperty('expandedKeys', own.expandedKeys);
  }

  override onConfigured() {
    super.onConfigured();
    this.class.add('mx-tree-list');
  }

  /** The keys of the open rows that have rows below them, in tree order. */
  get expandedKeys(): unknown[] {
    return this.treeOpenKeys();
  }
  set expandedKeys(value: Bind<readonly unknown[]>) {
    this.assignProperty('expandedKeys', value);
  }

  /** Opens the row with this key. Returns whether it opened: a row with nothing below it, or one already open, does not. */
  override expandRow(key: unknown): boolean {
    return this.setTreeRowOpen(key, true);
  }

  /** Closes the row with this key. Returns whether it closed. */
  override collapseRow(key: unknown): boolean {
    return this.setTreeRowOpen(key, false);
  }

  /** Whether the rows below the row with this key show. Reactive. */
  override isRowExpanded(key: unknown): boolean {
    return this.isTreeRowOpen(key);
  }

  /** Opens every row. */
  override expandAll(): void {
    this.setTreeAllOpen(true);
  }

  /** Closes every row. */
  override collapseAll(): void {
    this.setTreeAllOpen(false);
  }

  /** The row with this key and where it stands in the tree; `null` when it is not among the rows. */
  getNode(key: unknown): TreeListNode<T> | null {
    const node = this.treeNodeOfKey(key);
    const row = node ? this.rowOfTreeNode(node) : undefined;
    if (!node || row === undefined) return null;
    const keyOf = (n: typeof node) => {
      const r = this.rowOfTreeNode(n);
      return r === undefined ? undefined : this.treeRowKey(r);
    };
    return {
      key: this.treeRowKey(row),
      row,
      level: node.level,
      parentKey: node.parent ? keyOf(node.parent) : null,
      childKeys: node.children.map(keyOf),
      hasChildren: node.children.length > 0,
      expanded: this.isTreeRowOpen(this.treeRowKey(row)),
    };
  }

  protected override treeSetup(props: DataGridProps<T>): GridTreeSetup<T> {
    const own = props as TreeListProps<T>;
    // A tree names its rows by key: the parents are keys.
    if (own.rowKey === undefined) own.rowKey = 'id';
    const rowKey = own.rowKey;
    const keyOf = (row: T): unknown => (typeof rowKey === 'function' ? rowKey(row) : readItemField(row, rowKey, 'id'));
    const parents = new WeakMap<object, T>();
    let nested = false;
    return {
      autoExpandAll: !!own.autoExpandAll,
      treeColumn: own.treeColumn,
      rows: (given) => {
        // Flat unless `childrenField` says otherwise and no `parentField` does; without either, rows with a `parentId`.
        nested = own.parentField === undefined && (own.childrenField !== undefined || !given.some((row) => readItemField(row, undefined, 'parentId') !== undefined));
        // Flat rows are held as given, so saved edits and new rows go into the app's own array.
        if (!nested) return given as T[];
        const out: T[] = [];
        const stack: { row: T; parent: T | undefined }[] = [];
        for (let i = given.length - 1; i >= 0; i--) stack.push({ row: given[i], parent: undefined });
        while (stack.length) {
          const { row, parent } = stack.pop()!;
          if (row !== null && typeof row === 'object') {
            if (parent === undefined) parents.delete(row);
            else parents.set(row, parent);
          }
          out.push(row);
          const kids = readItemField(row, own.childrenField, 'children');
          if (Array.isArray(kids)) for (let i = kids.length - 1; i >= 0; i--) stack.push({ row: kids[i] as T, parent: row });
        }
        return out;
      },
      parentKey: (row) => {
        if (nested) {
          const parent = row !== null && typeof row === 'object' ? parents.get(row) : undefined;
          return parent === undefined ? null : keyOf(parent);
        }
        const key = readItemField(row, own.parentField, 'parentId');
        return own.rootValue !== undefined && key === own.rootValue ? null : key;
      },
    };
  }

  protected override applyProperty(name: string, value: unknown): void {
    super.applyProperty(name, value);
    if (name === 'expandedKeys' && !this.ownChange) this.setTreeOpenKeys((value as readonly unknown[] | null | undefined) ?? []);
  }

  protected override treeToggled(): void {
    this.ownChange = true;
    try {
      this.changeProperty('expandedKeys', this.treeOpenKeys());
    } finally {
      this.ownChange = false;
    }
  }
}
