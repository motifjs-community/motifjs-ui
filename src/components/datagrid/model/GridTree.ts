import { reactive } from '@motifx/core';

/**
 * Which rows of a tree are open. Every row is open or closed by default (`autoExpandAll`, `expandAll`, `collapseAll`);
 * the rows opened or closed one by one are kept apart, by id, so they stay as they are while the rows load again.
 */
export class GridTree {
  /** Called when the state changed (the grid tells its views). */
  notify: ((name: string) => void) | null = null;
  /** Raised when rows open or close. Reactive. */
  readonly state = reactive({ version: 0 });
  private all: boolean;
  /** Rows opened or closed against the default, by id. */
  private readonly toggled = new Set<string>();
  /** On demand: rows whose rows below have loaded, are loading, or failed to load (with the error). */
  private readonly loaded = new Set<string>();
  private readonly loading = new Set<string>();
  private readonly failed = new Map<string, unknown>();

  constructor(all: boolean, open: Iterable<string> = []) {
    this.all = all;
    if (!all) for (const id of open) this.toggled.add(id);
  }

  /** Whether the row with this id is open. Reactive. */
  isOpen(id: string): boolean {
    void this.state.version;
    return this.all !== this.toggled.has(id);
  }

  /** On demand: whether the rows below this row have loaded. Reactive. */
  isLoaded(id: string): boolean {
    void this.state.version;
    return this.loaded.has(id);
  }

  /** On demand: whether the rows below this row are loading. Reactive. */
  isLoading(id: string): boolean {
    void this.state.version;
    return this.loading.has(id);
  }

  /** On demand: why the rows below this row failed to load; `undefined` when they did not. Reactive. */
  failure(id: string): unknown {
    void this.state.version;
    return this.failed.get(id);
  }

  /** On demand: the rows below this row start loading. */
  startLoad(id: string) {
    this.loading.add(id);
    this.failed.delete(id);
    this.changed();
  }

  /** On demand: the rows below this row loaded, or failed to (`error`). */
  endLoad(id: string, error?: unknown) {
    this.loading.delete(id);
    if (error === undefined) this.loaded.add(id);
    else this.failed.set(id, error);
    this.changed();
  }

  /** On demand: every row loads again. */
  forgetLoaded() {
    this.loaded.clear();
    this.loading.clear();
    this.failed.clear();
    this.changed();
  }

  /** Opens or closes one row. Returns whether it changed. */
  setOpen(id: string, open: boolean): boolean {
    if (this.isOpen(id) === open) return false;
    if (this.toggled.has(id)) this.toggled.delete(id);
    else this.toggled.add(id);
    this.changed();
    return true;
  }

  /** Opens or closes every row. */
  setAll(open: boolean) {
    this.all = open;
    this.toggled.clear();
    this.changed();
  }

  /** Opens these rows only; every other row is closed. */
  setOpenIds(ids: Iterable<string>) {
    this.all = false;
    this.toggled.clear();
    for (const id of ids) this.toggled.add(id);
    this.changed();
  }

  private changed() {
    this.state.version++;
    this.notify?.('tree');
  }
}
