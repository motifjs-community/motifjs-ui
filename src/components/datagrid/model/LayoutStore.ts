import { data } from '@motifx-community/data';
import type { LayoutStorage } from '../layout-storage';
import type { StoredLayout } from './stored-layout';

const PREFIX = 'motifx-ui:data-grid:';

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
/** A row key that comes back from JSON as it went in. */
const isKey = (v: unknown): boolean => typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean';

/**
 * A grid's layout, filters, search text and page size in `localStorage` (or the storage given) under its `layoutKey`.
 * Storage can be missing, full or blocked (a private window, a sandbox): then nothing is kept and nothing fails.
 */
export class LayoutStore {
  constructor(
    private readonly key: string,
    private readonly storage?: LayoutStorage,
  ) {}

  private get place(): LayoutStorage | undefined {
    return this.storage ?? globalThis.localStorage;
  }

  /** The kept layout, or `null` when there is none or it cannot be read. */
  read(): StoredLayout | null {
    try {
      const text = this.place?.getItem(PREFIX + this.key);
      if (!text) return null;
      const value: unknown = JSON.parse(text);
      if (!isObject(value) || !Array.isArray(value.columns) || !Array.isArray(value.sort)) return null;
      const columns = value.columns.filter((c): c is StoredLayout['columns'][number] => isObject(c) && typeof c.field === 'string' && typeof c.width === 'number');
      const sort = value.sort.filter((s): s is StoredLayout['sort'][number] => isObject(s) && typeof s.field === 'string' && (s.dir === 'asc' || s.dir === 'desc'));
      const group = Array.isArray(value.group) ? value.group.filter((g): g is NonNullable<StoredLayout['group']>[number] => isObject(g) && typeof g.field === 'string' && (g.dir === 'asc' || g.dir === 'desc')) : undefined;
      const kept: StoredLayout = { columns, sort, group, filters: isObject(value.filters) ? (value.filters as StoredLayout['filters']) : {}, searchText: typeof value.searchText === 'string' ? value.searchText : '' };
      if (Array.isArray(value.bands)) kept.bands = value.bands.filter((b): b is NonNullable<StoredLayout['bands']>[number] => isObject(b) && typeof b.name === 'string');
      if (typeof value.pageSize === 'number' && value.pageSize >= 0) kept.pageSize = value.pageSize;
      if (value.density === 'standard' || value.density === 'compact') kept.density = value.density;
      if (isObject(value.filterValue) && data.isFilterExpression(value.filterValue)) kept.filterValue = value.filterValue;
      if (typeof value.filterEnabled === 'boolean') kept.filterEnabled = value.filterEnabled;
      const tree = value.tree;
      if (isObject(tree) && typeof tree.all === 'boolean' && Array.isArray(tree.toggled)) kept.tree = { all: tree.all, toggled: tree.toggled.filter((id): id is string => typeof id === 'string') };
      const sel = value.selection;
      if (isObject(sel) && typeof sel.all === 'boolean' && Array.isArray(sel.keys) && Array.isArray(sel.except)) {
        const filter = isObject(sel.filter) && data.isFilterExpression(sel.filter) ? sel.filter : null;
        kept.selection = { all: sel.all, keys: sel.keys.filter(isKey), except: sel.except.filter(isKey), filter };
      }
      return kept;
    } catch {
      return null;
    }
  }

  write(layout: StoredLayout) {
    try {
      this.place?.setItem(PREFIX + this.key, JSON.stringify(layout));
    } catch {
      // Full or blocked storage: the layout is not kept.
    }
  }

  clear() {
    try {
      this.place?.removeItem(PREFIX + this.key);
    } catch {
      // Blocked storage.
    }
  }
}
