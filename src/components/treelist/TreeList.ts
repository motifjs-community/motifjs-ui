import { read, untracked, type Bind, type Event as MotifEvent, type IBaseProp } from '@motifx/core';
import { plusMark } from '../../core/glyphs';
import type { GridBuiltInActions } from '../datagrid/grid-built-in-actions';
import { data } from '@motifx-community/data';
import { DataGrid } from '../datagrid/DataGrid';
import type { DataGridProps } from '../datagrid/data-grid-props';
import type { GridRowReorderedEventArgs } from '../datagrid/grid-row-reordered-event-args';
import type { GridRowReorderingEventArgs } from '../datagrid/grid-row-reordering-event-args';
import type { GridTreeLazy, GridTreeSetup } from '../datagrid/model/grid-tree-setup';
import { readItemField } from '../../parts/list/read-item-field';
import type { TreeListNode } from './tree-list-node';
import type { TreeListNodeSummaryItem } from './tree-list-node-summary-item';
import type { TreeListDeleteMode } from './tree-list-delete-mode';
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
    if (own.recursiveSelection !== undefined) this.bindProperty('recursiveSelection', own.recursiveSelection);
    if (own.deleteMode !== undefined) this.bindProperty('deleteMode', own.deleteMode);
    if (own.nodeSummary !== undefined) this.bindProperty('nodeSummary', own.nodeSummary);
    // A kept layout's open rows come after `expandedKeys`, as its columns and filters come after theirs.
    if (this.restoreKeptTree()) this.treeToggled();
    this.started = true;
  }

  /** What deleting a row with rows below it does: `cascade` (the default) deletes them too, `restrict` deletes none of it. */
  get deleteMode(): TreeListDeleteMode {
    return this.peekProperty<TreeListDeleteMode>('deleteMode') ?? 'cascade';
  }
  set deleteMode(value: Bind<TreeListDeleteMode>) {
    this.assignProperty('deleteMode', value);
  }

  /**
   * Adds a new row below the row with this key, as `addRow` does, its parent key written (`parentField`); the row opens
   * so that it shows there once saved.
   */
  addChildRow(parentKey: unknown, values: Partial<T> = {}): Promise<boolean> {
    const field = (this.props as TreeListProps<T> | undefined)?.parentField;
    this.expandRow(parentKey);
    return this.addRow({ ...values, [typeof field === 'string' ? field : 'parentId']: parentKey } as Partial<T>);
  }

  /**
   * Moves the row with key `key` below the row with key `parentKey` (`null`: a root), at `index` among the rows beside it
   * there (last when not given), as a drop does: `onRowReordering` can keep it, the data takes the move, the row it went
   * below opens, and `onRowReordered` follows. A row does not go into its own branch. Resolves to whether it moved.
   */
  moveNode(key: unknown, parentKey: unknown, index?: number): Promise<boolean> {
    const node = this.treeNodeOfKey(key);
    const row = node ? this.rowOfTreeNode(node) : undefined;
    const root = parentKey === null || parentKey === undefined;
    const parentNode = root ? null : this.treeNodeOfKey(parentKey);
    if (row === undefined || (!root && !parentNode)) return Promise.resolve(false);
    const beside = (parentNode ? parentNode.children : this.treeRoots()).filter((n) => n !== node);
    const at = index === undefined ? beside.length : Math.max(0, Math.min(beside.length, Math.floor(index)));
    return this.moveTreeRow(row, parentNode ? this.rowOfTreeNode(parentNode) : undefined, at < beside.length ? this.rowOfTreeNode(beside[at]) : undefined);
  }

  /** Occurs before a row moves: dropped, moved with the keys, or by `moveNode()`. Set `e.cancel = true` to keep it where it is. */
  get onRowReordering(): MotifEvent<GridRowReorderingEventArgs<T>> {
    return this.treeMoveEvents.reordering;
  }

  /** Occurs after a row moved, the data with it. */
  get onRowReordered(): MotifEvent<GridRowReorderedEventArgs<T>> {
    return this.treeMoveEvents.reordered;
  }

  /**
   * Deletes rows as `DataGrid.deleteRows` does, with the rows below them (`deleteMode: 'cascade'`); with `restrict`, a
   * row with rows below it is left, and the user is told.
   */
  override async deleteRows(rows: readonly T[]): Promise<boolean> {
    const out: T[] = [];
    const seen = new Set<unknown>();
    const take = (row: T) => {
      const key = this.treeRowKey(row);
      if (key !== undefined && seen.has(key)) return;
      seen.add(key);
      out.push(row);
    };
    let refused = false;
    for (const row of rows) {
      const node = this.treeNodeOfKey(this.treeRowKey(row));
      if (!node || !node.children.length) {
        take(row);
        continue;
      }
      if (this.deleteMode === 'restrict') {
        refused = true;
        continue;
      }
      take(row);
      const stack = [...node.children];
      while (stack.length) {
        const below = stack.pop()!;
        const r = this.rowOfTreeNode(below);
        if (r !== undefined) take(r);
        stack.push(...below.children);
      }
    }
    if (refused) this.announceText('gridDeleteHasChildren');
    return out.length ? super.deleteRows(out) : false;
  }

  /** The ready actions and `addChild`; with `deleteMode: 'restrict'`, `remove` is off on a row with rows below it. */
  protected override createActions(): GridBuiltInActions<T> {
    const actions = super.createActions();
    const remove = actions.remove;
    const off = remove.disabled;
    const hasRowsBelow = (row: T) => !!this.treeNodeOfKey(this.treeRowKey(row))?.children.length;
    actions.remove = { ...remove, disabled: (row, s) => (typeof off === 'function' ? off(row, s) : !!off) || (this.deleteMode === 'restrict' && hasRowsBelow(row)) };
    actions.addChild = {
      id: 'addChild',
      text: () => this.uiText('gridAddChildRow'),
      multiple: false,
      icon: () => plusMark(),
      visible: (_row, s) => !s.isRemoved && !s.isNew,
      disabled: (_row, s) => s.isSaving,
      onclick: (row) => void this.addChildRow(this.treeRowKey(row)),
    };
    return actions;
  }

  /** The summaries of the rows below a row, each shown in its column of the rows that have rows below them. */
  get nodeSummary(): readonly TreeListNodeSummaryItem<T>[] {
    return this.peekProperty<readonly TreeListNodeSummaryItem<T>[]>('nodeSummary') ?? [];
  }
  set nodeSummary(value: Bind<readonly TreeListNodeSummaryItem<T>[]>) {
    this.assignProperty('nodeSummary', value);
  }

  /** Selecting a row selects the rows below it; a row is selected while every row below it is, and mixed while some are. */
  get recursiveSelection(): boolean {
    return !!this.peekProperty<boolean>('recursiveSelection');
  }
  set recursiveSelection(value: Bind<boolean>) {
    this.assignProperty('recursiveSelection', value);
  }

  /**
   * The keys of the selected rows: `all` of them (the default), `leavesOnly` those with no rows below them, or
   * `excludeRecursive` the tops of the selected branches (a row whose row above is not selected).
   */
  getSelectedRowKeys(mode: 'all' | 'leavesOnly' | 'excludeRecursive' = 'all'): unknown[] {
    return this.treeSelectedKeys(mode);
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
   * dropped, the roots of a source too, and they are read again, the rows below the open rows as well.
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
    // The rows given last, and the list the grid holds when it is not that array (nested rows, rows loaded below one).
    let givenRows: readonly T[] = [];
    let held: T[] | null = null;
    let heldFrom: readonly T[] | null = null;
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
              loaded.push(...out);
              held?.push(...out);
            },
            ready: () => {
              if (!remote) return Promise.resolve();
              // One wait for every read; a failed one is tried again by the next (the grid's Retry).
              rootsLoad ??= query(own.rootValue === undefined ? data.where(parentField, 'isblank') : data.where(parentField, '=', own.rootValue)).then(
                (rows) => {
                  roots = rows;
                  held = null;
                },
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
              held = null;
            },
          }
        : undefined;
    return {
      autoExpandAll: !!own.autoExpandAll,
      treeColumn: own.treeColumn,
      lazy,
      // Read when the rows load, long after the constructor: the property holds it by then.
      filterMode: () => this.filterMode,
      recursiveSelection: () => this.recursiveSelection,
      nodeSummary: () => this.nodeSummary,
      writes: remote?.adapter as data.DataAdapter<T, unknown> | undefined,
      rows: (list) => {
        givenRows = list;
        // The same list on every read (the grid adds and removes rows in it), until other rows are given.
        if (held && heldFrom === list) return held;
        // Flat unless `childrenField` says otherwise and no `parentField` does; without either, rows with a `parentId`.
        nested = !remote && own.parentField === undefined && (own.childrenField !== undefined || !list.some((row) => readItemField(row, undefined, 'parentId') !== undefined));
        let out: T[];
        if (remote) out = roots.slice();
        else if (nested) flatten(list, undefined, (out = []));
        else if (!loaded.length) {
          // Flat rows are held as given: saved edits and new rows go into the app's own array.
          held = heldFrom = null;
          return list as T[];
        } else out = list.slice();
        out.push(...loaded);
        held = out;
        heldFrom = list;
        return out;
      },
      parentKey: (row) => {
        const field = readItemField(row, own.parentField, 'parentId');
        // Flat rows name their parent; nested rows and rows loaded below a row have it from where they stand.
        if (!nested && field !== undefined && field !== null) return own.rootValue !== undefined && field === own.rootValue ? null : field;
        const parent = isObject(row) ? parents.get(row) : undefined;
        if (parent !== undefined) return keyOf(parent);
        return nested && field !== undefined ? field : null;
      },
      inserted: (row) => {
        // The grid added it to the rows given themselves, or to a source.
        if (!held || remote) return;
        if (!nested) {
          (givenRows as T[]).push(row);
          return;
        }
        const above = readItemField(row, own.parentField, 'parentId');
        const parent = above === undefined || above === null ? undefined : held.find((r) => r !== row && keyOf(r) === above);
        if (parent === undefined || !isObject(parent)) {
          (givenRows as T[]).push(row);
          return;
        }
        if (isObject(row)) parents.set(row, parent);
        const kids = readItemField(parent, own.childrenField, 'children');
        if (Array.isArray(kids)) kids.push(row);
        else if (typeof (own.childrenField ?? 'children') === 'string') (parent as Record<string, unknown>)[(own.childrenField as string | undefined) ?? 'children'] = [row];
      },
      move: async (row, parent, before) => {
        const parentKey = parent === undefined ? (own.rootValue ?? null) : keyOf(parent);
        const take = (list: T[]) => {
          const at = list.indexOf(row);
          if (at >= 0) list.splice(at, 1);
          return at >= 0;
        };
        const put = (list: T[]) => {
          const at = before === undefined ? -1 : list.indexOf(before);
          if (at >= 0) list.splice(at, 0, row);
          else list.push(row);
        };
        if (nested && !remote) {
          // Out of the rows that hold it, into the parent's own (made when it has none) or the roots.
          const childrenField = own.childrenField ?? 'children';
          const kidsOf = (r: T | undefined): T[] | null => {
            if (r === undefined) return givenRows as T[];
            const kids = readItemField(r, own.childrenField, 'children');
            if (Array.isArray(kids)) return kids as T[];
            if (typeof childrenField !== 'string' || !isObject(r)) return null;
            const made: T[] = [];
            (r as Record<string, unknown>)[childrenField] = made;
            return made;
          };
          const to = kidsOf(parent);
          if (!to) throw new Error('TreeList: childrenField is a function, so a row cannot go below another');
          const from = kidsOf(isObject(row) ? parents.get(row) : undefined);
          if (from) take(from);
          put(to);
        } else {
          if (typeof own.parentField === 'function') throw new Error('TreeList: parentField is a function, so a row cannot change its parent');
          // A source read on demand keeps the parent key; the order beside it is the source's own.
          if (remote) await remote.adapter.update(keyOf(row), { [parentField]: parentKey } as Partial<T>);
          (row as Record<string, unknown>)[parentField] = parentKey;
          if (remote) {
            // Held where the row it goes before is: the roots, or the rows loaded below a row.
            const rootsList = roots as T[];
            if (!take(rootsList)) take(loaded);
            put(before !== undefined && rootsList.includes(before) ? rootsList : parent === undefined ? rootsList : loaded);
          } else {
            // The app's own array keeps its rows: the row moves in the list that holds it.
            const list = (givenRows as T[]).includes(row) ? (givenRows as T[]) : loaded;
            take(list);
            put(list);
          }
        }
        held = heldFrom = null;
      },
      removed: (key) => {
        if (!held || remote) return;
        const at = loaded.findIndex((r) => keyOf(r) === key);
        if (at >= 0) loaded.splice(at, 1);
        // Out of the array that holds it: the rows given, or the rows below a nested row.
        const lists: unknown[][] = [givenRows as T[]];
        while (lists.length) {
          const list = lists.pop()!;
          const i = list.findIndex((r) => keyOf(r as T) === key);
          if (i >= 0) {
            list.splice(i, 1);
            return;
          }
          if (!nested) return;
          for (const r of list) {
            const kids = readItemField(r as T, own.childrenField, 'children');
            if (Array.isArray(kids)) lists.push(kids);
          }
        }
      },
    };
  }

  protected override applyProperty(name: string, value: unknown): void {
    super.applyProperty(name, value);
    if (name === 'expandedKeys' && !this.ownChange) this.setTreeOpenKeys((value as readonly unknown[] | null | undefined) ?? []);
    if (name === 'filterMode' && this.started && untracked(() => this.rowsFiltered)) this.refreshTreeRows();
    // The delete action of a row with rows below it goes on or off.
    if (name === 'deleteMode' && this.started) this.refreshActions();
    if (name === 'nodeSummary') this.treeSummariesChanged();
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
