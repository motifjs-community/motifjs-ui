import { DisposableStore, Emitter, errorHandler, reactive, untracked, type Bind, type Component, type Event as MotifEvent, type IBaseProp, type IDisposable } from '@motifx/core';
import { data } from '@motifx-community/data';
import { writeClipboard } from '../../core/clipboard';
import { Control } from '../../core/control';
import { part } from '../../core/draw-parts';
import { fillText } from '../../core/fill-text';
import { boxOf, isRtl, lengthOf, measure, onLayout, probeLengths } from '../../core/measure';
import { onLanguage } from '../../core/on-language';
import { kept, mark, put, text } from '../../core/part-writes';
import { saveText } from '../../core/save-text';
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
import { fieldTypes, PivotLoader } from './model/PivotLoader';
import type { PivotCellKey } from './model/PivotCellRanges';
import { copyCells, copyText } from './model/pivot-copy';
import { pivotCsv } from './model/pivot-csv';
import { PivotSheetBuilder } from './model/PivotSheet';
import type { PivotWindowHeader, PivotWindowLine } from './model/PivotAxisWindow';
import { placeKeyOf } from './model/pivot-line-key';
import { PivotStateStore, readState } from './model/PivotStateStore';
import { PivotTexts } from './model/PivotTexts';
import { type PivotTable, PivotWholeTable, type PivotWindowTable } from './model/PivotTable';
import { PivotWindows } from './model/PivotWindows';
import { chartEntries, chartOf, levelArguments, memberArgument, shownArguments, type PivotChart, type PivotChartArgument } from './model/PivotChart';
import type { PivotGridChartData } from './pivot-grid-chart-data';
import type { PivotGridChartOptions } from './pivot-grid-chart-options';
import type { PivotGridCellClickEventArgs } from './pivot-grid-cell-click-event-args';
import type { PivotGridCellDblClickEventArgs } from './pivot-grid-cell-dbl-click-event-args';
import type { PivotGridDrillDown } from './pivot-grid-drill-down';
import { drillOf } from './model/PivotDrill';
import type { PivotGridCellContext } from './pivot-grid-cell-context';
import type { PivotGridCellPoint, PivotGridCellRange } from './pivot-grid-cell-range';
import type { PivotGridCellSelectionChangedEventArgs } from './pivot-grid-cell-selection-changed-event-args';
import type { PivotGridColumn } from './pivot-grid-column';
import type { PivotGridColumnResizedEventArgs } from './pivot-grid-column-resized-event-args';
import type { PivotGridColumnResizing } from './pivot-grid-column-resizing';
import type { PivotGridContentReadyEventArgs } from './pivot-grid-content-ready-event-args';
import type { PivotGridContextMenuPreparingEventArgs } from './pivot-grid-context-menu-preparing-event-args';
import type { PivotGridCopyingEventArgs } from './pivot-grid-copying-event-args';
import type { PivotGridDataErrorEventArgs } from './pivot-grid-data-error-event-args';
import type { PivotGridExpandedEventArgs } from './pivot-grid-expanded-event-args';
import type { PivotGridExpandingEventArgs } from './pivot-grid-expanding-event-args';
import type { PivotGridExport } from './pivot-grid-export';
import type { PivotGridExportOptions } from './pivot-grid-export-options';
import type { PivotGridExportedEventArgs } from './pivot-grid-exported-event-args';
import type { PivotGridExportingEventArgs } from './pivot-grid-exporting-event-args';
import type { PivotGridSheet } from './pivot-grid-sheet';
import type { PivotGridSheetOptions } from './pivot-grid-sheet-options';
import type { PivotGridField } from './pivot-grid-field';
import type { PivotGridFieldChooser } from './pivot-grid-field-chooser';
import type { PivotGridFieldPanel } from './pivot-grid-field-panel';
import type { PivotGridFieldsChangedEventArgs } from './pivot-grid-fields-changed-event-args';
import type { PivotGridProps } from './pivot-grid-props';
import type { PivotGridAxisState, PivotGridFieldState, PivotGridState } from './pivot-grid-state';
import { PivotFieldChooser } from './view/PivotFieldChooser';
import { PivotFieldPanel } from './view/PivotFieldPanel';
import { PivotView, sameColumn, type PivotMenuPlace } from './view/PivotView';

const OWN = [
  'data',
  'dataSource',
  'fields',
  'fieldPanel',
  'fieldChooser',
  'cellSelection',
  'rowHeaderLayout',
  'dataFieldArea',
  'showRowTotals',
  'showColumnTotals',
  'showRowGrandTotals',
  'showColumnGrandTotals',
  'showTotalsPrior',
  'showEmptyRows',
  'showEmptyColumns',
  'emptyText',
  'rowHeight',
  'locale',
  'texts',
  'label',
  'export',
  'columnResizing',
  'wrapColumnHeaders',
] as const;
/** What a new load is needed for; the other props only lay the result out again. */
const LOADS = ['data', 'dataSource', 'fields'] as const;
const LAYS = ['rowHeaderLayout', 'dataFieldArea', 'showRowTotals', 'showColumnTotals', 'showRowGrandTotals', 'showColumnGrandTotals', 'showTotalsPrior', 'showEmptyRows', 'showEmptyColumns', 'emptyText', 'locale', 'texts', 'columnResizing'] as const;
/** How the user resizes columns where `columnResizing` says nothing. */
const RESIZING = { minWidth: 48, step: 10, fineStep: 1 };
const ROW_HEIGHT = 'var(--_row-height)';
/** Field options that change only how the result is laid out: a change to them lays it out again without a load. */
const LAYOUT_ONLY = new Set<string>(['title', 'format', 'sortBy', 'compare', 'sortBySummaryField', 'sortBySummaryPath', 'showTotals', 'width', 'allowDragging', 'allowSorting', 'allowFiltering', 'allowResizing', 'allowExpanding', 'headerFilterItems', 'name', 'summaryDisplayMode', 'displayAlong', 'runningTotal', 'calculateSummaryValue']);
/** The field options a state keeps: those the user changes. */
const STATE_KEYS = ['area', 'areaIndex', 'visible', 'sortOrder', 'sortBySummaryField', 'sortBySummaryPath', 'filterValues', 'filterType'] as const;
/** The values a header filter's list shows at once. */
const FILTER_ROWS = 10;
/** A pivot read in parts: the members a part holds on each axis, the parts kept, a jump's wait for the scroll to stop. */
const PART_SIZE = { rows: 100, columns: 40 };
const CACHE_BLOCKS = 60;
const SCROLL_STOP_MS = 120;
/** The cells Ctrl+C reads before it copies, in a pivot read in parts. */
const COPY_LIMIT = 100_000;
/** The cells an export reads at a time, in a pivot read in parts: a run of rows across every column. */
const EXPORT_RUN_CELLS = 20_000;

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
  private readonly progress = reactive({ status: 'idle' as 'idle' | 'loading' | 'ready' | 'error' });
  /** Where `layoutKey` keeps the state, and the kept state, taken once the fields are given. */
  private readonly stateStore: PivotStateStore | null;
  private pending: PivotGridState | null = null;
  private model = new PivotFields<T>([]);
  private loaded: data.PivotLoadResult | null = null;
  private laidOut: PivotLayout<T> | null = null;
  /** The table drawn: the whole layout, or the lines and values read in parts. */
  private drawn: PivotTable<T> | null = null;
  /** A source that computes the parts of pivots: the pivot is read in parts as the view reaches them. */
  private windows: PivotWindows<T> | null = null;
  /** The layout the windows were made for: another one makes them anew. */
  private windowsShape = '';
  private formatterCache: CellFormatter | null = null;
  private failure: data.DataError | null = null;
  private watching: IDisposable | null = null;
  private loadAsked = false;
  /** Opened members that wait for a server's answer, told with `onExpanded` once it is drawn. */
  private waiting: PivotGridExpandedEventArgs[] = [];
  private readonly cellClickEmitter = new Emitter<PivotGridCellClickEventArgs<T>>();
  private readonly cellDblClickEmitter = new Emitter<PivotGridCellDblClickEventArgs<T>>();
  private readonly expandingEmitter = new Emitter<PivotGridExpandingEventArgs>();
  private readonly expandedEmitter = new Emitter<PivotGridExpandedEventArgs>();
  private readonly contentReadyEmitter = new Emitter<PivotGridContentReadyEventArgs>();
  private readonly dataErrorEmitter = new Emitter<PivotGridDataErrorEventArgs>();
  private readonly fieldsChangedEmitter = new Emitter<PivotGridFieldsChangedEventArgs<T>>();
  private readonly contextMenuPreparingEmitter = new Emitter<PivotGridContextMenuPreparingEventArgs<T>>();
  private readonly cellSelectionChangedEmitter = new Emitter<PivotGridCellSelectionChangedEventArgs>();
  private readonly copyingEmitter = new Emitter<PivotGridCopyingEventArgs>();
  private readonly exportingEmitter = new Emitter<PivotGridExportingEventArgs>();
  private readonly exportedEmitter = new Emitter<PivotGridExportedEventArgs>();
  /** Who listens to `onExporting`: a format the pivot does not write is written there. */
  private exportingListeners = 0;
  private exportingEvent: MotifEvent<PivotGridExportingEventArgs> | null = null;
  /** The panel over the table while an export runs, and what it shows. */
  private readonly exportPanel: LoadPanel;
  private readonly exporting = reactive({ shown: false, text: '', progress: true, cancel: true, loaded: 0, total: 0 });
  /** Stops the export the panel shows. */
  private stopPanelExport: (() => void) | null = null;
  /** The exports running, stopped when the pivot goes. */
  private readonly exportRuns = new Set<AbortController>();
  /** The widths the user gave columns: a field's by its place in `fields`, and those of the columns of no field. */
  private readonly fieldWidths = new Map<number, number>();
  private readonly ownWidths: { tree?: number; titles?: number; data?: number } = {};
  private readonly columnResizedEmitter = new Emitter<PivotGridColumnResizedEventArgs<T>>();
  /** A column resized with the arrow keys ("Width" in its menu): its width before, and now. */
  private adjusting: { column: PivotGridColumn<T>; original: number; width: number } | null = null;
  /** Says what Ctrl+C copied. */
  private readonly live: Component<HTMLSpanElement>;
  /** Cell ranges given before the first layout: taken once it is drawn. */
  private givenRanges: readonly PivotGridCellRange[] | null = null;
  /** The texts the last layout was drawn with. */
  private drawnTexts: PivotTexts<T> | null = null;
  /** Counts the draws, the parts read and the moves of the view: what a chart of the pivot follows. */
  private readonly charted = reactive({ n: 0 });
  /** The lines in view, read in parts. */
  private lastView: { rows: { first: number; end: number }; columns: { first: number; end: number } } | null = null;
  /** The members of levels charts read, by the windows they were read from. */
  private readonly levels = new WeakMap<PivotWindows<T>, Map<string, data.PivotMember[] | 'reading'>>();

  constructor(props?: IBaseProp<PivotGridProps<T>>) {
    super('div', props);
    const own = (this.props ?? {}) as PivotGridProps<T>;
    this.class.add('mx-pivot-grid');
    this.stateStore = own.layoutKey ? new PivotStateStore(own.layoutKey, own.layoutStorage) : null;
    this.pending = this.stateStore?.read() ?? (own.state ? readState(own.state) : null);
    // Over the table.
    this.panelView = new PivotFieldPanel<T>(this, {
      fields: () => this.arranged().fields,
      panel: () => this.fieldPanel,
      move: (at, area, place) => this.rearrange((a) => a.move(at, area, place), true, false),
      sort: (at, order) => this.rearrange((a) => a.change(at, { sortOrder: order }), true, false),
      filter: (at, anchor) => this.headerFilter.open(String(at), anchor, anchor),
      chooser: () => this.fieldChooser.enabled !== false,
      openChooser: () => this.openFieldChooser(),
      exports: () => this.exportCommands(),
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
    this.live = part<HTMLSpanElement>(this, 'span', 'mx-sr-only');
    this.live.attr.add({ 'aria-live': 'polite' });
    this.panel = new LoadPanel({ target: this.viewport, value: () => this.progress.status === 'loading', delay: 300 });
    this.controls.add(this.panel);
    this.exportPanel = new LoadPanel({
      target: this.viewport,
      value: () => this.exporting.shown,
      delay: 300,
      message: () => this.exportMessage(),
      cancelable: () => this.exporting.cancel,
      cancelText: () => this.string('pivotExportCancel'),
      onCancel: () => this.cancelExport(),
    });
    this.controls.add(this.exportPanel);
    // The table's menu, on its headers, the corner's titles and its data cells.
    this.menu = new ContextMenu({ target: this.viewport });
    this.menu.onOpening((e) => this.menuOpening(e));
    this.controls.add(this.menu);
    this.table = new PivotView<T>(this.viewport, this.head, this.body, {
      emptyText: () => this.emptyText,
      cellTemplate: () => (this.props as PivotGridProps<T> | undefined)?.cellTemplate,
      cellClass: () => (this.props as PivotGridProps<T> | undefined)?.cellClass,
      toggle: (axis, member) => this.toggle(axis, member),
      canToggle: (axis, member) => this.canToggle(axis, member),
      cellClick: (ctx, event) => this.cellClickEmitter.fire({ ...ctx, event }),
      cellDblClick: (ctx, event) => this.cellDblClickEmitter.fire({ ...ctx, event }),
      cellLabel: (row, column, field, value) => this.string('pivotCellLabel', { row, column, field, value }),
      selection: () => this.cellSelection,
      selectionChanged: (byUser) => this.cellSelectionChangedEmitter.fire({ ranges: this.cellRanges, byUser }),
      viewing: (rows, columns) => this.viewing(rows, columns),
      width: (column) => this.userWidth(column),
      resizable: (column) => this.canResize(column),
      minWidth: () => this.resizing().minWidth,
      resized: (column, width) => this.applyWidth(column, width, true),
    });

    for (const name of OWN) if (own[name] !== undefined) this.bindProperty(name, own[name]);
    if (own.onCellClick) this.onCellClick(own.onCellClick);
    if (own.onCellDblClick) this.onCellDblClick(own.onCellDblClick);
    if (own.onExpanding) this.onExpanding(own.onExpanding);
    if (own.onExpanded) this.onExpanded(own.onExpanded);
    if (own.onContentReady) this.onContentReady(own.onContentReady);
    if (own.onDataErrorOccurred) this.onDataErrorOccurred(own.onDataErrorOccurred);
    if (own.onFieldsChanged) this.onFieldsChanged(own.onFieldsChanged);
    if (own.onContextMenuPreparing) this.onContextMenuPreparing(own.onContextMenuPreparing);
    if (own.onCellSelectionChanged) this.onCellSelectionChanged(own.onCellSelectionChanged);
    if (own.onCopying) this.onCopying(own.onCopying);
    if (own.onExporting) this.onExporting(own.onExporting);
    if (own.onExported) this.onExported(own.onExported);
    if (own.onColumnResized) this.onColumnResized(own.onColumnResized);

    for (const name of LOADS) this.observeProperty(name, () => this.askLoad());
    this.observeProperty('dataSource', () => this.watchSource());
    this.observeProperty('fields', () => {
      this.panelView.draw();
      this.chooser.refresh();
    });
    this.observeProperty('fieldPanel', () => this.panelView.draw());
    this.observeProperty('fieldChooser', () => this.panelView.draw());
    this.observeProperty('export', () => this.panelView.draw());
    // Column headers that wrap make the header taller: the rows under it are placed again.
    this.observeProperty('wrapColumnHeaders', () => {
      mark(this, 'data-wrap-headers', this.wrapColumnHeaders);
      this.askMeasure();
    });
    mark(this, 'data-wrap-headers', this.wrapColumnHeaders);
    this.observeProperty('cellSelection', () => this.selectionModeChanged());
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
      // A cell template's content keeps its keys (a text field's arrows and Ctrl+C).
      if (this.table.fromContent(e)) return;
      const copying = (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key === 'c' || e.key === 'C' || e.code === 'KeyC');
      // While a column is resized with the arrow keys, they are its.
      if (this.adjusting && this.adjustKey(e)) {
        e.preventDefault();
        return;
      }
      if (copying) {
        e.preventDefault();
        void this.copy();
      } else if (this.table.key(e)) e.preventDefault();
    });
    // A resize with the keys is kept when the focus leaves the table, or the pointer presses on it.
    this.viewport.motif.on('focusout', (_: unknown, e: FocusEvent) => {
      if (this.adjusting && !(e.relatedTarget instanceof Node && this.viewport.element.contains(e.relatedTarget))) this.endAdjust(true);
    });
    this.viewport.motif.on('pointerdown', () => this.endAdjust(true));
    this.panelView.draw();
    this.motif.setDisposable(() => {
      this.loader.dispose();
      this.windows?.dispose();
      this.chooser.close(false);
      this.panelView.dispose();
      this.fieldsChangedEmitter.dispose();
      this.contextMenuPreparingEmitter.dispose();
      this.cellSelectionChangedEmitter.dispose();
      this.copyingEmitter.dispose();
      this.exportingEmitter.dispose();
      this.exportedEmitter.dispose();
      this.columnResizedEmitter.dispose();
      for (const run of this.exportRuns) run.abort();
      this.watching?.dispose();
      this.cellClickEmitter.dispose();
      this.cellDblClickEmitter.dispose();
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
  get cellSelection(): 'none' | 'single' | 'multiple' {
    const mode = this.getProperty<'none' | 'single' | 'multiple' | undefined>('cellSelection');
    return mode === 'single' || mode === 'multiple' ? mode : 'none';
  }
  set cellSelection(value: Bind<'none' | 'single' | 'multiple'>) {
    this.assignProperty('cellSelection', value);
  }

  /** The fields as arranged now: `fields`, with the changes the user or `fieldOption` made to them since it was given. */
  get arrangedFields(): readonly PivotGridField<T>[] {
    return this.arranged().fields;
  }

  /**
   * What the user arranged: the fields' areas, places, order and filters changed over `fields`, and the members opened
   * or closed. Store it and give it back later, or set a `layoutKey`. Assigned, it starts again from `fields`.
   */
  get state(): PivotGridState {
    const a = this.arranged();
    const fields: PivotGridFieldState[] = [];
    a.fields.forEach((_, at) => {
      const own = a.changesOf(at);
      const entry: Record<string, unknown> = { id: this.fieldId(a, at) };
      let any = false;
      for (const key of STATE_KEYS) {
        if (!(key in own)) continue;
        const v = own[key];
        entry[key] = Array.isArray(v) ? [...v] : (v ?? null);
        any = true;
      }
      // The width the user gave its columns.
      const width = this.fieldWidths.get(at);
      if (width !== undefined) {
        entry.width = width;
        any = true;
      }
      if (any) fields.push(entry as unknown as PivotGridFieldState);
    });
    const state: PivotGridState = { fields, expanded: { row: this.expansion.stateOf('row'), column: this.expansion.stateOf('column') } };
    if (Object.keys(this.ownWidths).length) state.widths = { ...this.ownWidths };
    return state;
  }
  set state(value: PivotGridState) {
    const state = readState(value);
    if (!state) return;
    this.pending = null;
    const a = this.arranged();
    a.reset();
    this.takeState(state);
    this.arrangedAnew(false);
  }

  /**
   * The cell ranges (`cellSelection`), each from the cell where it started to its far corner, by its lines' members.
   * Assign to set them (`[]` clears them); a range a corner of which the table does not show is left out.
   */
  get cellRanges(): PivotGridCellRange[] {
    const layout = this.drawn;
    if (!layout) return [...(this.givenRanges ?? [])];
    return this.table.ranges.ends(layout).map((r) => ({ from: this.pointOf(layout, r.from.row, r.from.column), to: this.pointOf(layout, r.to.row, r.to.column) }));
  }
  set cellRanges(ranges: readonly PivotGridCellRange[]) {
    const mode = this.cellSelection;
    const list = mode === 'none' ? [] : mode === 'single' ? ranges.slice(-1) : [...ranges];
    this.takeRanges(list);
  }

  /**
   * Selects the cells from `from` to `to` (one cell without it), in place of the ranges or after them (`add`, with
   * `cellSelection: 'multiple'`). Returns whether the table shows the range.
   */
  selectCells(from: PivotGridCellPoint, to: PivotGridCellPoint = from, add = false): boolean {
    const mode = this.cellSelection;
    const layout = this.drawn;
    if (mode === 'none' || !layout) return false;
    const range = { from: this.keyOfPoint(layout, from), to: this.keyOfPoint(layout, to) };
    const ranges = this.table.ranges;
    const list = [...(add && mode === 'multiple' ? ranges.ranges : []), range];
    const changed = ranges.set(list);
    const shown = ranges.rects(layout).length === list.length;
    if (changed) {
      this.table.drawRanges();
      this.cellSelectionChangedEmitter.fire({ ranges: this.cellRanges, byUser: false });
    }
    return shown;
  }

  clearCellSelection(): void {
    this.givenRanges = null;
    if (!this.table.ranges.clear()) return;
    this.table.drawRanges();
    this.cellSelectionChangedEmitter.fire({ ranges: [], byUser: false });
  }

  /** The cells of the ranges, each once, row by row and in each row by column, as `onCellClick` gives a cell. */
  get selectedCells(): PivotGridCellContext<T>[] {
    const layout = this.drawn;
    if (!layout) return [];
    return this.table.ranges.cells(layout).map((c) => this.table.cellContext(layout.rows.at(c.row), layout.columns.at(c.column)));
  }

  /**
   * The rows a data cell sums up (its row's and column's members, the fields' filters, the source's query): as a filter,
   * and as a data source of them. Where the backend applies the filter the data source reads from it, a part at a time;
   * a field read with `value`, or a condition the backend cannot write, has the rows read and filtered here. `options`
   * are the data source's (`loadMode`, `pageSize`, `sort` …).
   */
  async drillDown(cell: Pick<PivotGridCellPoint, 'rowPath' | 'columnPath' | 'rowKind' | 'columnKind'>, options: Omit<Partial<data.DataSourceOptions<T, any>>, 'adapter' | 'filter'> = {}): Promise<PivotGridDrillDown<T>> {
    const drill = drillOf(this.model, cell.rowPath, cell.columnPath);
    const filter = data.and(...drill.parts);
    const fields = fieldTypes(this.model);
    const locale = this.locale;
    const test = (parts: data.FilterExpression[]) => data.createRowFilter<T>(data.and(...parts), { locale, fields, filterValue: (field) => drill.reads.get(field) as ((row: unknown) => unknown) | undefined });
    const source = this.dataSource;
    if (!source) {
      const rows = this.data;
      const kept = drill.memory.length ? test(drill.memory) : null;
      // A row is known by its place in `data`, so a grid can tell the rows apart without a key of their own.
      const places = new WeakMap<object, number>();
      rows.forEach((row, i) => typeof row === 'object' && row !== null && places.set(row, i));
      const adapter = new data.ArrayAdapter<T & object, unknown>({ data: () => (kept ? rows.filter(kept) : rows) as (T & object)[], key: (row) => places.get(row), fields, locale });
      return { filter, dataSource: new data.DataSource<T, any>({ ...options, adapter: adapter as unknown as data.DataAdapter<T, any>, filter }) };
    }
    const remote = drill.parts.filter((part) => source.adapter.canFilter(part));
    const here = [...drill.parts.filter((part) => !remote.includes(part)), ...drill.memory];
    if (!here.length) return { filter, dataSource: source.narrow(filter, options) };
    // What the backend cannot apply is applied to the rows it gives.
    const read = source.narrow(data.and(...remote), { loadMode: 'all' });
    try {
      await read.load();
      const rows = read.rows.filter(test(here)) as (T & object)[];
      const adapter = new data.ArrayAdapter<T & object, unknown>({ data: rows, key: source.adapter.keys.expr as data.KeyExpr<T & object> | undefined, fields, locale });
      return { filter, dataSource: new data.DataSource<T, any>({ ...options, adapter: adapter as unknown as data.DataAdapter<T, any> }) };
    } finally {
      read.dispose();
    }
  }

  /**
   * The pivot as a `Chart` draws it: a row per line of the argument axis (the rows by default), a series per line of the
   * other axis and data field, the values and texts the cells show. `data` and `series` are tracked: the chart follows
   * the pivot. Read in parts, it draws the lines in view; a `level` is read whole.
   *
   * @example
   * const chart = pivot.chartData({ argumentAxis: 'row', type: 'bar' });
   * <Chart data={chart.data} xField={chart.xField} series={chart.series} />
   */
  chartData(options: PivotGridChartOptions = {}): PivotGridChartData {
    let kept: { n: number; chart: PivotChart } | null = null;
    const chart = (): PivotChart => {
      const n = this.charted.n;
      if (kept?.n !== n) kept = { n, chart: untracked(() => this.chartOf(options)) };
      return kept.chart;
    };
    return { data: () => chart().rows, xField: 'x', series: () => chart().series };
  }

  private chartOf(o: PivotGridChartOptions): PivotChart {
    const table = this.drawn;
    const texts = this.drawnTexts;
    if (!table || !texts) return { rows: [], series: [] };
    const axis = o.argumentAxis ?? 'row';
    const other = axis === 'row' ? 'column' : 'row';
    const view = (a: 'row' | 'column') => (this.lastView ? (a === 'row' ? this.lastView.rows : this.lastView.columns) : null);
    const others = chartEntries(table, texts, other, o, view(other));
    let args: PivotChartArgument[];
    if (o.level === undefined) args = shownArguments(table, texts, axis, o, view(axis));
    else if (table instanceof PivotWholeTable) args = levelArguments(table.layout, texts, axis, o.level, o);
    else args = this.levelInParts(table as PivotWindowTable<T>, texts, axis, o.level, o, others);
    return chartOf(table, texts, args, others, o);
  }

  /** The members of a level of a pivot read in parts, read whole once and kept with the windows; none while they come. */
  private levelInParts(table: PivotWindowTable<T>, texts: PivotTexts<T>, axis: 'row' | 'column', level: number, o: PivotGridChartOptions, others: readonly { line(m: number): PivotWindowLine | undefined }[]): PivotChartArgument[] {
    const windows = this.windows;
    if (!windows) return [];
    let kept = this.levels.get(windows);
    if (!kept) this.levels.set(windows, (kept = new Map()));
    const paths = [...new Map(others.map((e) => e.line(-1) ?? e.line(0)).filter((l): l is PivotWindowLine => !!l).map((l) => [JSON.stringify(l.member.path), l.member.path])).values()];
    const key = JSON.stringify([axis, level, paths]);
    const members = kept.get(key);
    if (members === undefined) {
      kept.set(key, 'reading');
      windows.levelMembers(axis, level, paths).then(
        (read) => {
          if (this.windows !== windows || this.isDisposed) return;
          kept.set(key, read);
          this.charted.n++;
        },
        (error: unknown) => {
          kept.delete(key);
          if (this.windows === windows) this.failed(error);
        },
      );
      return [];
    }
    if (members === 'reading') return [];
    const cells = table.cells;
    const value = (path: readonly unknown[]) => (line: PivotWindowLine, m: number) => (axis === 'row' ? cells.values(path, line.member.path) : cells.values(line.member.path, path))?.[m];
    const out = members.map((member) => memberArgument(texts, axis, member, value(member.path)));
    if (o.grandTotals) out.push(memberArgument(texts, axis, { key: undefined, path: [], count: 0 }, value([])));
    return out;
  }

  /**
   * Copies as Ctrl+C does: the cells of the ranges under the names of their columns and beside those of their rows (a
   * cell outside every range left empty), otherwise the active cell's text, as tab-separated text and an HTML table.
   * Read in parts, the cells are read first, up to 100,000 of them. Resolves to the text, or `''` when nothing was copied.
   */
  async copy(): Promise<string> {
    const layout = this.drawn;
    const texts = this.drawnTexts;
    if (!layout || !texts) return '';
    const windows = this.windows;
    // Read in parts, the cells of the ranges are read first, up to a limit: past it nothing is copied, and that is told.
    if (layout.parts && windows && !this.table.ranges.empty) {
      const size = this.table.ranges.size(layout);
      if (size > COPY_LIMIT) {
        text(this.live, this.string('pivotCopyTooMany', { count: size, limit: COPY_LIMIT }));
        return '';
      }
      try {
        await windows.readRects(this.table.ranges.rects(layout));
      } catch (error) {
        this.failed(error);
        return '';
      }
      if (this.windows !== windows || this.drawn !== layout || this.isDisposed) return '';
    }
    const cells = this.table.ranges.cells(layout);
    const fields = layout.fields;
    const corner = fields.rows.map((l) => fields.title(l.field)).filter((t, i, all) => all.indexOf(t) === i).join(' › ');
    const content = cells.length ? copyCells(layout, texts, cells, (row, column) => this.table.cellText(row, column), corner) : copyText(this.table.activeText());
    if (!content || (!cells.length && !content.text)) return '';
    const e: PivotGridCopyingEventArgs = { text: content.text, html: content.html, cells: content.cells, cancel: false };
    this.copyingEmitter.fire(e);
    if (e.cancel) return '';
    writeClipboard(this, { text: e.text, html: e.html });
    text(this.live, content.cells ? this.string('pivotCopiedCells', { count: content.cells }) : this.string('pivotCopiedCell'));
    return e.text;
  }

  /**
   * Saves the pivot in a CSV file a spreadsheet opens: the rows of column headers, then a row per line of the table,
   * every open member's (read whole where the pivot is read in parts), as `exportSheet` lays them out; UTF-8 with a byte
   * order mark and the locale's separator. `onExporting` comes first. Resolves to the text, `''` when it was canceled.
   */
  async exportCsv(options: PivotGridExportOptions = {}): Promise<string> {
    const e: PivotGridExportingEventArgs = { format: 'csv', component: this, options: { ...options }, cancel: false };
    this.exportingEmitter.fire(e);
    if (e.cancel) return '';
    const o = e.options;
    const sheet = await this.runExport(o, (progress, signal) => this.sheetOf(o, progress, signal));
    const csv = pivotCsv(sheet, o, this.formatter());
    if (o.download !== false) {
      const name = (o.fileName ?? this.export?.fileName ?? (this.label || 'export')).replace(/[\\/:*?"<>|]+/g, '-');
      saveText(csv, /\.csv$/i.test(name) ? name : `${name}.csv`, 'text/csv;charset=utf-8');
    }
    this.exported('csv', sheet, csv);
    return csv;
  }

  /**
   * Exports in a format, as the export button and "Export" in the menu do: `'csv'` runs `exportCsv`; any other format
   * raises `onExporting` with that `format`, where the application writes the file (`exportPivotGrid` of the `excel`
   * entry for `'xlsx'`, of the `pdf` entry for `'pdf'`).
   */
  async exportTo(format: string, options: PivotGridExportOptions = {}): Promise<void> {
    if (format === 'csv') {
      await this.exportCsv(options);
      return;
    }
    if (!this.exportingListeners) {
      errorHandler.reportSuppressed('PivotGrid.export', new Error(`PivotGrid: nothing writes '${format}' files. Write them in onExporting (exportPivotGrid from @motifx-community/ui/excel for 'xlsx', from @motifx-community/ui/pdf for 'pdf').`));
      return;
    }
    this.exportingEmitter.fire({ format, component: this, options: { ...options }, cancel: false });
  }

  /**
   * Passes the pivot to `write`, a file writer, as a sheet of cells: the rows of column headers and the corner, then a
   * row per line of the table, every open member's. A pivot read in parts is read whole first, a run of rows at a time,
   * with progress, stopped by `signal` or the load panel's button. `onExported` follows once `write` finishes. It raises
   * no `onExporting`, because an `onExporting` handler calls it (`exportPivotGrid` does).
   */
  async exportSheet<R>(options: PivotGridSheetOptions, write: (sheet: PivotGridSheet<T>) => R | Promise<R>): Promise<R> {
    const sheet = await this.runExport(options, (progress, signal) => this.sheetOf(options, progress, signal));
    const result = await write(sheet);
    this.exported(options.format ?? 'xlsx', sheet);
    return result;
  }

  /** Stops the export the load panel shows; its promise rejects with an `AbortError`. */
  cancelExport(): void {
    this.stopPanelExport?.();
  }

  /** How wide a column is now, in pixels: as the user made it, else as its field's `width`, else the default. */
  columnWidth(column: PivotGridColumn<T>): number {
    return this.table.widthOf(this.drawnColumn(column) ?? column);
  }

  /**
   * Resizes a column as the user does, kept in the state and told by `onColumnResized` (`byUser: false`): a row field's
   * column of row headers, a data field's data columns, or a column of no field. Never narrower than
   * `columnResizing.minWidth`.
   */
  resizeColumn(column: PivotGridColumn<T>, width: number): void {
    if (Number.isFinite(width)) this.applyWidth(column, width, false);
  }

  /** Back to `fields` as given, and the members as their fields open them; with `layoutKey`, nothing is kept any more. */
  resetState(): void {
    this.pending = null;
    this.arranged().reset();
    this.fieldWidths.clear();
    for (const key of ['tree', 'titles', 'data'] as const) delete this.ownWidths[key];
    const none: PivotGridAxisState = { levels: [], members: [] };
    this.expansion.takeState('row', none);
    this.expansion.takeState('column', none);
    this.arrangedAnew(false);
    this.stateStore?.clear();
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
  get showEmptyRows(): boolean {
    return this.getProperty<boolean | undefined>('showEmptyRows') !== false;
  }
  set showEmptyRows(value: Bind<boolean>) {
    this.assignProperty('showEmptyRows', value);
  }
  get showEmptyColumns(): boolean {
    return this.getProperty<boolean | undefined>('showEmptyColumns') !== false;
  }
  set showEmptyColumns(value: Bind<boolean>) {
    this.assignProperty('showEmptyColumns', value);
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
  get export(): PivotGridExport | undefined {
    return this.getProperty<PivotGridExport | undefined>('export');
  }
  set export(value: Bind<PivotGridExport | undefined>) {
    this.assignProperty('export', value);
  }
  get wrapColumnHeaders(): boolean {
    return this.getProperty<boolean | undefined>('wrapColumnHeaders') === true;
  }
  set wrapColumnHeaders(value: Bind<boolean>) {
    this.assignProperty('wrapColumnHeaders', value);
  }
  get columnResizing(): PivotGridColumnResizing {
    return this.getProperty<PivotGridColumnResizing | undefined>('columnResizing') ?? {};
  }
  set columnResizing(value: Bind<PivotGridColumnResizing>) {
    this.assignProperty('columnResizing', value);
  }

  /** Whether the pivot is loading, drawn, failed, or has not loaded yet. */
  get status(): 'idle' | 'loading' | 'ready' | 'error' {
    return this.progress.status;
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
  /** Occurs when a data cell is double-clicked, or Enter is pressed on it: where `drillDown` reads its rows. */
  get onCellDblClick(): MotifEvent<PivotGridCellDblClickEventArgs<T>> {
    return this.cellDblClickEmitter.event;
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
  /** Occurs whenever the cell ranges change. */
  get onCellSelectionChanged(): MotifEvent<PivotGridCellSelectionChangedEventArgs> {
    return this.cellSelectionChangedEmitter.event;
  }
  /** Occurs before cells are copied (Ctrl+C, `copy()`); change `text` or `html`, or `cancel`. */
  get onCopying(): MotifEvent<PivotGridCopyingEventArgs> {
    return this.copyingEmitter.event;
  }
  /**
   * Occurs before an export starts: for CSV change its `options` or `cancel`; another format (`'xlsx'`, `'pdf'`) is
   * written here, with `exportPivotGrid` of the `excel` or `pdf` entry.
   */
  get onExporting(): MotifEvent<PivotGridExportingEventArgs> {
    // Counted: a format the pivot does not write needs someone here.
    this.exportingEvent ??= (listener, thisArgs, disposables) => {
      const sub = this.exportingEmitter.event(listener, thisArgs);
      this.exportingListeners++;
      let done = false;
      const handle: IDisposable = {
        dispose: () => {
          if (done) return;
          done = true;
          this.exportingListeners--;
          sub.dispose();
        },
      };
      if (disposables instanceof DisposableStore) disposables.add(handle);
      else disposables?.push(handle);
      return handle;
    };
    return this.exportingEvent;
  }
  /** Occurs after an export is written. */
  get onExported(): MotifEvent<PivotGridExportedEventArgs> {
    return this.exportedEmitter.event;
  }
  /** Occurs after a column was resized: by the user's drag or keys, or by `resizeColumn`. */
  get onColumnResized(): MotifEvent<PivotGridColumnResizedEventArgs<T>> {
    return this.columnResizedEmitter.event;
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
    // A width given from code shows: the one the user gave the field's columns goes.
    if ('width' in values) this.fieldWidths.delete(at);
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
    if (this.windows && this.dataSource) this.loadParts(this.dataSource, this.windows.cells);
    else if (this.loader.remote(this.dataSource)) this.load();
    else this.layOut();
    this.keepState();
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
    if (this.windows && this.dataSource) this.loadParts(this.dataSource, this.windows.cells);
    else this.layOut();
    this.keepState();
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

  /** The arrangement of the fields, taken up to the `fields` that read now; the kept state over the first fields given. */
  private arranged(): PivotArrangement<T> {
    const fields = this.fields;
    if (this.arrangement.use(fields)) {
      // Another list drops what the user changed, the widths of its fields' columns too.
      this.fieldWidths.clear();
      if (this.pending && fields.length) {
        const pending = this.pending;
        this.pending = null;
        this.takeState(pending);
      }
    }
    return this.arrangement;
  }

  /** Lays a state over the arrangement as it is and takes its members opened or closed and its columns' widths. */
  private takeState(state: PivotGridState) {
    const a = this.arrangement;
    this.fieldWidths.clear();
    for (const f of state.fields) {
      const at = a.find(f.id);
      if (at < 0) continue;
      const values: Record<string, unknown> = {};
      for (const key of STATE_KEYS) if (key in f) values[key] = f[key] ?? undefined;
      a.change(at, values as Partial<PivotGridField<T>>);
      if (typeof f.width === 'number') this.fieldWidths.set(at, f.width);
    }
    for (const key of ['tree', 'titles', 'data'] as const) {
      const width = state.widths?.[key];
      if (width === undefined) delete this.ownWidths[key];
      else this.ownWidths[key] = width;
    }
    this.expansion.takeState('row', state.expanded.row);
    this.expansion.takeState('column', state.expanded.column);
  }

  /** Takes cell ranges given from code; before the first layout they wait for it. */
  private takeRanges(list: readonly PivotGridCellRange[]) {
    const layout = this.drawn;
    if (!layout) {
      this.givenRanges = list;
      return;
    }
    this.givenRanges = null;
    if (!this.table.ranges.set(list.map((r) => ({ from: this.keyOfPoint(layout, r.from), to: this.keyOfPoint(layout, r.to) })))) return;
    this.table.drawRanges();
    this.cellSelectionChangedEmitter.fire({ ranges: this.cellRanges, byUser: false });
  }

  /** A data cell of the layout drawn, by the places of its lines, as a cell range names it. */
  private pointOf(layout: PivotTable<T>, row: number, column: number): PivotGridCellPoint {
    const r = layout.rows.at(row);
    const c = layout.columns.at(column);
    const kind = (l: PivotWindowLine) => (l.kind === 'header' || l.kind === 'loading' ? 'member' : l.kind);
    const point: PivotGridCellPoint = { rowPath: [...r.member.path], columnPath: [...c.member.path], rowKind: kind(r), columnKind: kind(c) };
    const measure = r.measure >= 0 ? r.measure : c.measure;
    if (measure >= 0) point.dataField = measure;
    return point;
  }

  /** A data cell named by its lines' members, as the keys of its lines in the layout drawn. */
  private keyOfPoint(layout: PivotTable<T>, p: PivotGridCellPoint): PivotCellKey {
    const kind = (path: readonly unknown[], given: PivotGridCellPoint['rowKind']) => (given === 'total' || given === 'grand' ? given : path.length ? 'member' : 'grand');
    const measure = (axis: 'row' | 'column') => (layout.measuresOn(axis) ? (p.dataField ?? 0) : -1);
    return { row: placeKeyOf(kind(p.rowPath, p.rowKind), p.rowPath, measure('row')), column: placeKeyOf(kind(p.columnPath, p.columnKind), p.columnPath, measure('column')) };
  }

  /** `cellSelection` changed: no ranges without it, the last one alone with `'single'`. */
  private selectionModeChanged() {
    const ranges = this.table.ranges;
    const mode = this.cellSelection;
    const changed = mode === 'none' ? ranges.clear() : mode === 'single' && ranges.ranges.length > 1 ? ranges.set(ranges.ranges.slice(-1)) : false;
    this.table.drawRanges();
    if (changed) this.cellSelectionChangedEmitter.fire({ ranges: this.cellRanges, byUser: false });
  }

  /** With `layoutKey`, the state goes into the browser's storage. */
  private keepState() {
    this.stateStore?.write(this.state);
  }

  /** How a state names the field at `at`: its `name`, `field` or `title` where that finds it, else its place. */
  private fieldId(a: PivotArrangement<T>, at: number): string | number {
    const f = this.fields[at];
    return [f?.name, f?.field, f?.title].find((id) => id !== undefined && a.find(id) === at) ?? at;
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
    } else if (layOnly && this.windows && this.dataSource) {
      // Read in parts, the order of members is the windows': they are made anew, the values read staying.
      this.model = after;
      this.loadParts(this.dataSource, this.windows.cells);
    } else this.load();
    this.keepState();
    this.fieldsChangedEmitter.fire({ fields: a.fields, byUser });
  }

  /** A state was taken or dropped: the panel and the chooser draw again, the pivot loads again and `onFieldsChanged` tells it. */
  private arrangedAnew(byUser: boolean) {
    this.panelView.draw();
    this.chooser.refresh();
    this.load();
    this.keepState();
    this.fieldsChangedEmitter.fire({ fields: this.arrangement.fields, byUser });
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
    this.progress.status = 'loading';
    this.failure = null;
    kept(this.note, false);
    put(this.viewport, 'aria-busy', 'true');
    const source = this.dataSource;
    if (source && this.readsInParts(source)) {
      this.loadParts(source, null);
      return;
    }
    this.windows?.dispose();
    this.windows = null;
    this.loader.load(this.data, source, this.model, this.expansion, this.locale).then(
      (result) => {
        if (this.isDisposed) return;
        this.loaded = result;
        this.progress.status = 'ready';
        put(this.viewport, 'aria-busy', null);
        this.layOut();
        this.contentReadyEmitter.fire({ result });
        for (const e of this.waiting.splice(0)) this.expandedEmitter.fire(e);
      },
      (error: unknown) => this.failed(error),
    );
  }

  /** Whether the pivot is read in parts: its source computes the parts of pivots, and all the fields ask for. */
  private readsInParts(source: data.DataSource<T, any>): boolean {
    const adapter = source.adapter;
    return adapter.capabilities.pivotWindow === true && adapter.computesPivot(this.model.options(true, true));
  }

  /**
   * Makes the windows of a pivot read in parts and reads where its open members stand, then draws it; the values read
   * before (`cells`) stay where the fields and the query are the same.
   */
  private loadParts(source: data.DataSource<T, any>, cells: PivotWindows<T>['cells'] | null) {
    this.windows?.dispose();
    this.loader.stop();
    this.progress.status = 'loading';
    put(this.viewport, 'aria-busy', 'true');
    const formatter = this.formatter();
    const texts = new PivotTexts(this.model, formatter, (key, values) => this.string(key, values));
    const size = this.partSize();
    const windows = new PivotWindows<T>(source, this.model, this.expansion, this.layoutOptions(), texts, formatter.collator, { rowBlock: size.rows, columnBlock: size.columns, cacheBlocks: CACHE_BLOCKS, scrollStopMs: SCROLL_STOP_MS }, cells ?? undefined);
    this.windows = windows;
    this.windowsShape = this.shapeOf();
    windows.prepare().then(
      () => {
        if (this.isDisposed || this.windows !== windows) return;
        this.loaded = null;
        this.laidOut = null;
        this.progress.status = 'ready';
        put(this.viewport, 'aria-busy', null);
        this.layOut();
        this.contentReadyEmitter.fire({ result: null });
        for (const e of this.waiting.splice(0)) this.expandedEmitter.fire(e);
      },
      (error: unknown) => {
        if (this.windows === windows) this.failed(error);
      },
    );
  }

  /** The layout windows are made for: their lines stand by it. */
  private shapeOf(): string {
    return `${JSON.stringify(this.layoutOptions())}|${this.locale}`;
  }

  /** The members a part holds on each axis, in a pivot read in parts. */
  private partSize(): { rows: number; columns: number } {
    const given = (this.props as PivotGridProps<T> | undefined)?.partSize;
    const whole = (n: unknown, d: number) => (typeof n === 'number' && Number.isInteger(n) && n > 0 ? n : d);
    return { rows: whole(given?.rows, PART_SIZE.rows), columns: whole(given?.columns, PART_SIZE.columns) };
  }

  /** A load failed: the note under the table tells it, with a way to try again. */
  private failed(error: unknown) {
    if (this.isDisposed || data.isAbortError(error)) return;
    const failure = data.DataError.from(error, 'load');
    this.failure = failure;
    this.progress.status = 'error';
    put(this.viewport, 'aria-busy', null);
    this.waiting = [];
    text(this.noteText, failure.plainMessage);
    kept(this.note, true);
    this.dataErrorEmitter.fire({ error: failure });
  }

  /** The view shows these lines of a pivot read in parts: the parts they wait for are read, and drawn once they came. */
  private viewing(rows: { first: number; end: number }, columns: { first: number; end: number }) {
    const windows = this.windows;
    if (!windows) return;
    // A chart of a pivot read in parts draws the lines in view.
    this.lastView = { rows, columns };
    this.charted.n++;
    windows.view(
      rows,
      columns,
      this.table.keys(),
      () => {
        if (this.windows !== windows || this.isDisposed) return;
        this.table.refresh();
        this.charted.n++;
      },
      (error) => {
        if (this.windows === windows) this.failed(error);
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
      showEmptyRows: this.showEmptyRows,
      showEmptyColumns: this.showEmptyColumns,
    };
  }

  private formatter(): CellFormatter {
    const locale = this.locale;
    if (this.formatterCache?.locale !== locale) this.formatterCache = new CellFormatter(locale, () => [this.string('yes'), this.string('no')]);
    return this.formatterCache;
  }

  /** Lays the last result out again with the props as they read now. */
  private layOut() {
    if (this.isDisposed) return;
    const windows = this.windows;
    if (windows) {
      // Read in parts: another layout makes the windows anew (their lines stand by it), keeping the values read.
      if (this.shapeOf() !== this.windowsShape) {
        if (this.dataSource) this.loadParts(this.dataSource, windows.cells);
        return;
      }
      if (this.progress.status !== 'ready') return;
      const texts = new PivotTexts(this.model, this.formatter(), (key, values) => this.string(key, values));
      this.drawn = windows.table();
      this.drawnTexts = texts;
      this.table.draw(this.drawn, texts);
      this.charted.n++;
      if (this.givenRanges) this.takeRanges(this.givenRanges);
      this.writeLabel();
      this.askMeasure();
      return;
    }
    const result = this.loaded;
    if (!result) return;
    const formatter = this.formatter();
    const texts = new PivotTexts(this.model, formatter, (key, values) => this.string(key, values));
    this.laidOut = new PivotLayout(result, this.model, this.expansion, this.layoutOptions(), (axis, m) => texts.member(axis, m), formatter.collator);
    this.drawnTexts = texts;
    this.drawn = new PivotWholeTable(this.laidOut);
    this.table.draw(this.drawn, texts);
    this.charted.n++;
    if (this.givenRanges) this.takeRanges(this.givenRanges);
    this.writeLabel();
    this.askMeasure();
  }

  /** The table's name, once it is a table: a name on an element with no role is no name. */
  private writeLabel() {
    put(this.viewport, 'aria-label', this.drawn && this.label ? this.label : null);
  }

  /** Whether the user opens and closes a member: its level's field allows it (`allowExpanding`). */
  private canToggle(axis: 'row' | 'column', member: data.PivotMember): boolean {
    const fields = this.drawn?.fields ?? this.model;
    const levels = axis === 'row' ? fields.rows : fields.columns;
    return levels[member.path.length - 1]?.field.allowExpanding !== false;
  }

  private toggle(axis: 'row' | 'column', member: data.PivotMember) {
    const levels = axis === 'row' ? this.model.rows : this.model.columns;
    const windows = this.windows;
    // Read in parts, a member has no children until they are read: it is open as the expansion opens it.
    const shown = (windows ? true : !!member.children) && this.expansion.isOpen(axis, member, levels);
    const e: PivotGridExpandingEventArgs = { area: axis, path: member.path, expanded: !shown, cancel: false };
    this.expandingEmitter.fire(e);
    if (e.cancel) return;
    this.expansion.set(axis, member.path, !shown);
    this.keepState();
    const told = { area: axis, path: member.path, expanded: !shown };
    if (windows) {
      windows.setOpen(axis, member.path, !shown).then(
        () => {
          if (this.windows !== windows || this.isDisposed) return;
          this.layOut();
          this.expandedEmitter.fire(told);
        },
        (error: unknown) => {
          if (this.windows === windows) this.failed(error);
        },
      );
      return;
    }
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
    const layout = this.drawn;
    // A member not read yet has no menu: what it would act on is not known.
    if (!place || !layout || ((place.area === 'row' || place.area === 'column') && place.header.kind === 'loading')) {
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
  private menuTarget(place: PivotMenuPlace<T>, layout: PivotTable<T>): Omit<PivotGridContextMenuPreparingEventArgs<T>, 'items' | 'cancel'> {
    const fields = layout.fields;
    if (place.area === 'data') return { area: 'data', cell: place.cell };
    if (place.area === 'corner') return { area: 'corner', field: fields.rows[place.level]?.field };
    const cell = place.header;
    const levels = place.area === 'row' ? fields.rows : fields.columns;
    return {
      area: place.area,
      kind: cell.kind === 'measure' ? 'dataField' : cell.kind === 'loading' ? 'member' : cell.kind,
      path: cell.member.path,
      field: cell.kind === 'measure' ? fields.data[cell.measure] : levels[cell.member.path.length - 1]?.field,
    };
  }

  /** The menu's own items: the member opened or closed, its whole level, the other axis sorted by it, its field hidden, the field chooser, the exports. */
  private menuItems(place: PivotMenuPlace<T>, layout: PivotTable<T>): MenuItem[] {
    const fields = layout.fields;
    const groups: MenuItem[][] = [];
    if (place.area === 'row' || place.area === 'column') {
      const axis = place.area;
      const cell = place.header;
      const levels = axis === 'row' ? fields.rows : fields.columns;
      const level = cell.member.path.length - 1;
      const open: MenuItem[] = [];
      // A field that allows no opening has none of these items.
      const opens = cell.kind !== 'measure' && levels[level]?.field.allowExpanding !== false;
      if (cell.open !== null && opens) open.push({ text: this.string(cell.open ? 'pivotCollapse' : 'pivotExpand'), click: () => this.toggle(axis, cell.member) });
      if (opens && level >= 0 && level < levels.length - 1) open.push(...this.levelItems(axis, level));
      groups.push(open, this.sortItems(axis, cell, fields), this.hideItems(cell.kind === 'measure' ? fields.data[cell.measure] : levels[level]?.field, fields));
    } else if (place.area === 'corner' && place.level >= 0) {
      const levels = fields.rows;
      groups.push(place.level < levels.length - 1 && levels[place.level].field.allowExpanding !== false ? this.levelItems('row', place.level) : [], this.hideItems(levels[place.level]?.field, fields));
    }
    // The column under the place resized with the arrow keys.
    const column = this.table.columnOfPlace(place);
    if (column && this.canResize(column)) groups.push([{ text: this.string('pivotResizeColumn'), click: () => this.startAdjust(column) }]);
    if (this.fieldChooser.enabled !== false) groups.push([{ text: this.string('pivotFieldChooser'), click: () => this.openFieldChooser() }]);
    // The exports: one by itself, several under "Export".
    const exports = this.exportCommands();
    if (exports.length === 1) groups.push([{ text: exports[0].text, click: () => exports[0].run() }]);
    else if (exports.length > 1) groups.push([{ text: this.string('pivotExport'), items: exports.map((e) => ({ text: e.text, click: () => e.run() })) }]);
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
  private sortItems(axis: 'row' | 'column', cell: PivotWindowHeader, fields: PivotFields<T>): MenuItem[] {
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

  /** How the user resizes columns: `columnResizing` with its defaults. */
  private resizing(): { enabled: boolean; minWidth: number; step: number; fineStep: number } {
    const given = this.columnResizing;
    const positive = (n: unknown, d: number) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : d);
    return { enabled: given.enabled !== false, minWidth: positive(given.minWidth, RESIZING.minWidth), step: positive(given.step, RESIZING.step), fineStep: positive(given.fineStep, RESIZING.fineStep) };
  }

  /** Whether the user may resize a column: resizing is on, and its field allows it. */
  private canResize(column: PivotGridColumn<T>): boolean {
    const field = 'field' in column ? column.field : undefined;
    return this.resizing().enabled && field?.allowResizing !== false;
  }

  /** A field's place in `fields`, from whichever list holds it: the drawn layout's, the arrangement's or `fields`. */
  private placeOf(field: PivotGridField<T>): number {
    for (const list of [this.drawn?.fields.fields, this.model.fields, this.arranged().fields, this.fields]) {
      const at = list ? list.indexOf(field) : -1;
      if (at >= 0) return at;
    }
    return -1;
  }

  /** The same column with the drawn layout's field, as the view knows it; `null` for a field not in `fields`. */
  private drawnColumn(column: PivotGridColumn<T>): PivotGridColumn<T> | null {
    if (!('field' in column) || !column.field) return column;
    const at = this.placeOf(column.field);
    if (at < 0) return null;
    const field = this.drawn?.fields.fields[at] ?? this.arranged().fields[at];
    return column.area === 'row' ? { area: 'row', field } : { area: 'data', field };
  }

  /** The width the user gave a column: a field's by its place in `fields`, the others' by their kind. */
  private userWidth(column: PivotGridColumn<T>): number | undefined {
    if ('field' in column && column.field) return this.fieldWidths.get(this.placeOf(column.field));
    return this.ownWidths[column.area === 'tree' ? 'tree' : column.area === 'titles' ? 'titles' : 'data'];
  }

  /** Keeps a column's width as the user's, draws it and tells it. */
  private applyWidth(column: PivotGridColumn<T>, width: number, byUser: boolean) {
    const shown = this.drawnColumn(column);
    if (!shown) return;
    const px = Math.max(this.resizing().minWidth, Math.round(width));
    if ('field' in shown && shown.field) this.fieldWidths.set(this.placeOf(shown.field), px);
    else this.ownWidths[shown.area === 'tree' ? 'tree' : shown.area === 'titles' ? 'titles' : 'data'] = px;
    this.table.widen(shown, px);
    this.keepState();
    this.columnResizedEmitter.fire({ column: shown, width: px, byUser });
  }

  /** "Width" in a header's menu: the arrow keys resize its column until Enter, Tab or the focus leaving keeps it, or Escape takes it back. */
  private startAdjust(column: PivotGridColumn<T>) {
    this.endAdjust(true);
    const width = this.table.widthOf(column);
    this.adjusting = { column, original: width, width };
    text(this.live, this.string('pivotResizingHint', { title: this.columnTitle(column) }));
  }

  /** A key while a column is resized with the keys; whether it was its. */
  private adjustKey(e: KeyboardEvent): boolean {
    const a = this.adjusting!;
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.altKey && !e.ctrlKey && !e.metaKey) {
      const r = this.resizing();
      const grow = (e.key === 'ArrowRight') !== isRtl(this);
      a.width = Math.max(r.minWidth, a.width + (grow ? 1 : -1) * (e.shiftKey ? r.fineStep : r.step));
      this.table.widen(a.column, a.width);
      text(this.live, this.string('pivotWidthIs', { title: this.columnTitle(a.column), width: a.width }));
      return true;
    }
    if (e.key === 'Enter' || e.key === 'Escape') {
      this.endAdjust(e.key === 'Enter');
      return true;
    }
    if (e.key === 'Tab') this.endAdjust(true);
    return false;
  }

  /** Ends a resize with the keys: its width kept, or the one before it drawn again. */
  private endAdjust(keep: boolean) {
    const a = this.adjusting;
    if (!a) return;
    this.adjusting = null;
    if (!keep) this.table.widen(a.column, a.original);
    else if (a.width !== a.original) this.applyWidth(a.column, a.width, true);
  }

  /** What a column is called as its width is read out: its field's title, the row fields' titles, or the data fields'. */
  private columnTitle(column: PivotGridColumn<T>): string {
    const fields = this.model;
    if ('field' in column && column.field) return fields.title(column.field);
    if (column.area === 'tree') return fields.rows.map((l) => fields.title(l.field)).filter((t, i, all) => all.indexOf(t) === i).join(' · ') || this.string('pivotRowFields');
    return this.string('pivotDataFields');
  }

  /** The exports the pivot offers, one per format of `export`, as its button and its menu run them. */
  private exportCommands(): { text: string; run: () => void }[] {
    const given = this.export;
    if (!given || given.enabled === false) return [];
    return (given.formats ?? ['csv']).map((format) => ({
      text: this.string('pivotExportTo', { format: this.formatName(format) }),
      run: () =>
        void this.exportTo(format).catch((error: unknown) => {
          // Stopped is no failure; the live region says how it ended either way.
          if (!data.isAbortError(error)) errorHandler.report(error instanceof Error ? error : new Error(String(error)));
        }),
    }));
  }

  private formatName(format: string): string {
    if (format === 'xlsx') return this.string('gridFormatXlsx');
    if (format === 'csv') return this.string('gridFormatCsv');
    if (format === 'pdf') return this.string('gridFormatPdf');
    return format.toUpperCase();
  }

  /** What the load panel says while an export runs: its text, and the rows read of all. */
  private exportMessage(): string {
    const e = this.exporting;
    const own = e.text || this.string('pivotExporting');
    return e.progress && e.total > 0 ? `${own} ${this.string('pivotExportProgress', { loaded: e.loaded, total: e.total })}` : own;
  }

  /**
   * Collects an export: after a load under way, with the load panel over the table (the rows read of all, a button that
   * stops it) where it is enabled; the live region says how it ended.
   */
  private async runExport<R>(options: PivotGridSheetOptions, collect: (progress: (loaded: number, total: number) => void, signal: AbortSignal) => Promise<R>): Promise<R> {
    const controller = new AbortController();
    const stop = () => controller.abort();
    const given = options.signal;
    given?.addEventListener('abort', stop, { once: true });
    if (given?.aborted) stop();
    this.exportRuns.add(controller);
    const panel = typeof options.loadPanel === 'object' ? options.loadPanel : { enabled: options.loadPanel !== false };
    // One export at a time shows in the panel.
    const shows = panel.enabled !== false && !this.stopPanelExport;
    if (shows) {
      Object.assign(this.exporting, { shown: true, text: panel.text ?? '', progress: panel.showProgress !== false, cancel: panel.cancelButton !== false, loaded: 0, total: 0 });
      this.stopPanelExport = stop;
    }
    text(this.live, this.string('pivotExporting'));
    try {
      await this.whenLoaded(controller.signal);
      controller.signal.throwIfAborted();
      if (this.progress.status === 'error' && this.failure) throw this.failure;
      const result = await collect((loaded, total) => {
        if (shows) {
          this.exporting.loaded = loaded;
          this.exporting.total = total;
        }
        options.onProgress?.(loaded, total);
      }, controller.signal);
      controller.signal.throwIfAborted();
      return result;
    } catch (error) {
      const aborted = controller.signal.aborted || data.isAbortError(error);
      if (!this.isDisposed) text(this.live, this.string(aborted ? 'pivotExportCanceled' : 'pivotExportFailed'));
      // Stopped: the abort's reason, whatever the read failed with.
      throw controller.signal.aborted ? controller.signal.reason : error;
    } finally {
      given?.removeEventListener('abort', stop);
      this.exportRuns.delete(controller);
      if (shows && this.stopPanelExport === stop) {
        this.stopPanelExport = null;
        this.exporting.shown = false;
      }
    }
  }

  /** Resolves once a load asked for or under way has ended, or at `signal`: an export writes what it loaded. */
  private whenLoaded(signal: AbortSignal): Promise<void> {
    if (this.progress.status !== 'loading' && !this.loadAsked) return Promise.resolve();
    return new Promise((resolve) => {
      const done = () => {
        ready.dispose();
        failed.dispose();
        signal.removeEventListener('abort', done);
        resolve();
      };
      const ready = this.contentReadyEmitter.event(done);
      const failed = this.dataErrorEmitter.event(done);
      signal.addEventListener('abort', done, { once: true });
    });
  }

  /** The pivot as a sheet of cells: a pivot read in parts is read whole first, a run of rows at a time. */
  private async sheetOf(options: PivotGridSheetOptions, progress: (loaded: number, total: number) => void, signal: AbortSignal): Promise<PivotGridSheet<T>> {
    const table = this.drawn;
    const texts = this.drawnTexts;
    const rtl = isRtl(this);
    if (!table || !texts) return { columns: [], rows: [], headerRows: 0, headerColumns: 0, merges: [], groupLevels: 0, locale: this.locale, rtl, rowHeaderLayout: this.rowHeaderLayout };
    const widths = this.table.widths();
    const builder = new PivotSheetBuilder(table, texts, { headers: options.headers !== false, headerWidths: widths.header, dataWidth: widths.data, locale: this.locale, rtl });
    const windows = this.windows;
    if (table.parts && windows) {
      await windows.readAll((first, end) => builder.add(first, end), () => builder.writeHead(), progress, signal, EXPORT_RUN_CELLS);
    } else {
      builder.writeHead();
      builder.add(0, table.rows.length);
      progress(table.rows.length, table.rows.length);
    }
    return builder.sheet();
  }

  /** An export written: the live region says so, and `onExported` tells it. */
  private exported(format: string, sheet: PivotGridSheet<T>, csv?: string) {
    const rows = sheet.rows.length - sheet.headerRows;
    if (!this.isDisposed) text(this.live, this.string('pivotExported', { count: rows }));
    this.exportedEmitter.fire(csv === undefined ? { format, rows } : { format, rows, text: csv });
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

