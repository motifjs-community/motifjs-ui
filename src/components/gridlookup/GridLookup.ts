import type { Bind, IBaseProp } from '@motifx/core';
import type { data } from '@motifx-community/data';
import { parseAccessKey } from '../../core/access-key';
import { css, put } from '../../core/part-writes';
import type { Popup } from '../../parts/popup/Popup';
import { DataGrid } from '../datagrid/DataGrid';
import type { GridColumnItem } from '../datagrid/grid-column-item';
import type { GridKeyHandlingEventArgs } from '../datagrid/grid-key-handling-event-args';
import type { GridSettingsProps } from '../datagrid/grid-settings-props';
import { baseQueryOf } from '../datagrid/model/base-query';
import { DropField } from '../dropdown/DropField';
import type { GridLookupProps } from './grid-lookup-props';

const PARTS = Symbol('mx.gridlookup');

/** The rows of a block, when the data source given does not load blocks itself. */
const BLOCK = 50;

/** What suits a grid that only offers its rows; the `settings` given come over these. */
const SETTINGS: GridSettingsProps = { filterRow: true, menu: false, movable: false, columnChooser: false, rowStatus: false, selectedCount: false };

/** What the lookup needs of its grid, whatever the `settings` given say. */
const FIXED: GridSettingsProps = { selection: 'single', selectionColumn: false, cellSelection: 'none', addRows: false, editable: false };

type Source<T> = data.DataSource<T, unknown>;

interface Parts<T extends object> {
  grid: DataGrid<T> | null;
  /** The columns the grid was made with. */
  columns: readonly GridColumnItem<T>[] | undefined;
  /** The data source given, its own query as text, and the source the grid reads: its own, over the same adapter. */
  given: Source<T> | null;
  query: string;
  source: Source<T> | null;
  /** Sources the grid may still be reading: disposed once the popup has closed. */
  retired: Source<T>[];
  /** What was typed on the field, until the grid can take it. */
  typed: string;
  /** Focus is on its way from the field into the grid. */
  entering: boolean;
  /** The items changed while the popup was closed (`refresh`). */
  stale: boolean;
}

/**
 * Selects one row of a `DataGrid` on a popup: for choosing among many rows with the grid's own filter row, header
 * filters and sorting. The field shows the text of the selected row, and everything about the field works as in
 * `DropDown`. Typing on the field opens the popup with the text in the first filter box.
 *
 * The grid reads the data through a source of its own over the same adapter: its filters and sort never reach another
 * grid or list on the data source given, nor theirs this one.
 *
 * @example
 * <GridLookup label="Customer" dataSource={this.customers} textField="company" valueField="id" x-model={() => this.order.customerId}
 *   columns={[{ field: 'company', title: 'Company', flex: 2 }, { field: 'city', title: 'City' }, { field: 'since', title: 'Since', type: 'date' }]} />
 */
export class GridLookup<T extends object = any, V = unknown> extends DropField<T, V, GridLookupProps<T, V>> {
  constructor(props?: IBaseProp<GridLookupProps<T, V>>) {
    super(props);
    const own = (this.props ?? {}) as GridLookupProps<T, V>;
    this.class.add('mx-grid-lookup');
    for (const name of ['columns', 'settings', 'popupWidth', 'popupHeight'] as const) if (own[name] !== undefined) this.bindProperty(name, own[name]);
    this.observeProperty<string>('popupWidth', (width) => css(this, '--_wanted-width', width ?? ''));
    this.observeProperty<string>('popupHeight', (height) => css(this, '--_wanted-height', height ?? ''));
    this.observeProperty('dataSource', () => {
      if (this.popupPart?.isOpen) this.takeSource();
    });
    const parts = this.gridParts;
    this.motif.setDisposable(() => {
      for (const source of parts.retired.splice(0)) source.dispose();
      parts.source?.dispose();
    });
  }

  get columns(): readonly GridColumnItem<T>[] {
    return this.getProperty<readonly GridColumnItem<T>[] | undefined>('columns') ?? [];
  }
  set columns(value: Bind<readonly GridColumnItem<T>[]>) {
    this.assignProperty('columns', value);
  }
  get settings(): GridSettingsProps {
    return this.getProperty<GridSettingsProps | undefined>('settings') ?? {};
  }
  set settings(value: GridSettingsProps) {
    this.setProperty('settings', value);
  }
  get popupWidth(): string {
    return this.getProperty<string | undefined>('popupWidth') ?? '';
  }
  set popupWidth(value: Bind<string>) {
    this.assignProperty('popupWidth', value);
  }
  get popupHeight(): string {
    return this.getProperty<string | undefined>('popupHeight') ?? '';
  }
  set popupHeight(value: Bind<string>) {
    this.assignProperty('popupHeight', value);
  }

  /** The grid on the popup, once the popup has been opened; `null` until then. */
  get grid(): DataGrid<T> | null {
    return this.gridParts.grid;
  }

  /**
   * Opens the popup with the filters cleared and focus in the first filter box, where `search` is typed. Without a
   * filter row, focus goes to the rows. Returns `false` when the field cannot be used.
   */
  override open(search?: string): boolean {
    return super.open(search);
  }

  protected override get popupRole(): string {
    return 'dialog';
  }

  // The grid loads its own source; the field only needs the value's row.
  protected override get loadsSource(): boolean {
    return false;
  }

  protected renderValue(): void {
    this.markValue();
  }

  protected override valueShown(): void {
    this.markValue();
  }

  protected override fillPopup(popup: Popup): void {
    popup.class.add('mx-grid-lookup__popup');
    const id = `${this.controlId}-popup`;
    popup.attr.add({ id, role: 'dialog' });
    put(this.controlPart, 'aria-controls', id);
  }

  protected override popupOpening(): void {
    const parts = this.gridParts;
    const popup = this.popupPart!;
    put(popup, 'aria-label', this.gridLabel);
    this.takeSource();
    const columns = this.peekProperty<readonly GridColumnItem<T>[]>('columns');
    if (parts.grid && parts.columns !== columns) {
      popup.controls.remove(parts.grid);
      void parts.grid.dispose();
      parts.grid = null;
    }
    if (!parts.grid) {
      parts.columns = columns;
      parts.grid = this.createGrid();
      popup.controls.add(parts.grid);
    } else {
      parts.grid.clearFilters();
      if (parts.stale) parts.grid.refresh();
    }
    parts.stale = false;
    this.markValue();
  }

  protected override popupOpened(search: string | undefined): void {
    const parts = this.gridParts;
    parts.typed = search ?? '';
    parts.entering = true;
    this.enterGrid();
  }

  protected override popupClosed(): void {
    const parts = this.gridParts;
    parts.entering = false;
    parts.typed = '';
    parts.grid?.onceLaidOut(null);
    for (const source of parts.retired.splice(0)) source.dispose();
  }

  protected override refreshPopup(): void {
    const parts = this.gridParts;
    if (this.popupPart?.isOpen) parts.grid?.refresh();
    else parts.stale = !!parts.grid;
  }

  protected override fieldKeyDown(e: KeyboardEvent): void {
    const parts = this.gridParts;
    const types = e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
    if (!this.popupPart?.isOpen) {
      if (types && e.key !== ' ') {
        // The key is typed into the filter box: not once more by the browser, where focus is there at once.
        if (this.open(e.key)) e.preventDefault();
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.open();
      } else this.clearByKey(e);
      return;
    }
    if (e.key === 'Escape' || (e.key === 'ArrowUp' && e.altKey)) {
      this.closeByKey(e);
    } else if (types) {
      e.preventDefault();
      // Typed before the grid was laid out: it waits with what was typed before it.
      if (parts.entering) parts.typed += e.key;
      else if (e.key !== ' ') this.popupOpened(e.key);
    } else if (e.key === 'ArrowDown' || e.key === 'Enter') {
      e.preventDefault();
      if (!parts.entering) this.popupOpened(undefined);
    }
  }

  private get gridParts(): Parts<T> {
    const self = this as unknown as { [PARTS]?: Parts<T> };
    return (self[PARTS] ??= { grid: null, columns: undefined, given: null, query: '', source: null, retired: [], typed: '', entering: false, stale: false });
  }

  /** The field's label, as the grid's and the popup's name. */
  private get gridLabel(): string {
    return parseAccessKey(this.peekProperty<string>('text') ?? '').text;
  }

  /**
   * Gives the grid a source of its own over the adapter of the one given, with that one's own filter, sort and params:
   * not the filters, the sort and the search another grid or list added to it. A new one when that query changed.
   */
  private takeSource(): void {
    const parts = this.gridParts;
    const given = this.peekProperty<Source<T> | null>('dataSource') ?? null;
    const base = given && baseQueryOf(given);
    const query = base ? JSON.stringify([base.filter, base.sort, given!.params]) : '';
    if (given === parts.given && query === parts.query) return;
    if (parts.source) parts.retired.push(parts.source);
    parts.given = given;
    parts.query = query;
    parts.source = null;
    if (given) {
      const blocks = given.loadMode === 'blocks';
      const source = given.narrow(null, { loadMode: given.loadMode === 'all' ? 'all' : 'blocks', pageSize: blocks ? given.pageSize : BLOCK, sort: base!.sort });
      // `narrow` keeps the rows of the query as it is now, with what others added to it.
      if (JSON.stringify(source.filter) !== JSON.stringify(base!.filter)) void source.setFilter(base!.filter);
      parts.source = source;
    }
    this.setProperty('gridSource', parts.source);
  }

  private createGrid(): DataGrid<T> {
    const grid = new DataGrid<T>({
      dataSource: () => this.getProperty<Source<T> | null>('gridSource') ?? null,
      rows: () => this.items as T[],
      rowKey: (row: T) => this.itemValue(row),
      columns: [...this.gridParts.columns ?? []],
      label: this.gridLabel,
      settings: { ...SETTINGS, ...this.peekProperty<GridSettingsProps>('settings'), ...FIXED },
    });
    grid.onRowClick((e) => {
      if (e.row === undefined || e.rowType !== 'data') return;
      e.cancel = true;
      this.choose(e.row, e.event);
    });
    grid.onKeyHandling((e) => this.gridKeyDown(e));
    // A column made for another grid may be editable.
    grid.onEditingStart((e) => (e.cancel = true));
    // Another source starts with nothing selected.
    grid.onContentReady(() => this.markValue());
    return grid;
  }

  /** Focus goes from the field into the grid, once its rows are laid out, with what was typed meanwhile. */
  private enterGrid(): void {
    const parts = this.gridParts;
    const grid = parts.grid!;
    grid.onceLaidOut(() => {
      if (!parts.entering || !this.popupPart?.isOpen) return;
      const typed = parts.typed;
      parts.entering = false;
      parts.typed = '';
      const key = this.valueKey();
      const at = key === undefined ? -1 : grid.getRowIndexByKey(key);
      if (at >= 0) void grid.navigateToRow(key);
      else grid.scrollToIndex(0);
      if (grid.focusFilter(undefined, typed)) return;
      if (!grid.focusCell(Math.max(0, at))) grid.focus();
    });
  }

  /** Keys in the grid: Enter and Space choose the active row, Escape and Alt+Up close the popup. */
  private gridKeyDown(e: GridKeyHandlingEventArgs): void {
    const key = e.event;
    // A date picker or a menu open over the grid takes its keys itself.
    if (key.isComposing || this.popupPart?.hasOpenPopup) return;
    if (key.key === 'Escape' || (key.key === 'ArrowUp' && key.altKey)) {
      e.cancel = true;
      this.closeByKey(key);
      return;
    }
    if (e.rowIndex < 0 || (key.key !== 'Enter' && key.key !== ' ') || key.altKey || key.ctrlKey || key.metaKey) return;
    const row = this.gridParts.grid!.getVisibleRows().find((r) => r.rowIndex === e.rowIndex && r.rowType === 'data')?.row;
    if (row === undefined) return;
    e.cancel = true;
    key.preventDefault();
    key.stopPropagation();
    this.choose(row, key);
  }

  /** A window around the field must not close too. */
  private closeByKey(e: KeyboardEvent): void {
    e.preventDefault();
    e.stopPropagation();
    this.popupPart?.close('escape');
  }

  /** The key of the value's row in the grid, when that row is known. */
  private valueKey(): unknown {
    const item = this.itemOfValue(this.peekProperty<readonly T[]>('items') ?? [], this.peekValue());
    if (item === undefined) return undefined;
    const source = this.gridParts.source;
    return source ? source.adapter.keyOf(item) : this.itemValue(item);
  }

  /** The value's row shows as the selected one. */
  private markValue(): void {
    const { grid } = this.gridParts;
    if (!grid || grid.isDisposed) return;
    const key = this.valueKey();
    const marked = grid.selectedKeys;
    if (key === undefined ? !marked.length : marked.length === 1 && Object.is(marked[0], key)) return;
    grid.selectedKeys = key === undefined ? [] : [key];
  }
}
