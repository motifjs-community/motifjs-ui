import { data } from '@motifx-community/data';
import type { GridTreeFilterMode } from './grid-tree-filter-mode';
import type { GridColumn } from '../grid-column';
import type { RowsSorting } from './rows-sorting';

/**
 * The adapter the grid puts its `rows` in: an `ArrayAdapter` that sorts and filters by the columns'
 * own `value` readers, sorts with their `compare` functions, and gives a new row the next number when
 * the key is a number field. Field types come from the columns on each query. `sorting` can read a column another way for sorting (a lookup's text)
 * and wait for what that needs before the rows are sorted.
 */
/** How a tree's rows come when filtered (`GridRowsAdapter`). */
interface RowsTree<T> {
  mode: () => GridTreeFilterMode;
  parentKey: (row: T) => unknown;
}

export class GridRowsAdapter<T extends object> extends data.ArrayAdapter<T, unknown> {
  constructor(
    options: data.ArrayAdapterOptions<T>,
    column: (field: string) => GridColumn<T>,
    private readonly sorting?: RowsSorting<T>,
    /** The type of each field, read on every query (columns come and go). */
    private readonly fieldTypes?: () => Readonly<Record<string, data.FieldType>>,
    /** Waited for before the rows are read (a tree's roots that load on demand). */
    private readonly before?: () => Promise<void>,
    /** A tree: filtered rows come with the rows above them, and with `fullBranch` the rows below too. */
    private readonly tree?: RowsTree<T>,
    /** Saved rows are written there first (a tree read on demand from a source), then held here. */
    private readonly writes?: data.DataAdapter<T, unknown>,
  ) {
    super({
      createKey: (_values, rows) => {
        const field = typeof options.key === 'string' ? options.key : '';
        let max = 0;
        for (const row of rows) {
          const key = data.getField(row, field);
          if (typeof key !== 'number') throw data.DataError.create('MJD304', { operation: 'insert' });
          if (key > max) max = key;
        }
        return max + 1;
      },
      sortValue: (field) => (sorting ? sorting.sortValue(field) : column(field).value),
      filterValue: (field) => column(field).value,
      compare: (field) => column(field).compare ?? sorting?.compare?.(field),
      ...options,
    });
  }

  override get evaluateContext(): data.EvaluateContext {
    const context = super.evaluateContext;
    return this.fieldTypes ? { ...context, fields: { ...context.fields, ...this.fieldTypes() } } : context;
  }

  protected override async insertRow(values: Partial<T>): Promise<Partial<T>> {
    if (!this.writes) return super.insertRow(values);
    return super.insertRow((await this.writes.insert(values)) as Partial<T>);
  }

  protected override async updateRow(key: unknown, changes: Partial<T>): Promise<Partial<T>> {
    if (this.writes) await this.writes.update(key, changes);
    return super.updateRow(key, changes);
  }

  protected override async removeRow(key: unknown): Promise<void> {
    if (this.writes) await this.writes.remove(key);
    return super.removeRow(key);
  }

  protected override async loadRows(options: data.LoadOptions): Promise<data.LoadResult<T>> {
    if (this.before) await this.before();
    if (this.sorting && options.sort?.length) await this.sorting.beforeSort(options.sort, this.rows);
    const tree = this.tree;
    // Lists of values (header filter, choices) and `matchOnly` take the rows that match as they are.
    if (!tree || !options.filter || options.group || options.select || tree.mode() === 'matchOnly') return super.loadRows(options);
    const matched = await super.loadRows({ filter: options.filter });
    const all = await super.loadRows({ ...options, filter: null, count: false });
    const idOf = (row: T) => this.keyString(this.keyOf(row));
    const byId = new Map<string, T>();
    for (const row of all.rows) byId.set(idOf(row), row);
    const keep = new Set<string>();
    for (const row of matched.rows) {
      keep.add(idOf(row));
      // Up to the root, or to a row kept already (its rows above are kept too).
      for (let above = tree.parentKey(row); above !== null && above !== undefined; ) {
        const id = this.keyString(above);
        const parent = byId.get(id);
        if (!parent || keep.has(id)) break;
        keep.add(id);
        above = tree.parentKey(parent);
      }
    }
    if (tree.mode() === 'fullBranch') {
      const below = new Map<string, T[]>();
      for (const row of all.rows) {
        const above = tree.parentKey(row);
        if (above === null || above === undefined) continue;
        const id = this.keyString(above);
        let list = below.get(id);
        if (!list) below.set(id, (list = []));
        list.push(row);
      }
      const stack = matched.rows.map(idOf);
      const walked = new Set<string>();
      while (stack.length) {
        const id = stack.pop()!;
        if (walked.has(id)) continue;
        walked.add(id);
        for (const row of below.get(id) ?? []) {
          const child = idOf(row);
          keep.add(child);
          stack.push(child);
        }
      }
    }
    const rows = all.rows.filter((row) => keep.has(idOf(row)));
    return options.count ? { ...all, rows, total: rows.length } : { ...all, rows };
  }
}
