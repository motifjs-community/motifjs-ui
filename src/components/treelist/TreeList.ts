import { read, untracked, type Bind, type IBaseProp } from '@motifx/core';
import { data } from '@motifx-community/data';
import { DataGrid } from '../datagrid/DataGrid';
import type { DataGridProps } from '../datagrid/data-grid-props';
import type { GridTreeLazy, GridTreeSetup } from '../datagrid/model/grid-tree-setup';
import { readItemField } from '../../parts/list/read-item-field';
import type { TreeListNode } from './tree-list-node';
import type { TreeListFilterMode } from './tree-list-filter-mode';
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
  /** Built: a change of `filterMode` reads the rows again. */
  private started = false;

  constructor(props: IBaseProp<TreeListProps<T>>) {
    super(props as IBaseProp<DataGridProps<T>>);
    const own = (this.props ?? {}) as TreeListProps<T>;
    if (own.expandedKeys !== undefined) this.bindProperty('expandedKeys', own.expandedKeys);
    if (own.filterMode !== undefined) this.bindProperty('filterMode', own.filterMode);
    this.started = true;
  }

  /** How filtered rows show: `withAncestors` (the default), `fullBranch` or `matchOnly`. */
  get filterMode(): TreeListFilterMode {
    return this.peekProperty<TreeListFilterMode>('filterMode') ?? 'withAncestors';
  }
  set filterMode(value: Bind<TreeListFilterMode>) {
    this.assignProperty('filterMode', value);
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

  /**
   * Rows that load on demand (`loadChildren`, a `dataSource` read on demand) load again: every row that loaded is
   * dropped, the roots of a source too, and the open rows close where their rows below are gone.
   */
  reloadRows(): void {
    this.reloadTree();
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
      hasChildren: this.treeNodeCanOpen(node),
      expanded: this.isTreeRowOpen(this.treeRowKey(row)),
    };
  }

  protected override treeSetup(props: DataGridProps<T>): GridTreeSetup<T> {
    const own = props as TreeListProps<T>;
    // A tree names its rows by key: the parents are keys.
    if (own.rowKey === undefined) own.rowKey = 'id';
    const rowKey = own.rowKey;
    const keyOf = (row: T): unknown => (typeof rowKey === 'function' ? rowKey(row) : readItemField(row, rowKey, 'id'));
    // A source read on demand gives the roots first, and the rows below a row when it first opens; the grid holds them.
    const given = untracked(() => read(own.dataSource));
    const remote = given && given.loadMode !== 'all' ? given : null;
    if (remote) {
      own.dataSource = undefined;
      own.rows = [];
    }
    const parentField = typeof own.parentField === 'string' ? own.parentField : 'parentId';
    const loadChildren = own.loadChildren;
    // The parents of nested rows and of rows that loaded below a row.
    const parents = new WeakMap<object, T>();
    const isObject = (row: T): row is T & object => row !== null && typeof row === 'object';
    let nested = false;
    let roots: readonly T[] = [];
    let rootsLoad: Promise<void> | null = null;
    let loaded: T[] = [];
    /** Every row of these, and of the rows nested in them, below `parent`, in tree order. */
    const flatten = (list: readonly T[], parent: T | undefined, out: T[]) => {
      const stack: { row: T; parent: T | undefined }[] = [];
      for (let i = list.length - 1; i >= 0; i--) stack.push({ row: list[i], parent });
      while (stack.length) {
        const { row, parent: above } = stack.pop()!;
        if (isObject(row)) {
          if (above === undefined) parents.delete(row);
          else parents.set(row, above);
        }
        out.push(row);
        if (!nested) continue;
        const kids = readItemField(row, own.childrenField, 'children');
        if (Array.isArray(kids)) for (let i = kids.length - 1; i >= 0; i--) stack.push({ row: kids[i] as T, parent: row });
      }
    };
    // The source's own filter holds for every read.
    const query = (filter: data.FilterExpression) => remote!.adapter.load({ filter: data.and(remote!.filter, filter), sort: remote!.sort }).then((result) => result.rows);
    const lazy: GridTreeLazy<T> | undefined =
      remote || loadChildren
        ? {
            hasChildren: (row) => {
              const has = readItemField(row, own.hasChildrenField, 'hasChildren');
              return typeof has === 'boolean' ? has : undefined;
            },
            load: (parent) => (loadChildren ? Promise.resolve(loadChildren(parent)) : query(data.where(parentField, '=', keyOf(parent)))),
            add: (parent, rows) => {
              const out: T[] = [];
              flatten(rows, parent, out);
              loaded = loaded.concat(out);
            },
            ready: () => {
              if (!remote) return Promise.resolve();
              // One wait for every read; a failed one is tried again by the next (the grid's Retry).
              rootsLoad ??= query(own.rootValue === undefined ? data.where(parentField, 'isblank') : data.where(parentField, '=', own.rootValue)).then(
                (rows) => void (roots = rows),
                (error: unknown) => {
                  rootsLoad = null;
                  throw error;
                },
              );
              return rootsLoad;
            },
            clear: () => {
              roots = [];
              rootsLoad = null;
              loaded = [];
            },
          }
        : undefined;
    return {
      autoExpandAll: !!own.autoExpandAll,
      treeColumn: own.treeColumn,
      lazy,
      // Read when the rows load, long after the constructor: the property holds it by then.
      filterMode: () => this.filterMode,
      rows: (list) => {
        // Flat unless `childrenField` says otherwise and no `parentField` does; without either, rows with a `parentId`.
        nested = !remote && own.parentField === undefined && (own.childrenField !== undefined || !list.some((row) => readItemField(row, undefined, 'parentId') !== undefined));
        // Flat rows are held as given, so saved edits and new rows go into the app's own array (until rows load below one).
        let out: T[];
        if (remote) out = roots.slice();
        else if (nested) flatten(list, undefined, (out = []));
        else out = list as T[];
        return loaded.length ? out.concat(loaded) : out;
      },
      parentKey: (row) => {
        const parent = isObject(row) ? parents.get(row) : undefined;
        if (parent !== undefined) return keyOf(parent);
        if (nested) return null;
        const key = readItemField(row, own.parentField, 'parentId');
        return own.rootValue !== undefined && key === own.rootValue ? null : key;
      },
    };
  }

  protected override applyProperty(name: string, value: unknown): void {
    super.applyProperty(name, value);
    if (name === 'expandedKeys' && !this.ownChange) this.setTreeOpenKeys((value as readonly unknown[] | null | undefined) ?? []);
    if (name === 'filterMode' && this.started && untracked(() => this.rowsFiltered)) this.refreshTreeRows();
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
