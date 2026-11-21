import { Emitter, reactive, type Bind, type Component, type Event as MotifEvent, type IBaseProp, type IDisposable } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Control } from '../../core/control';
import { part } from '../../core/draw-parts';
import { fillText } from '../../core/fill-text';
import { boxOf, lengthOf, measure, onLayout, probeLengths } from '../../core/measure';
import { onLanguage } from '../../core/on-language';
import { kept, put, text } from '../../core/part-writes';
import { uiLocale } from '../../core/ui-locale';
import type { UiStrings } from '../../core/ui-strings';
import type { MenuItem } from '../../parts/menu/menu-item';
import { CellFormatter } from '../../parts/table/CellFormatter';
import { HeaderFilter } from '../../parts/table/HeaderFilter';
import { Button } from '../button/Button';
import { ContextMenu } from '../contextmenu/ContextMenu';
import type { ContextMenuOpeningEventArgs } from '../contextmenu/context-menu-opening-event-args';
import { LoadPanel } from '../loadpanel/LoadPanel';
import { PivotArrangement } from './model/PivotArrangement';
import { PivotExpansion } from './model/PivotExpansion';
import { PivotFields } from './model/PivotFields';
import { PivotFilterValues } from './model/PivotFilterValues';
import { PivotLayout, type PivotLayoutOptions } from './model/PivotLayout';
import { PivotLoader } from './model/PivotLoader';
import { PivotTexts } from './model/PivotTexts';
import type { PivotHeaderCell } from './model/pivot-header-cell';
import type { PivotGridCellClickEventArgs } from './pivot-grid-cell-click-event-args';
import type { PivotGridContentReadyEventArgs } from './pivot-grid-content-ready-event-args';
import type { PivotGridContextMenuPreparingEventArgs } from './pivot-grid-context-menu-preparing-event-args';
import type { PivotGridDataErrorEventArgs } from './pivot-grid-data-error-event-args';
import type { PivotGridExpandedEventArgs } from './pivot-grid-expanded-event-args';
import type { PivotGridExpandingEventArgs } from './pivot-grid-expanding-event-args';
import type { PivotGridField } from './pivot-grid-field';
import type { PivotGridFieldChooser } from './pivot-grid-field-chooser';
import type { PivotGridFieldPanel } from './pivot-grid-field-panel';
import type { PivotGridFieldsChangedEventArgs } from './pivot-grid-fields-changed-event-args';
import type { PivotGridProps } from './pivot-grid-props';
import { PivotFieldChooser } from './view/PivotFieldChooser';
import { PivotFieldPanel } from './view/PivotFieldPanel';
import { PivotView, type PivotMenuPlace } from './view/PivotView';

const OWN = [
  'data',
  'dataSource',
  'fields',
  'fieldPanel',
  'fieldChooser',
  'rowHeaderLayout',
  'dataFieldArea',
  'showRowTotals',
  'showColumnTotals',
  'showRowGrandTotals',
  'showColumnGrandTotals',
  'showTotalsPrior',
  'emptyText',
  'rowHeight',
  'locale',
  'texts',
  'label',
] as const;
/** What a new load is needed for; the other props only lay the result out again. */
const LOADS = ['data', 'dataSource', 'fields'] as const;
const LAYS = ['rowHeaderLayout', 'dataFieldArea', 'showRowTotals', 'showColumnTotals', 'showRowGrandTotals', 'showColumnGrandTotals', 'showTotalsPrior', 'emptyText', 'locale', 'texts'] as const;
const ROW_HEIGHT = 'var(--_row-height)';
/** Field options that change only how the result is laid out: a change to them lays it out again without a load. */
const LAYOUT_ONLY = new Set<string>(['title', 'format', 'sortBy', 'sortBySummaryField', 'sortBySummaryPath', 'showTotals', 'width', 'allowDragging', 'allowSorting', 'allowFiltering', 'name']);
/** The values a header filter's list shows at once. */
const FILTER_ROWS = 10;

/**
 * A pivot table: the rows of `data` or a `dataSource` summed up by row fields down the side and column fields across
 * the top, a value of every data field where they cross, with totals. The data layer computes it (`loadPivot`): in the
 * browser for rows in memory, on the server where the source's adapter can. Members open and close; the table draws
 * only the rows and columns in view, its headers kept at the top and the start.
 *
 * @example
 * <PivotGrid data={sales} fields={[
 *   { field: 'region', area: 'row' },
 *   { field: 'date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'] },
 *   { field: 'amount', type: 'number', area: 'data', summaryType: 'sum' },
 * ]} />
 */
export class PivotGrid<T = any> extends Control<HTMLDivElement, PivotGridProps<T>> {
  readonly viewport: Component<HTMLDivElement>;
  readonly head: Component<HTMLDivElement>;
  readonly body: Component<HTMLDivElement>;
  private readonly note: Component<HTMLDivElement>;
  private readonly noteText: Component<HTMLSpanElement>;
  private readonly retry: Button;
  private readonly panel: LoadPanel;
  private readonly table: PivotView<T>;
  private readonly panelView: PivotFieldPanel<T>;
  private readonly headerFilter: HeaderFilter;
  private readonly filterValues: PivotFilterValues<T>;
  private readonly chooser: PivotFieldChooser<T>;
  private readonly menu: ContextMenu;
  private readonly loader = new PivotLoader<T>();
  private readonly expansion = new PivotExpansion();
  private readonly arrangement = new PivotArrangement<T>();
  private readonly state = reactive({ status: 'idle' as 'idle' | 'loading' | 'ready' | 'error' });
  private model = new PivotFields<T>([]);
  private loaded: data.PivotLoadResult | null = null;
  private laidOut: PivotLayout<T> | null = null;
  private formatterCache: CellFormatter | null = null;
  private failure: data.DataError | null = null;
  private watching: IDisposable | null = null;
  private loadAsked = false;
  /** Opened members that wait for a server's answer, told with `onExpanded` once it is drawn. */
  private waiting: PivotGridExpandedEventArgs[] = [];
  private readonly cellClickEmitter = new Emitter<PivotGridCellClickEventArgs<T>>();
  private readonly expandingEmitter = new Emitter<PivotGridExpandingEventArgs>();
  private readonly expandedEmitter = new Emitter<PivotGridExpandedEventArgs>();
  private readonly contentReadyEmitter = new Emitter<PivotGridContentReadyEventArgs>();
  private readonly dataErrorEmitter = new Emitter<PivotGridDataErrorEventArgs>();
  private readonly fieldsChangedEmitter = new Emitter<PivotGridFieldsChangedEventArgs<T>>();
  private readonly contextMenuPreparingEmitter = new Emitter<PivotGridContextMenuPreparingEventArgs<T>>();

  constructor(props?: IBaseProp<PivotGridProps<T>>) {
    super('div', props);
    const own = (this.props ?? {}) as PivotGridProps<T>;
    this.class.add('mx-pivot-grid');
    // Over the table.
    this.panelView = new PivotFieldPanel<T>(this, {
      fields: () => this.arranged().fields,
      panel: () => this.fieldPanel,
      move: (at, area, place) => this.rearrange((a) => a.move(at, area, place), true, false),
      sort: (at, order) => this.rearrange((a) => a.change(at, { sortOrder: order }), true, false),
      filter: (at, anchor) => this.headerFilter.open(String(at), anchor, anchor),
      chooser: () => this.fieldChooser.enabled !== false,
      openChooser: () => this.openFieldChooser(),
      text: (key, values) => this.string(key, values),
    });
    this.filterValues = new PivotFilterValues<T>({
      members: (field, signal) => this.loader.members(this.data, this.dataSource, new PivotFields(this.arranged().fields), field, this.locale, signal),
      fields: () => new PivotFields(this.arranged().fields),
      texts: () => new PivotTexts(new PivotFields(this.arranged().fields), this.formatter(), (key, values) => this.string(key, values)),
    });
    // A field's header filter, named by the field's place in `fields`.
    const fieldAt = (id: string) => this.arranged().fields[Number(id)];
    this.headerFilter = new HeaderFilter(
      {
        title: (id) => fieldAt(id)?.title ?? fieldAt(id)?.field ?? '',
        text: (key, values) => this.string(key, values),
        count: (n) => this.formatter().count(n),
        rows: () => FILTER_ROWS,
        kept: (id) => ({ values: fieldAt(id)?.filterValues, filterType: fieldAt(id)?.filterType }),
        clearValues: (id) => this.rearrange((a) => a.change(Number(id), { filterValues: undefined, filterType: undefined }), true, false),
        setValues: (id, values, filterType) => this.rearrange((a) => a.change(Number(id), { filterValues: [...values], filterType }), true, false),
        kind: (id) => this.filterValues.kind(fieldAt(id)),
        searchable: () => true,
        list: (id) => this.filterValues.list(fieldAt(id)),
        tree: (id, signal) => this.filterValues.tree(fieldAt(id), signal),
      },
      this,
      'mx-pivot-grid',
    );
    this.chooser = new PivotFieldChooser<T>({
      owner: this,
      fields: () => this.arranged().fields,
      given: (at) => this.fields[at]?.area,
      options: () => this.fieldChooser,
      apply: (fields) => this.rearrange((a) => fields.reduce((any, f, at) => a.change(at, this.withUnset(a.fields[at], f)) || any, false), true, false),
      values: () => this.filterValues,
      count: (n) => this.formatter().count(n),
      text: (key, values) => this.string(key, values),
      // Not into a pivot going away with its window.
      returnFocus: () => {
        if (!this.isDisposed) this.table.focusActive(false);
      },
    });
    // The table takes its roles and its name when it is first drawn (`PivotView.draw`, `writeLabel`).
    this.viewport = part<HTMLDivElement>(this, 'div', 'mx-pivot-grid__viewport');
    this.viewport.attr.add({ tabindex: '0' });
    this.head = part<HTMLDivElement>(this.viewport, 'div', 'mx-pivot-grid__head');
    this.body = part<HTMLDivElement>(this.viewport, 'div', 'mx-pivot-grid__body');
    this.note = part<HTMLDivElement>(this, 'div', 'mx-pivot-grid__note');
    this.note.attr.add({ role: 'alert' });
    this.noteText = part<HTMLSpanElement>(this.note, 'span', 'mx-pivot-grid__note-text');
    this.retry = new Button({});
    this.retry.motif.on('click', () => this.refresh());
    this.note.controls.add(this.retry);
    kept(this.note, false);
    this.panel = new LoadPanel({ target: this.viewport, value: () => this.state.status === 'loading', delay: 300 });
    this.controls.add(this.panel);
    // The table's menu, on its headers, the corner's titles and its data cells.
    this.menu = new ContextMenu({ target: this.viewport });
    this.menu.onOpening((e) => this.menuOpening(e));
    this.controls.add(this.menu);
    this.table = new PivotView<T>(this.viewport, this.head, this.body, {
      emptyText: () => this.emptyText,
      cellTemplate: () => (this.props as PivotGridProps<T> | undefined)?.cellTemplate,
      cellClass: () => (this.props as PivotGridProps<T> | undefined)?.cellClass,
      toggle: (axis, member) => this.toggle(axis, member),
      cellClick: (ctx, event) => this.cellClickEmitter.fire({ ...ctx, event }),
      cellLabel: (row, column, field, value) => this.string('pivotCellLabel', { row, column, field, value }),
    });

    for (const name of OWN) if (own[name] !== undefined) this.bindProperty(name, own[name]);
    if (own.onCellClick) this.onCellClick(own.onCellClick);
    if (own.onExpanding) this.onExpanding(own.onExpanding);
    if (own.onExpanded) this.onExpanded(own.onExpanded);
    if (own.onContentReady) this.onContentReady(own.onContentReady);
    if (own.onDataErrorOccurred) this.onDataErrorOccurred(own.onDataErrorOccurred);
    if (own.onFieldsChanged) this.onFieldsChanged(own.onFieldsChanged);
    if (own.onContextMenuPreparing) this.onContextMenuPreparing(own.onContextMenuPreparing);

    for (const name of LOADS) this.observeProperty(name, () => this.askLoad());
    this.observeProperty('dataSource', () => this.watchSource());
    this.observeProperty('fields', () => {
      this.panelView.draw();
      this.chooser.refresh();
    });
    this.observeProperty('fieldPanel', () => this.panelView.draw());
    this.observeProperty('fieldChooser', () => this.panelView.draw());
    for (const name of LAYS) this.observeProperty(name, () => this.layOut());
    this.observeProperty('label', () => this.writeLabel());
    this.observeProperty('rowHeight', () => this.askMeasure());
    onLanguage(this, () => {
      this.retry.text = this.string('retry');
      this.panelView.draw();
      this.layOut();
    });
    probeLengths(this, [ROW_HEIGHT], 'block');
    onLayout(this.viewport, 'size', () => this.askMeasure(), { owner: this });
    onLayout(this.viewport, 'look', () => this.askMeasure(), { owner: this });
    this.viewport.motif.on('scroll', () => this.askMeasure());
    this.viewport.motif.on('keydown', (_: unknown, e: KeyboardEvent) => {
      if (this.table.key(e)) e.preventDefault();
    });
    this.panelView.draw();
    this.motif.setDisposable(() => {
      this.loader.dispose();
      this.chooser.close(false);
      this.panelView.dispose();
      this.fieldsChangedEmitter.dispose();
      this.contextMenuPreparingEmitter.dispose();
      this.watching?.dispose();
      this.cellClickEmitter.dispose();
      this.expandingEmitter.dispose();
      this.expandedEmitter.dispose();
      this.contentReadyEmitter.dispose();
      this.dataErrorEmitter.dispose();
    });
  }

  // Properties (see PivotGridProps).

  get data(): readonly T[] {
    return this.getProperty<readonly T[] | undefined>('data') ?? [];
  }
  set data(value: Bind<readonly T[]>) {
    this.assignProperty('data', value);
  }
  get dataSource(): data.DataSource<T, any> | null {
    return this.getProperty<data.DataSource<T, any> | null | undefined>('dataSource') ?? null;
  }
  set dataSource(value: Bind<data.DataSource<T, any> | null>) {
    this.assignProperty('dataSource', value);
  }
  get fields(): readonly PivotGridField<T>[] {
    return this.getProperty<readonly PivotGridField<T>[] | undefined>('fields') ?? [];
  }
  set fields(value: Bind<readonly PivotGridField<T>[]>) {
    this.assignProperty('fields', value);
  }
  get fieldPanel(): PivotGridFieldPanel {
    return this.getProperty<PivotGridFieldPanel | undefined>('fieldPanel') ?? {};
  }
  set fieldPanel(value: Bind<PivotGridFieldPanel>) {
    this.assignProperty('fieldPanel', value);
  }
  get fieldChooser(): PivotGridFieldChooser {
    return this.getProperty<PivotGridFieldChooser | undefined>('fieldChooser') ?? {};
  }
  set fieldChooser(value: Bind<PivotGridFieldChooser>) {
    this.assignProperty('fieldChooser', value);
  }

  /** The fields as arranged now: `fields`, with the changes the user or `fieldOption` made to them since it was given. */
  get arrangedFields(): readonly PivotGridField<T>[] {
    return this.arranged().fields;
  }
  get rowHeaderLayout(): 'tree' | 'tabular' {
    return this.getProperty<'tree' | 'tabular' | undefined>('rowHeaderLayout') === 'tabular' ? 'tabular' : 'tree';
  }
  set rowHeaderLayout(value: Bind<'tree' | 'tabular'>) {
    this.assignProperty('rowHeaderLayout', value);
  }
  get dataFieldArea(): 'column' | 'row' {
    return this.getProperty<'column' | 'row' | undefined>('dataFieldArea') === 'row' ? 'row' : 'column';
  }
  set dataFieldArea(value: Bind<'column' | 'row'>) {
    this.assignProperty('dataFieldArea', value);
  }
  get showRowTotals(): boolean {
    return this.getProperty<boolean | undefined>('showRowTotals') !== false;
  }
  set showRowTotals(value: Bind<boolean>) {
    this.assignProperty('showRowTotals', value);
  }
  get showColumnTotals(): boolean {
    return this.getProperty<boolean | undefined>('showColumnTotals') !== false;
  }
  set showColumnTotals(value: Bind<boolean>) {
    this.assignProperty('showColumnTotals', value);
  }
  get showRowGrandTotals(): boolean {
    return this.getProperty<boolean | undefined>('showRowGrandTotals') !== false;
  }
  set showRowGrandTotals(value: Bind<boolean>) {
    this.assignProperty('showRowGrandTotals', value);
  }
  get showColumnGrandTotals(): boolean {
    return this.getProperty<boolean | undefined>('showColumnGrandTotals') !== false;
  }
  set showColumnGrandTotals(value: Bind<boolean>) {
    this.assignProperty('showColumnGrandTotals', value);
  }
  get showTotalsPrior(): 'none' | 'rows' | 'columns' | 'both' {
    return this.getProperty<'none' | 'rows' | 'columns' | 'both' | undefined>('showTotalsPrior') ?? 'none';
  }
  set showTotalsPrior(value: Bind<'none' | 'rows' | 'columns' | 'both'>) {
    this.assignProperty('showTotalsPrior', value);
  }
  get emptyText(): string {
    return this.getProperty<string | undefined>('emptyText') ?? '';
  }
  set emptyText(value: Bind<string>) {
    this.assignProperty('emptyText', value);
  }
  get rowHeight(): number | null {
    const h = this.getProperty<number | undefined>('rowHeight');
    return typeof h === 'number' && h > 0 ? h : null;
  }
  set rowHeight(value: Bind<number>) {
    this.assignProperty('rowHeight', value);
  }
  get locale(): string {
    return this.getProperty<string | undefined>('locale') || uiLocale.locale;
  }
  set locale(value: Bind<string>) {
    this.assignProperty('locale', value);
  }
  get texts(): Partial<UiStrings> {
    return this.getProperty<Partial<UiStrings> | undefined>('texts') ?? {};
  }
  set texts(value: Bind<Partial<UiStrings>>) {
    this.assignProperty('texts', value);
  }
  get label(): string {
    return this.getProperty<string | undefined>('label') ?? '';
  }
  set label(value: Bind<string>) {
    this.assignProperty('label', value);
  }

  /** Whether the pivot is loading, drawn, failed, or has not loaded yet. */
  get status(): 'idle' | 'loading' | 'ready' | 'error' {
    return this.state.status;
  }

  /** The error of the last load, while `status` is `'error'`. */
  get error(): data.DataError | null {
    return this.failure;
  }

  /** The last result of the data layer, as it gave it. */
  get result(): data.PivotLoadResult | null {
    return this.loaded;
  }

  /** The result laid out as drawn: the lines of both axes and their header cells. */
  get layout(): PivotLayout<T> | null {
    return this.laidOut;
  }

  /** Occurs when a data cell is clicked. */
  get onCellClick(): MotifEvent<PivotGridCellClickEventArgs<T>> {
    return this.cellClickEmitter.event;
  }
  /** Occurs before a member opens or closes; `cancel` keeps it. */
  get onExpanding(): MotifEvent<PivotGridExpandingEventArgs> {
    return this.expandingEmitter.event;
  }
  /** Occurs after a member opened or closed and the table shows it. */
  get onExpanded(): MotifEvent<PivotGridExpandedEventArgs> {
    return this.expandedEmitter.event;
  }
  /** Occurs when a loaded pivot is drawn. */
  get onContentReady(): MotifEvent<PivotGridContentReadyEventArgs> {
    return this.contentReadyEmitter.event;
  }
  /** Occurs when loading fails. */
  get onDataErrorOccurred(): MotifEvent<PivotGridDataErrorEventArgs> {
    return this.dataErrorEmitter.event;
  }
  /** Occurs after the fields are arranged anew, by the user or by `fieldOption`. */
  get onFieldsChanged(): MotifEvent<PivotGridFieldsChangedEventArgs<T>> {
    return this.fieldsChangedEmitter.event;
  }
  /** Occurs before the menu of a header, a title of the corner or a data cell opens; change its `items`, or `cancel`. */
  get onContextMenuPreparing(): MotifEvent<PivotGridContextMenuPreparingEventArgs<T>> {
    return this.contextMenuPreparingEmitter.event;
  }

  /**
   * Reads a field's options (a copy), or one of them; writes one or several, laid over `fields` as the user's changes
   * are (`arrangedFields`). A field is named by its place in `fields`, its `name`, its `field` or its `title`.
   */
  fieldOption(id: number | string): PivotGridField<T> | undefined;
  fieldOption<K extends keyof PivotGridField<T>>(id: number | string, name: K): PivotGridField<T>[K] | undefined;
  fieldOption<K extends keyof PivotGridField<T>>(id: number | string, name: K, value: PivotGridField<T>[K]): void;
  fieldOption(id: number | string, options: Partial<PivotGridField<T>>): void;
  fieldOption(id: number | string, ...args: unknown[]): unknown {
    const a = this.arranged();
    const at = a.find(id);
    if (at < 0) return undefined;
    const [name, value] = args;
    if (name === undefined) return { ...a.fields[at] };
    if (typeof name === 'string' && args.length < 2) return a.fields[at][name as keyof PivotGridField<T>];
    const values = (typeof name === 'string' ? { [name]: value } : name) as Partial<PivotGridField<T>>;
    this.rearrange((arr) => arr.change(at, values), false, Object.keys(values).every((key) => LAYOUT_ONLY.has(key)));
    return undefined;
  }

  /** Loads the pivot again: the rows may have changed. */
  refresh(): void {
    this.load();
  }

  /** Opens every member of an axis, or of one of its levels (0 is the top level). On a server, the members are loaded. */
  expandAll(area: 'row' | 'column', level?: number): void {
    this.expansion.setAll(area, true, level);
    if (this.loader.remote(this.dataSource)) this.load();
    else this.layOut();
  }

  /** Opens the field chooser window, unless `fieldChooser.enabled` is `false`. */
  openFieldChooser(): void {
    if (this.fieldChooser.enabled !== false) this.chooser.open();
  }

  /** Closes the field chooser; in `onDemand` mode without applying what was changed in it. */
  closeFieldChooser(): void {
    this.chooser.close(false);
  }

  /** Closes every member of an axis, or of one of its levels (0 is the top level). */
  collapseAll(area: 'row' | 'column', level?: number): void {
    this.expansion.setAll(area, false, level);
    this.layOut();
  }

  /** A string of `texts` or `uiLocale`, with `{name}` parts filled. */
  private string(key: keyof UiStrings, values?: Record<string, unknown>): string {
    return fillText(this.texts[key] ?? uiLocale.strings[key], this.locale, values);
  }

  // Several props set at once ask for one load, in the next task.
  private askLoad() {
    if (this.loadAsked) return;
    this.loadAsked = true;
    queueMicrotask(() => {
      this.loadAsked = false;
      if (!this.isDisposed) this.load();
    });
  }

  /** The arrangement of the fields, taken up to the `fields` that read now. */
  private arranged(): PivotArrangement<T> {
    this.arrangement.use(this.fields);
    return this.arrangement;
  }

  /**
   * Arranges the fields anew: the levels each axis keeps from the top keep their open members, the pivot loads again
   * (or lays out again, `layOnly`), the panel draws again and `onFieldsChanged` tells it.
   */
  private rearrange(change: (a: PivotArrangement<T>) => boolean, byUser: boolean, layOnly: boolean) {
    const a = this.arranged();
    const before = new PivotFields(a.fields);
    if (!change(a)) return;
    const after = new PivotFields(a.fields);
    this.expansion.keep('row', this.levelsKept(before, after, 'row'));
    this.expansion.keep('column', this.levelsKept(before, after, 'column'));
    this.panelView.draw();
    this.chooser.refresh();
    if (layOnly && this.loaded) {
      this.model = after;
      this.layOut();
    } else this.load();
    this.fieldsChangedEmitter.fire({ fields: a.fields, byUser });
  }

  /** A field's options as `next` has them, those `now` has and `next` does not taken away. */
  private withUnset(now: PivotGridField<T>, next: PivotGridField<T>): Partial<PivotGridField<T>> {
    const out: Record<string, unknown> = { ...next };
    for (const key of Object.keys(now)) if (!(key in next)) out[key] = undefined;
    return out as Partial<PivotGridField<T>>;
  }

  /** How many levels from the top an axis keeps through a change: the same field grouped by the same interval. */
  private levelsKept(before: PivotFields<T>, after: PivotFields<T>, axis: 'row' | 'column'): number {
    const was = axis === 'row' ? before.rows : before.columns;
    const now = axis === 'row' ? after.rows : after.columns;
    let n = 0;
    while (n < was.length && n < now.length && before.nameOf(was[n].field) === after.nameOf(now[n].field) && was[n].interval === now[n].interval) n++;
    return n;
  }

  private load() {
    this.model = new PivotFields(this.arranged().fields);
    this.state.status = 'loading';
    this.failure = null;
    kept(this.note, false);
    put(this.viewport, 'aria-busy', 'true');
    const source = this.dataSource;
    this.loader.load(this.data, source, this.model, this.expansion, this.locale).then(
      (result) => {
        if (this.isDisposed) return;
        this.loaded = result;
        this.state.status = 'ready';
        put(this.viewport, 'aria-busy', null);
        this.layOut();
        this.contentReadyEmitter.fire({ result });
        for (const e of this.waiting.splice(0)) this.expandedEmitter.fire(e);
      },
      (error: unknown) => {
        if (this.isDisposed || data.isAbortError(error)) return;
        const failure = data.DataError.from(error, 'load');
        this.failure = failure;
        this.state.status = 'error';
        put(this.viewport, 'aria-busy', null);
        this.waiting = [];
        text(this.noteText, failure.plainMessage);
        kept(this.note, true);
        this.dataErrorEmitter.fire({ error: failure });
      },
    );
  }

  /** A data source's new query (filter, search) or its reload loads the pivot again. */
  private watchSource() {
    this.watching?.dispose();
    this.watching = null;
    const source = this.dataSource;
    if (!source) return;
    this.watching = source.onChanged((e) => {
      if (e.reason === 'query' || e.reason === 'reload' || e.reason === 'rows') this.askLoad();
    });
  }

  private layoutOptions(): PivotLayoutOptions {
    return {
      rowHeaderLayout: this.rowHeaderLayout,
      dataFieldArea: this.dataFieldArea,
      showRowTotals: this.showRowTotals,
      showColumnTotals: this.showColumnTotals,
      showRowGrandTotals: this.showRowGrandTotals,
      showColumnGrandTotals: this.showColumnGrandTotals,
      showTotalsPrior: this.showTotalsPrior,
    };
  }

  private formatter(): CellFormatter {
    const locale = this.locale;
    if (this.formatterCache?.locale !== locale) this.formatterCache = new CellFormatter(locale, () => [this.string('yes'), this.string('no')]);
    return this.formatterCache;
  }

  /** Lays the last result out again with the props as they read now. */
  private layOut() {
    const result = this.loaded;
    if (!result || this.isDisposed) return;
    const formatter = this.formatter();
    const texts = new PivotTexts(this.model, formatter, (key, values) => this.string(key, values));
    this.laidOut = new PivotLayout(result, this.model, this.expansion, this.layoutOptions(), (axis, m) => texts.member(axis, m), formatter.collator);
    this.table.draw(this.laidOut, texts);
    this.writeLabel();
    this.askMeasure();
  }

  /** The table's name, once it is a table: a name on an element with no role is no name. */
  private writeLabel() {
    put(this.viewport, 'aria-label', this.laidOut && this.label ? this.label : null);
  }

  private toggle(axis: 'row' | 'column', member: data.PivotMember) {
    const levels = axis === 'row' ? this.model.rows : this.model.columns;
    const shown = !!member.children && this.expansion.isOpen(axis, member, levels);
    const e: PivotGridExpandingEventArgs = { area: axis, path: member.path, expanded: !shown, cancel: false };
    this.expandingEmitter.fire(e);
    if (e.cancel) return;
    this.expansion.set(axis, member.path, !shown);
    const told = { area: axis, path: member.path, expanded: !shown };
    // A server computes the children of the members open only: they come with the next load.
    if (!shown && !member.children && this.loader.remote(this.dataSource)) {
      this.waiting.push(told);
      this.load();
      return;
    }
    this.layOut();
    this.expandedEmitter.fire(told);
  }

  /** The table's menu for the part it opens on, as `onContextMenuPreparing` leaves it; nothing outside the cells. */
  private menuOpening(e: ContextMenuOpeningEventArgs) {
    const place = this.table.menuAt(e.part);
    const layout = this.laidOut;
    if (!place || !layout) {
      e.cancel = true;
      return;
    }
    const args: PivotGridContextMenuPreparingEventArgs<T> = { ...this.menuTarget(place, layout), items: this.menuItems(place, layout), cancel: false };
    this.contextMenuPreparingEmitter.fire(args);
    if (args.cancel) {
      e.cancel = true;
      return;
    }
    this.menu.label = place.area === 'data' || !place.text ? this.string('pivotCellMenu') : this.string('pivotHeaderMenu', { title: place.text });
    e.items = args.items;
  }

  /** What the menu opens on, as `onContextMenuPreparing` tells it. */
  private menuTarget(place: PivotMenuPlace<T>, layout: PivotLayout<T>): Omit<PivotGridContextMenuPreparingEventArgs<T>, 'items' | 'cancel'> {
    const fields = layout.fields;
    if (place.area === 'data') return { area: 'data', cell: place.cell };
    if (place.area === 'corner') return { area: 'corner', field: fields.rows[place.level]?.field };
    const cell = place.header;
    const levels = place.area === 'row' ? fields.rows : fields.columns;
    return {
      area: place.area,
      kind: cell.kind === 'measure' ? 'dataField' : cell.kind,
      path: cell.member.path,
      field: cell.kind === 'measure' ? fields.data[cell.measure] : levels[cell.member.path.length - 1]?.field,
    };
  }

  /** The menu's own items: the member opened or closed, its whole level, the other axis sorted by it, its field hidden, the field chooser. */
  private menuItems(place: PivotMenuPlace<T>, layout: PivotLayout<T>): MenuItem[] {
    const fields = layout.fields;
    const groups: MenuItem[][] = [];
    if (place.area === 'row' || place.area === 'column') {
      const axis = place.area;
      const cell = place.header;
      const levels = axis === 'row' ? fields.rows : fields.columns;
      const level = cell.member.path.length - 1;
      const open: MenuItem[] = [];
      if (cell.open !== null) open.push({ text: this.string(cell.open ? 'pivotCollapse' : 'pivotExpand'), click: () => this.toggle(axis, cell.member) });
      if (cell.kind !== 'measure' && level >= 0 && level < levels.length - 1) open.push(...this.levelItems(axis, level));
      groups.push(open, this.sortItems(axis, cell, fields), this.hideItems(cell.kind === 'measure' ? fields.data[cell.measure] : levels[level]?.field, fields));
    } else if (place.area === 'corner' && place.level >= 0) {
      const levels = fields.rows;
      groups.push(place.level < levels.length - 1 ? this.levelItems('row', place.level) : [], this.hideItems(levels[place.level]?.field, fields));
    }
    if (this.fieldChooser.enabled !== false) groups.push([{ text: this.string('pivotFieldChooser'), click: () => this.openFieldChooser() }]);
    return groups.filter((g) => g.length).flatMap((g, i) => g.map((item, j) => (i > 0 && j === 0 ? { ...item, beginGroup: true } : item)));
  }

  private levelItems(axis: 'row' | 'column', level: number): MenuItem[] {
    return [
      { text: this.string('pivotExpandAll'), click: () => this.expandAll(axis, level) },
      { text: this.string('pivotCollapseAll'), click: () => this.collapseAll(axis, level) },
    ];
  }

  /** Hides a field from the table: out of every area, as the field panel takes it out. */
  private hideItems(field: PivotGridField<T> | undefined, fields: PivotFields<T>): MenuItem[] {
    const at = field ? fields.fields.indexOf(field) : -1;
    if (!field || at < 0 || field.allowDragging === false || this.fieldPanel.allowFieldDragging === false) return [];
    return [{ text: this.string('pivotHideField', { title: fields.title(field) }), click: () => this.rearrange((a) => a.move(at, undefined, 0), true, false) }];
  }

  /**
   * Sorts each field of the other axis by the values of a header's row or column: by the data field of a title, else by
   * one picked in a submenu where there are several. Checked while it does; chosen again, the field has its own order.
   */
  private sortItems(axis: 'row' | 'column', cell: PivotHeaderCell, fields: PivotFields<T>): MenuItem[] {
    const measures = cell.kind === 'measure' ? [cell.measure] : fields.data.map((_, m) => m);
    if (!measures.length) return [];
    const path = cell.member.path;
    const key = JSON.stringify(path);
    const out: MenuItem[] = [];
    const seen = new Set<PivotGridField<T>>();
    for (const level of axis === 'row' ? fields.columns : fields.rows) {
      const field = level.field;
      if (seen.has(field) || field.allowSorting === false) continue;
      seen.add(field);
      const at = fields.fields.indexOf(field);
      const sorted = (m: number) => fields.dataIndex(field.sortBySummaryField) === m && JSON.stringify(field.sortBySummaryPath ?? []) === key;
      const choose = (m: number) => () =>
        this.rearrange((a) => a.change(at, sorted(m) ? { sortBySummaryField: undefined, sortBySummaryPath: undefined } : { sortBySummaryField: fields.dataRef(m), sortBySummaryPath: path.length ? [...path] : undefined }), true, true);
      const text = this.string(axis === 'row' ? 'pivotSortByRow' : 'pivotSortByColumn', { field: fields.title(field) });
      out.push(measures.length === 1 ? { text, checked: sorted(measures[0]), click: choose(measures[0]) } : { text, items: measures.map((m) => ({ text: fields.title(fields.data[m]), checked: sorted(m), click: choose(m) })) });
    }
    return out;
  }

  private askMeasure() {
    measure(this, this.readView, this.writeView);
  }

  private readonly readView = () => {
    const box = boxOf(this.viewport);
    const head = boxOf(this.head).offsetHeight;
    return { top: box.scrollTop, start: box.scrollStart, width: box.clientWidth, height: box.clientHeight, head, row: this.rowHeight ?? lengthOf(this, ROW_HEIGHT, 36, 'block') };
  };

  private readonly writeView = (v: { top: number; start: number; width: number; height: number; head: number; row: number }) => {
    this.table.setRowHeight(v.row);
    this.table.viewed(v.top, v.start, v.width, v.height, v.head);
  };
}

