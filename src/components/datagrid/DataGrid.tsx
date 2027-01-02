import { Component, Emitter, motifFragment, reactive, read, safeCall, untracked, type Bind, type ComponentBase, type Event as MotifEvent, type IBaseProp, errorHandler } from '@motifx/core';
import { loose, part, textPart } from '../../core/draw-parts';
import { css, kept, mark, put, text } from '../../core/part-writes';
import { scrollContain } from '../../core/scroll-contain';
import { onDocument } from '../../core/window-events';
import { isRescuingFocus } from '../../core/focus-guard';
import { data } from '@motifx-community/data';
import { Control } from '../../core/control';
import { follow } from '../../core/follow';
import { uiLocale } from '../../core/ui-locale';
import type { UiStrings } from '../../core/ui-strings';
import { onReState } from '../../core/on-re-state';
import { focusFirstIn, focusGoesInto, focusIsElsewhere, focusOn, focusPast, focusStopIn, holdsFocus, isFocused, releaseFocus, windowHasFocus } from '../../core/focus';
import { writeClipboard } from '../../core/clipboard';
import { boxOf, isRendered, isRtl, measure, measureNow, onLayout, rectOf, reveal, scrollOf, styleOf, textWidths, type Point } from '../../core/measure';
import { checkMark, dismissMark, pencilMark, trashMark, undoMark } from '../../core/glyphs';
import { fillTemplate } from '../../core/fill-template';
import { nextId } from '../../core/next-id';
import type { MenuItem } from '../../parts/menu/menu-item';
import { Button } from '../button/Button';
import { confirm } from '../form/confirm';
import { MxForm } from '../form/MxForm';
import { DropDown } from '../dropdown/DropDown';
import { ProgressBar } from '../progress/ProgressBar';
import { Spinner } from '../progress/Spinner';
import { TextBox } from '../textbox/TextBox';
import { Toolbar } from '../toolbar/Toolbar';
import type { ColumnFeatures } from './column-features';
import type { ColumnOptionName } from './column-option-name';
import type { GridCellClickEventArgs } from './grid-cell-click-event-args';
import type { GridColumn } from './grid-column';
import type { GridCellPreparedEventArgs } from './grid-cell-prepared-event-args';
import type { GridContentReadyEventArgs } from './grid-content-ready-event-args';
import type { GridContextMenuPreparingEventArgs } from './grid-context-menu-preparing-event-args';
import type { GridCopyingEventArgs } from './grid-copying-event-args';
import type { GridDataErrorEventArgs } from './grid-data-error-event-args';
import type { GridCellTogglingEventArgs } from './grid-cell-toggling-event-args';
import type { GridCellToggledEventArgs } from './grid-cell-toggled-event-args';
import type { GridEditCanceledEventArgs } from './grid-edit-canceled-event-args';
import type { GridEditCancelingEventArgs } from './grid-edit-canceling-event-args';
import type { GridEditingCell } from './grid-editing-cell';
import type { GridEditingStartEventArgs } from './grid-editing-start-event-args';
import type { GridExportedEventArgs } from './grid-exported-event-args';
import type { GridExportingEventArgs } from './grid-exporting-event-args';
import type { GridFilterChangedEventArgs } from './grid-filter-changed-event-args';
import type { GridFilterChangingEventArgs } from './grid-filter-changing-event-args';
import type { GridFocusedCellChangedEventArgs } from './grid-focused-cell-changed-event-args';
import type { GridFocusedCellChangingEventArgs } from './grid-focused-cell-changing-event-args';
import type { GridFocusedRowChangedEventArgs } from './grid-focused-row-changed-event-args';
import type { GridFocusedRowChangingEventArgs } from './grid-focused-row-changing-event-args';
import type { GridInitNewRowEventArgs } from './grid-init-new-row-event-args';
import type { GridKeyHandlingEventArgs } from './grid-key-handling-event-args';
import type { GridLayoutChangingEventArgs } from './grid-layout-changing-event-args';
import type { GridOptionChangedEventArgs } from './grid-option-changed-event-args';
import type { GridMoreRowsLoadedEventArgs } from './grid-more-rows-loaded-event-args';
import type { GridMoreRowsLoadingEventArgs } from './grid-more-rows-loading-event-args';
import type { GridPageChangedEventArgs } from './grid-page-changed-event-args';
import type { GridPageChangingEventArgs } from './grid-page-changing-event-args';
import type { GridPageSizeChangedEventArgs } from './grid-page-size-changed-event-args';
import type { GridPageSizeChangingEventArgs } from './grid-page-size-changing-event-args';
import type { GridPastingEventArgs } from './grid-pasting-event-args';
import type { GridRowClickEventArgs } from './grid-row-click-event-args';
import type { GridRowInsertedEventArgs } from './grid-row-inserted-event-args';
import type { GridRowInsertingEventArgs } from './grid-row-inserting-event-args';
import type { GridRowPreparedEventArgs } from './grid-row-prepared-event-args';
import type { GridRowRemovedEventArgs } from './grid-row-removed-event-args';
import type { GridRowRemovingEventArgs } from './grid-row-removing-event-args';
import type { GridRowType } from './grid-row-type';
import type { GridRowUpdatedEventArgs } from './grid-row-updated-event-args';
import type { GridRowUpdatingEventArgs } from './grid-row-updating-event-args';
import type { GridSavedEventArgs } from './grid-saved-event-args';
import type { GridSavingEventArgs } from './grid-saving-event-args';
import type { GridSearchTextChangingEventArgs } from './grid-search-text-changing-event-args';
import type { GridSelectionChangingEventArgs } from './grid-selection-changing-event-args';
import type { GridSortChangedEventArgs } from './grid-sort-changed-event-args';
import type { GridSortChangingEventArgs } from './grid-sort-changing-event-args';
import type { GridSummary } from './grid-summary';
import type { GridSummaryChangedEventArgs } from './grid-summary-changed-event-args';
import type { GridStateValue } from './grid-state-value';
import type { GridToolbarPreparingEventArgs } from './grid-toolbar-preparing-event-args';
import type { GridVisibleRow } from './grid-visible-row';
import type { DataGridProps } from './data-grid-props';
import type { GridActionRanEventArgs } from './grid-action-ran-event-args';
import type { GridActionRun } from './grid-action-run';
import type { GridActionRunningEventArgs } from './grid-action-running-event-args';
import type { GridBarAction } from './grid-bar-action';
import type { GridBuiltInActions } from './grid-built-in-actions';
import type { GridChanges } from './grid-changes';
import type { GridEditForm } from './grid-edit-form';
import type { GridEditPopup } from './grid-edit-popup';
import type { GridMasterDetail } from './grid-master-detail';
import type { GridAdaptiveDetail } from './grid-adaptive-detail';
import type { GridAdaptiveDetailRowPreparingEventArgs } from './grid-adaptive-detail-row-preparing-event-args';
import type { GridAdaptiveRowExpandedEventArgs } from './grid-adaptive-row-expanded-event-args';
import type { GridAdaptiveRowExpandingEventArgs } from './grid-adaptive-row-expanding-event-args';
import type { GridColumnItem } from './grid-column-item';
import type { DetailRow } from './view/DetailRow';
import { AdaptiveForm } from './view/AdaptiveForm';
import { BandRows } from './view/BandRows';
import type { GridEditorPreparedEventArgs } from './grid-editor-prepared-event-args';
import type { GridEditorPreparingEventArgs } from './grid-editor-preparing-event-args';
import type { GridRowValidatingEventArgs } from './grid-row-validating-event-args';
import type { GridExportOptions } from './grid-export-options';
import type { GridExportSettings } from './grid-export-settings';
import type { GridLoadPanel } from './grid-load-panel';
import type { GridSheet } from './grid-sheet';
import type { GridSheetOptions } from './grid-sheet-options';
import type { GridFilters } from './grid-filters';
import type { GridGroupDroppingEventArgs } from './grid-group-dropping-event-args';
import type { GridGroupingChangedEventArgs } from './grid-grouping-changed-event-args';
import type { GridGroupingChangingEventArgs } from './grid-grouping-changing-event-args';
import type { GridDensity } from './grid-density';
import type { GridLayout } from './grid-layout';
import type { GridRowExpandedEventArgs } from './grid-row-expanded-event-args';
import type { GridRowExpandingEventArgs } from './grid-row-expanding-event-args';
import type { GridSearchTextChangedEventArgs } from './grid-search-text-changed-event-args';
import type { GridSelection } from './grid-selection';
import type { GridSelectionChangedEventArgs } from './grid-selection-changed-event-args';
import type { GridSettings } from './grid-settings';
import type { GridToolbar as GridToolbarOptions } from './grid-toolbar';
import type { ActionEntry } from './model/action-entry';
import type { ActionTarget } from './model/action-target';
import { ActionRunner } from './model/ActionRunner';
import type { ClipboardContent } from './model/clipboard-content';
import type { ExportTable } from './model/export-table';
import { ACTIONS_FIELD, ADAPTIVE_FIELD, EXPAND_FIELD, SELECT_FIELD, STATUS_FIELD } from './model/ColumnModel';
import { RowDrag } from './view/RowDrag';
import { TreeMoves } from './model/TreeMoves';
import { DragSelect } from './view/DragSelect';
import { MouseScroll } from './view/MouseScroll';
import type { GridRowDragging } from './grid-row-dragging';
import type { GridCellPoint } from './grid-cell-point';
import type { GridCellRange } from './grid-cell-range';
import type { GridCellSelectionChangedEventArgs } from './grid-cell-selection-changed-event-args';
import type { GridCellSelectionChangingEventArgs } from './grid-cell-selection-changing-event-args';
import type { GridCellSummary } from './grid-cell-summary';
import type { GridCellValue } from './grid-cell-value';
import type { GridCellExtendKeys } from './grid-cell-extend-keys';
import type { GridRowExtendKeys } from './grid-row-extend-keys';
import type { PasteResult } from './model/paste-result';
import { readDelimited } from './model/delimited-text';
import { isChord } from '../../core/keyboard';
import { GridClipboard } from './model/GridClipboard';
import { GridExport } from './model/GridExport';
import { FILTER_ROW, GridModel, HEADER_ROW } from './model/GridModel';
import type { GroupNode } from './model/group-node';
import type { GridTreeSetup } from './model/grid-tree-setup';
import type { TreeNode } from './model/tree-node';
import { LiveOptions } from './model/LiveOptions';
import { Switches } from './model/Switches';
import { ActionWidths } from './view/ActionWidths';
import { BarButtons } from './view/BarButtons';
import type { ResolvedAction } from './view/resolved-action';
import { CellEditor } from './view/CellEditor';
import { CellTip, tipOfPart } from './view/CellTip';
import type { CellTipTarget } from './view/cell-tip-target';
import type { ColumnFit } from './view/column-fit';
import { ColumnMenu } from './view/ColumnMenu';
import { ColumnStyles } from './view/ColumnStyles';
import type { FilterCell } from './view/FilterCell';
import { FilterRow } from './view/FilterRow';
import { GridBody } from './view/GridBody';
import { GridToolbar } from './view/GridToolbar';
import { DragGhost } from '../../parts/drag/DragGhost';
import { EditForm } from './view/EditForm';
import type { FormValues } from './view/form-values';
import type { PopupValues } from './view/popup-values';
import { GroupPanel } from './view/GroupPanel';
import { GridPager } from './view/GridPager';
import type { GridRow } from './view/GridRow';
import type { GroupFooterRow } from './view/GroupFooterRow';
import { HeaderFilter } from '../../parts/table/HeaderFilter';
import type { FilterBuilder } from '../filterbuilder/FilterBuilder';
import { FilterBuilderWindow } from './view/FilterBuilderWindow';
import { FilterPanel } from './view/FilterPanel';
import { builderFields } from './model/builder-fields';
import { filterText } from '../filterbuilder/filter-text';
import type { GridFilterBuilderClosedEventArgs } from './grid-filter-builder-closed-event-args';
import type { GridFilterBuilderClosingEventArgs } from './grid-filter-builder-closing-event-args';
import type { GridFilterBuilderOpenedEventArgs } from './grid-filter-builder-opened-event-args';
import type { GridFilterBuilderOpeningEventArgs } from './grid-filter-builder-opening-event-args';
import type { GridFilterBuilderOptions } from './grid-filter-builder-options';
import type { GridFilterBuilderPopup } from './grid-filter-builder-popup';
import { HeaderRow } from './view/HeaderRow';
import type { HeaderHost } from './view/header-host';
import type { ExportCommand } from './view/export-command';
import type { ExportValues } from './view/export-values';
import type { ToolbarValues } from './view/toolbar-values';
import { MenuPopup } from './view/MenuPopup';
import { TotalRow } from './view/TotalRow';
import { OPERATOR_TEXTS } from './view/operator-texts';
import { COLUMN_FEATURES } from './model/column-feature-names';
import { givenList } from '../../core/given-field';
import { readField } from './model/read-field';
import { onLanguage } from '../../core/on-language';

/** How a move ends: on the target cell, optionally with its editor open. */
interface GoToCellOptions {
  /** Open the editor; a string is the character typed to start editing. */
  edit?: boolean | string;
  /** Scroll the target into view (default). */
  reveal?: boolean;
}

const hasKeys = (o: object) => Object.keys(o).length > 0;

/** How long the second click of a double click may take (ms). */
const DOUBLE_CLICK = 500;

/** Keys that move the active cell; with Shift they extend the cell range. */
/** The fields of a column that change how it shows, besides its feature switches; followed when given as functions. */
const COLUMN_LOOK = ['title', 'hidingPriority', 'wrap', 'resizeMode', 'columnRenderingMode', 'headerFilterInterval', 'autoExpandGroup', 'groupExpandMode', 'editOnKeyPress', 'startEditAction'] as const;

/** The grid's own parts around the rows, kept to draw them again (see `drawShell`). */
interface Shell {
  vp: Component<HTMLDivElement>;
  foot: Component<HTMLDivElement>;
  overlay: Component<HTMLDivElement>;
  loading: Component<HTMLDivElement>;
  empty: Component<HTMLDivElement>;
  failed: Component<HTMLDivElement>;
  spinner: Spinner;
  emptyText: Component<HTMLSpanElement>;
  clear: Button;
  failedText: Component<HTMLSpanElement>;
  retry: Button;
  more: Component<HTMLDivElement>;
  moreSpinner: Spinner;
  moreFailed: Component<HTMLSpanElement>;
  moreRetry: Button;
  exporting: Component<HTMLDivElement>;
  progress: ProgressBar;
  cancel: Button;
  bar: Component<HTMLDivElement>;
  count: Component<HTMLSpanElement>;
  selected: Component<HTMLSpanElement>;
  cells: Component<HTMLSpanElement>;
  someFailed: Component<HTMLSpanElement>;
  someFailedText: ComponentBase;
  someRetry: Button;
  errors: Component<HTMLSpanElement>;
  errorsText: ComponentBase;
  nextError: Button;
  live: Component<HTMLDivElement>;
  error: Component<HTMLDivElement>;
}

/** The notices of the sets of options the grid follows (see `followGiven`). */
const GIVEN_NOTICES: ReadonlySet<string> = new Set(['settings', 'columns', 'rowDrag', 'details', 'adaptive', 'toolbar', 'form', 'popup', 'filterBuilderPopup', 'export']);

const MOVE_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown']);

/** Column options that are the grid's state, not fields of the column's definition. */
const COLUMN_STATE = new Set<string>(['width', 'visible', 'hidden', 'flex', 'sticky', 'visibleIndex', 'sortOrder', 'sortIndex', 'groupIndex', 'filterValues', 'filterType']);
/** Fields of a definition the values entered are checked by. */
const COLUMN_CHECKS = new Set<string>(['required', 'validate', 'validationRules']);
/** Fields of a definition the rows are read, sorted, filtered or grouped by. */
const COLUMN_DATA = new Set<string>(['type', 'value', 'compare', 'sortField', 'textFrom', 'lookup', 'calculateGroupValue', 'groupCompare']);

/**
 * A data grid that displays in-memory rows or rows from the data layer (any adapter), as one virtual
 * list or in pages. Columns can be sorted, resized, moved, hidden and pinned. Cells are edited in place
 * with the kit's editors, rows are added (Tab on the last cell of a new row opens the next one) and
 * deleted, and changes are saved through a `ChangeTracker` row by row (waiting or in the background) or
 * all together. Rows have their own action buttons (those that do not fit go into a "more" menu) and
 * can be selected one at a time, several at once or all together, including data that has not loaded.
 * Rows are filtered from a filter row, from value lists in the headers and from a search box that
 * covers every column at once and highlights the matches. Rows can be grouped, with summaries in the
 * group rows and footers, and totals in a row below the rows. A toolbar above the rows holds the
 * grid's commands and custom ones. The grid is a single tab stop navigated with the arrow keys. Every
 * feature can be disabled for the whole grid (`settings`) or per column, including at runtime.
 *
 * @example
 * <DataGrid rows={() => this.orders} rowKey="id" columns={columns} settings={{ editable: true }} />
 *
 * const grid = new DataGrid<Order>({ dataSource: orders, columns, saveMode: 'background', settings: { editable: true, addRows: true } });
 * this.panel.controls.add(grid);
 * grid.addRow();
 */
export class DataGrid<T = any> extends Control<HTMLDivElement, DataGridProps<T>> {
  private readonly model: GridModel<T>;
  private readonly header: HeaderRow<T>;
  /** The rows of band headers above the header. */
  private readonly bands: BandRows<T>;
  private readonly filterRow: FilterRow<T>;
  private readonly body: GridBody<T>;
  /** Rows dragged to another place, or to another grid (`rowDragging`), and moved with the keys. */
  private readonly rowDrag: RowDrag<T>;
  /** A tree whose data takes moves: dragged rows, the keys that move a row, `moveTreeRow`. */
  private readonly treeMoves: TreeMoves<T> | null;
  /** Rows and cell ranges selected by dragging over them. */
  private readonly dragSelect: DragSelect<T>;
  private readonly mouseScroll: MouseScroll<T>;
  /** The active cell when the last press in the rows came, before it moved there: a Shift+click range starts from it. */
  private pressFrom: { row: number; field: string } | null = null;
  /** A row drag selection: the selection before it (Escape puts it back), and whether its rows are selected or removed. */
  private rowDragBefore: ReturnType<GridModel<T>['selection']['save']> | null = null;
  private rowDragOn = true;
  /** The selected cells' summary, and what it was calculated for. */
  private cellSummaryCache: { key: string; value: { summary: GridCellSummary; column: string | null } } | null = null;
  private readonly totalRow: TotalRow<T>;
  private readonly pager: GridPager<T>;
  private readonly menu: ColumnMenu<T>;
  private readonly headerFilter: HeaderFilter;
  private readonly moreMenu: MenuPopup;
  private readonly conditionMenu: MenuPopup;
  private readonly widths: ActionWidths;
  private readonly builtIns: GridBuiltInActions<T>;
  private readonly toolbarSwitches: Switches<ToolbarValues>;
  private readonly topBar: GridToolbar<T>;
  private readonly groupPanel: GroupPanel<T>;
  private readonly styles: ColumnStyles<T>;
  private readonly tip: CellTip;
  private readonly clipboard: GridClipboard<T>;
  private readonly exporter: GridExport<T>;
  /** Exports running, stopped when the grid goes away. */
  private readonly exports = new Set<AbortController>();
  private readonly exportSwitches: Switches<ExportValues>;
  /** The panel over the rows while an export with `loadPanel` runs, or an action works on several rows. */
  /** Stops following the options given as functions (see `followGiven`). */
  private stopGiven: (() => void) | null = null;
  /** The panel of a long export or action: plain, drawn again (`drawShell`) where it changes. */
  private readonly exportPanel = { shown: false, kind: 'export' as 'export' | 'action', text: '', progress: true, cancel: true, loaded: 0, total: 0 };
  private stopPanelExport: (() => void) | null = null;
  private readonly runner: ActionRunner<T>;
  /** The actions of the target rows in the bottom bar, on a kit toolbar of their own. */
  private readonly bottomBar: Toolbar;
  private readonly bottomActions: BarButtons<T>;
  /** "Export selected rows" was chosen for a format the app writes: its next `exportSheet()` takes the selection. */
  private selectedNext = false;
  private readonly gridId = nextId('data-grid');
  /** The box the rows scroll in, with the head and the totals in it. */
  private viewportPart: Component<HTMLDivElement> | null = null;
  /** The head: the header row, the filter row and the band rows are its children. */
  private headPart: ComponentBase | null = null;
  private footPart: ComponentBase | null = null;
  /** A hidden row whose height is the rows' height. */
  private probePart: ComponentBase | null = null;
  private measurePart: ComponentBase | null = null;
  /** How far the rows are scrolled sideways (from the inline start), as last measured: virtual columns are found from it. */
  private columnsStart = 0;
  /** How far the rows are scrolled sideways, as their last scroll event told. */
  private scrolledStart = 0;
  /**
   * The sizes the size observers told last, after the browser laid them out: the viewport's inner box and its whole
   * height, the head, the totals and a row. `null` until the viewport was told once.
   */
  private seen: { width: number; height: number; outer: number; head: number; foot: number; row: number } | null = null;
  /** Columns waiting to be fitted to their content, each with whether it goes alone (see `fitColumns`). */
  private fitting: { fields: Map<string, boolean>; all: boolean; told: boolean } | null = null;
  /** Which button of the active actions cell has focus. */
  private actionIndex = 0;
  /** The part that is the grid's Tab stop now (see `syncTabStop`). */
  private tabbable: ComponentBase | null = null;
  private editor: CellEditor<T> | null = null;
  /** The row and field the open editor belongs to, and the drawn row and cell it was put in. */
  private editTarget: { rowId: string; row: T; field: string; view: GridRow<T>; cell: ComponentBase } | null = null;
  /** Id of the active row (follows a new row when rows above it come or go). */
  private activeRowId: string | undefined;
  /** A row the user left with messages (focus went elsewhere); adding a row goes back to it first. */
  private pendingInvalid: string | null = null;
  /** The answer of a save came once focus had gone elsewhere: what follows moves the active cell, not focus, and opens no editor. */
  private answeredLate = false;
  /** Stops following a `searchText` function. */
  private stopSearchBinding: (() => void) | null = null;
  /** The rows have been laid out once, and show. */
  private laidOut = false;
  /** What waits for that (`onceLaidOut`). */
  private waitingForLayout: (() => void) | null = null;
  /** A key `onKeyHandling` canceled: the grid leaves it alone. */
  private skippedKey: KeyboardEvent | null = null;
  /** The row being edited in the edit form (`editMode` `'form'`, `'popup'`), and the window it is in. */
  private formEdit: { mode: 'form' | 'popup'; rowId: string; row: T; form: EditForm<T>; window: MxForm | null } | null = null;
  private readonly formSwitches: Switches<FormValues>;
  private readonly popupSwitches: Switches<PopupValues>;
  /** The filter panel under the rows, the filter builder's window and its options. */
  private readonly filterPanel: FilterPanel<T>;
  private readonly builderWindow: FilterBuilderWindow<T>;
  private readonly builderOptions: LiveOptions<GridFilterBuilderOptions>;
  private readonly builderPopupSwitches: Switches<PopupValues>;
  /** Bumped when texts of lookup keys arrive: the panel's text reads them. */
  private readonly lookupTexts = reactive({ n: 0 });
  /** Stops following a `filterValue` or a `filterEnabled` function. */
  private stopFilterValueBinding: (() => void) | null = null;
  private stopFilterEnabledBinding: (() => void) | null = null;
  /** The ready `remove` was confirmed for the rows it runs on: `deleteRow` does not ask again. */
  private deleteConfirmed = false;
  /** What follows the functions of a column (`groupIndex`, `filterValues`, `filterType`), by field. */
  private readonly columnWatches = new Map<string, (() => void)[]>();
  /** `beginUpdate()` calls not ended yet, and whether the body waits to be laid out. */
  private updates = 0;
  private relayoutWaiting = false;
  /** While columns are virtual: how long drawing the columns that came into view took last (ms), and the wait for the sideways scrolling to stop. */
  private columnsTook = 0;
  private columnsTimer: ReturnType<typeof setTimeout> | undefined;
  /** When the pointer was last pressed in the rows, and the wait before they scroll under it (`showJoined`). */
  private pressedAt = -Infinity;
  private joinedTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(props: IBaseProp<DataGridProps<T>>) {
    super(props);
    const own = (this.props ?? {}) as DataGridProps<T>;
    if (own.label !== undefined) this.bindProperty('text', own.label);
    // A subclass whose rows are a tree (`TreeList`) says how to read them before anything is built.
    const model = new GridModel<T>(own, this.treeSetup(own));
    this.model = model;
    model.errorId = `${this.gridId}-error`;
    const ghost = new DragGhost(() => this, () => model.settings.get('dragGhost'), 'mx-data-grid__ghost');
    this.motif.setDisposable(() => ghost.hide());
    const host: HeaderHost = {
      ghost,
      hasMenu: (field) => this.hasMenu(field),
      openMenu: (field, anchor) => this.openMenu(field, anchor),
      autoSize: (field) => this.fitColumns([field], false, true),
      autoSizeAll: () => this.fitAll(true),
      startAdjust: (kind, field) => this.startAdjust(kind, field),
      isRtl: () => isRtl(this),
      openHeaderFilter: (field, anchor) => this.openHeaderFilter(field, anchor),
      toggleAll: () => this.toggleAll(),
      allText: () => this.allText(),
      allState: () => this.allState(),
      columnCheck: (field) => this.columnCheck(field),
      toggleColumn: (field) => this.toggleColumn(field),
      groupTarget: () => (this.groupPanel.accepts ? this.groupPanel : null),
      focusActive: () => this.focusActive(false),
    };
    this.header = new HeaderRow<T>(model, host);
    this.bands = new BandRows<T>(model, host, this.header);
    this.motif.setDisposable(() => this.bands.dispose());
    this.filterRow = new FilterRow<T>(model);
    // Widths read later than the rows were drawn: the rows fit their action buttons again.
    // Until then the rows keep their action buttons out of sight, so no button shows unfitted for a frame.
    this.widths = new ActionWidths(
      () => this.measurePart,
      () => model.notices.tell('actions'),
      (on) => mark(this, 'data-measuring-actions', on),
      () => !this.laidOut,
    );
    // Another design language, theme or density: the action buttons and the sizes are measured again.
    onLayout(this, 'look', () => {
      this.widths.clear();
      model.actionSets.resize();
      // The sizes may be the same: the rows and the column measure their buttons again all the same.
      if (model.columns.actionsWanted()) model.notices.tell('actions');
      this.measureSizes();
    });
    this.body = new GridBody<T>(model, () => this.viewportPart, this.widths, {
      grid: this,
      collapse: (key) => this.collapseRow(key),
      adaptiveContent: (rowId, row) => this.adaptiveForm(rowId, row),
    });
    this.treeMoves =
      model.tree && model.treeMovable()
        ? new TreeMoves<T>(model, {
            load: (node) => {
              const row = model.rowOfTreeNode(node);
              return row === undefined ? Promise.resolve() : this.loadTreeNode(node, row, model.data.source.adapter.keyOf(row));
            },
            open: (key) => void this.setTreeRowOpen(key, true),
            isRtl: () => isRtl(this),
          })
        : null;
    if (model.treeLazy) model.treeRowsRead = () => this.loadOpenRows();
    this.rowDrag = new RowDrag<T>(model, this.body, {
      grid: this,
      ghost,
      gridId: this.gridId,
      head: () => this.headPart,
      focusRow: (i) => {
        const field = model.state.activeField;
        if (this.focusWithin) this.navigate(i, field);
        else if (this.canMoveTo(i, field)) {
          this.setActive(i, field);
          this.body.reveal(i);
          this.syncTabStop();
        }
      },
      label: () => this.text || model.text('gridLabel'),
      tree: () => this.treeMoves,
    });
    this.motif.setDisposable(() => this.rowDrag.dispose());
    this.dragSelect = new DragSelect<T>(model, this.body, {
      grid: this,
      headerCellPart: (field) => this.header.cellPart(field),
      isRtl: () => isRtl(this),
      columnsScrolled: () => this.measureScroll(),
      begin: (kind, index, field, how) => (kind === 'rows' ? this.beginRowDrag(index, how) : this.beginCellDrag(index, field, how)),
      reach: (kind, index, field) => (kind === 'rows' ? this.reachRows(index) : this.reachCells(index, field)),
      finish: (kind, kept) => (kind === 'rows' ? this.finishRowDrag(kept) : this.finishCellDrag(kept)),
    });
    this.motif.setDisposable(() => this.dragSelect.dispose());
    this.mouseScroll = new MouseScroll<T>(model, this.body, () => (this.isDisposed ? null : this));
    this.motif.setDisposable(() => this.mouseScroll.dispose());
    model.rowDrag.changed =(name, value, previous) => model.events.tell(model.events.optionChanged, () => ({ name: `rowDragging.${name}`, value, previous }));
    this.totalRow = new TotalRow<T>(model);
    this.pager = new GridPager<T>(model, {
      goTo: (page) => (this.page = page),
      setPageSize: (size) => this.pageSize(size),
      gridLabel: () => this.text || model.text('gridLabel'),
      total: () => this.total,
    });
    model.summaries.component = this;
    this.menu = new ColumnMenu<T>(model, host, this);
    this.headerFilter = new HeaderFilter(model.values, this, 'mx-data-grid');
    this.moreMenu = new MenuPopup(this, 'mx-data-grid__menu');
    this.conditionMenu = new MenuPopup(this, 'mx-data-grid__menu', 'bottom-start');
    this.builtIns = this.createActions();
    model.builtIns = this.builtIns;
    // Room for one button until a row tells what it needs.
    model.columns.actionsNeed = () => model.actionSets.need || untracked(() => this.widths.needOf([], true).px);
    // In the 'menu' display the column is as wide as the "more" button, unless an action stays a button.
    model.columns.actionsMenuWidth = () => {
      void model.state.rowHeight;
      if (model.settings.get('actionsDisplay') !== 'menu' || model.actionSets.anyNever()) return null;
      const frame = untracked(() => this.widths.frame());
      return frame.more > 0 ? Math.ceil(frame.padding + frame.more) : 40;
    };
    this.runner = new ActionRunner<T>(model, {
      open: (text, stop) => {
        const p = this.exportPanel;
        if (p.shown) return false;
        p.kind = 'action';
        p.text = text;
        p.progress = true;
        p.cancel = model.settings.get('actionsStopButton');
        p.loaded = 0;
        p.total = 0;
        p.shown = true;
        this.stopPanelExport = stop;
        this.drawShell();
        return true;
      },
      progress: (done, total) => this.showProgress(done, total),
      close: () => {
        if (this.exportPanel.kind !== 'action') return;
        this.exportPanel.shown = false;
        this.stopPanelExport = null;
        this.drawShell();
      },
    });
    this.bottomBar = new Toolbar({ size: 'sm' });
    this.bottomBar.class.add('mx-data-grid__bar-actions');
    const bottomActions: BarButtons<T> = new BarButtons<T>(model, 'bottom', {
      run: (entry) => void this.startEntry(entry, 'bottom'),
      // Before the menu button.
      added: (button) => {
        // Set once the buttons are made; until then the menu button is not in the bar either.
        const menu = (this.bottomActions as BarButtons<T> | undefined)?.menuButton;
        const at = menu ? this.bottomBar.controls.items.indexOf(menu) : -1;
        if (at >= 0) this.bottomBar.controls.insert(at, button);
        else this.bottomBar.controls.add(button);
      },
    });
    this.bottomActions = bottomActions;
    this.bottomBar.controls.add(bottomActions.menuButton);
    this.motif.setDisposable(() => bottomActions.dispose());
    const ev = model.events;
    model.selection.onChanged((selection) => ev.selectionChanged.fire({ selection, byDrag: model.selection.byDrag }));
    model.cellRanges.onChanged((ranges) => ev.cellSelectionChanged.fire({ ranges, byDrag: model.cellRanges.byDrag }));
    this.tip = new CellTip(this, () => model.settings.get('tooltipDelay'));
    this.clipboard = new GridClipboard<T>(model);
    this.exporter = new GridExport<T>(model);
    this.styles = new ColumnStyles<T>(model.columns, this.gridId);
    model.onBeforeQueryChange = () => {
      this.dropForm();
      this.leave();
      // Other rows between the corners: the ranges go.
      model.cellRanges.reset();
    };
    model.onQueryChange = () => this.body.toStart();
    model.onLayoutChange = (layout) => ev.layoutChanged.fire(layout);
    model.search.onTextChanged = (text) => ev.searchTextChanged.fire({ text });
    // The `onX` props listen to the events of the same name (`onLayoutChange` to `layoutChanged`).
    for (const [prop, listener] of Object.entries(own)) {
      if (!/^on[A-Z]/.test(prop) || typeof listener !== 'function') continue;
      const name = prop === 'onLayoutChange' ? 'layoutChanged' : prop[2].toLowerCase() + prop.slice(3);
      const emitter = (ev as unknown as Record<string, unknown>)[name];
      if (emitter instanceof Emitter) ev.event(emitter)(listener as (e: unknown) => void);
    }
    model.onGroupingChanging = (group, previous, byUser) => {
      const e: GridGroupingChangingEventArgs = { group, previous, byUser, cancel: false };
      ev.groupingChanging.fire(e);
      return !e.cancel;
    };
    model.onGroupingChanged = (group, previous, byUser) => ev.groupingChanged.fire({ group, previous, byUser });
    model.onGroupDropping = (args) => {
      const e: GridGroupDroppingEventArgs = { ...args, cancel: false };
      ev.groupDropping.fire(e);
      return !e.cancel;
    };
    this.groupPanel = new GroupPanel<T>(model, {
      ghost,
      isRtl: () => isRtl(this),
      headerDropAt: (field, x, y) => this.header.chipDropAt(field, x, y),
      showHeaderDrop: (drop) => this.header.showChipDrop(drop),
      dropOnHeaders: (field, index) => this.dropOnHeaders(field, index),
      focusRows: () => this.focusActive(true),
      keyHandling: (e) => this.askKey(e),
    });
    this.toolbarSwitches = new Switches<ToolbarValues>(['visible', 'items'], {}, own.toolbar ?? {});
    this.toolbarSwitches.changed = (name, value, previous) => ev.tell(ev.optionChanged, () => ({ name: `toolbar.${name}`, value, previous }));
    this.toolbarSwitches.notify = () => model.notices.tell('toolbar');
    this.formSwitches = new Switches<FormValues>(['items', 'colCount', 'minColWidth', 'labelMode'], { colCount: 2, labelMode: 'top' }, own.form ?? {});
    this.formSwitches.changed = (name, value, previous) => ev.tell(ev.optionChanged, () => ({ name: `form.${name}`, value, previous }));
    this.formSwitches.notify = () => model.notices.tell('form');
    this.popupSwitches = new Switches<PopupValues>(
      ['title', 'showTitle', 'width', 'height', 'resizable', 'movable', 'showCloseButton', 'showMaximize', 'fullScreen'],
      { showTitle: true, resizable: true, movable: true, showCloseButton: true, showMaximize: false, fullScreen: false },
      own.popup ?? {},
    );
    this.popupSwitches.changed = (name, value, previous) => ev.tell(ev.optionChanged, () => ({ name: `popup.${name}`, value, previous }));
    this.popupSwitches.notify = () => model.notices.tell('popup');
    this.builderPopupSwitches = new Switches<PopupValues>(
      ['title', 'showTitle', 'width', 'height', 'resizable', 'movable', 'showCloseButton', 'showMaximize', 'fullScreen'],
      { showTitle: true, resizable: true, movable: true, showCloseButton: true, showMaximize: false, fullScreen: false },
      own.filterBuilderPopup ?? {},
    );
    this.builderPopupSwitches.changed = (name, value, previous) => ev.tell(ev.optionChanged, () => ({ name: `filterBuilderPopup.${name}`, value, previous }));
    this.builderPopupSwitches.notify = () => model.notices.tell('filterBuilderPopup');
    this.builderOptions = new LiveOptions<GridFilterBuilderOptions>(own.filterBuilder);
    this.builderOptions.notify = (name) => model.notices.tell(name);
    this.builderWindow = new FilterBuilderWindow<T>(model, {
      owner: this,
      options: this.builderOptions.view,
      popup: this.builderPopupSwitches,
      returnFocus: () => {
        const button = this.filterPanel.textButton;
        if (button) focusOn(button);
      },
    });
    this.filterPanel = new FilterPanel<T>(model, {
      text: () => this.filterText,
      openBuilder: () => this.openFilterBuilder(),
      clear: () => this.clearFilterValue(),
      setEnabled: (on) => (this.filterEnabled = on),
    });
    const lookupTexts = model.lookups.onChanged(() => this.lookupTexts.n++);
    this.motif.setDisposable(() => lookupTexts.dispose());
    // A list column's choices arrived: the texts written with them are drawn again.
    const choices = model.choices.onChanged(() => {
      this.lookupTexts.n++;
      model.notices.tell('texts');
      model.notices.flush();
    });
    this.motif.setDisposable(() => choices.dispose());
    // The grid's `reState()`: what it was given is read again, as every control reads its props again.
    onReState(this, () => this.readGivenAgain());
    // The kit's texts in another language: what the grid writes of them is drawn again.
    onLanguage(this, () => {
      this.model.notices.tell('texts');
      this.model.notices.flush();
    });
    this.exportSwitches = new Switches<ExportValues>(['formats', 'allowExportSelectedData', 'texts'], {}, own.export ?? {});
    this.exportSwitches.changed = (name, value, previous) => ev.tell(ev.optionChanged, () => ({ name: `export.${name}`, value, previous }));
    this.exportSwitches.notify = () => model.notices.tell('export');
    model.details.options.changed = (name, value, previous) => ev.tell(ev.optionChanged, () => ({ name: `masterDetail.${name}`, value, previous }));
    model.adaptive.options.changed = (name, value, previous) => ev.tell(ev.optionChanged, () => ({ name: `adaptiveDetail.${name}`, value, previous }));
    this.followGiven();
    // Another value assigned to an option, or other columns: what is followed is read again.
    this.motif.setDisposable(model.notices.on((told) => [...told].some((name) => GIVEN_NOTICES.has(name)) && this.followGiven()));
    this.motif.setDisposable(() => this.stopGiven?.());
    // The parts around the rows are drawn again on every change the grid tells, and on another label.
    this.motif.setDisposable(
      model.notices.on(() => {
        this.drawRoot();
        this.drawBars();
        this.drawShell();
      }),
    );
    this.topBar = new GridToolbar<T>(
      model,
      this.toolbarSwitches,
      {
        grid: this,
        canExport: () => this.exporter.fields().length > 0,
        exportCommands: () => this.exportCommands(),
        exportName: () => this.exportSwitches.get('texts')?.exportTo ?? model.text('gridExport'),
        openColumns: (anchor) => this.menu.openColumns(anchor),
        hasColumns: () => this.menu.hasColumns(),
        groupPanel: () => this.groupPanel,
        gridId: this.gridId,
        hasBarActions: () => model.actionSets.canShowIn('toolbar'),
        barEntries: () => model.actionSets.barEntries('toolbar'),
        runBarAction: (entry, location) => void this.startEntry(entry, location),
        prepare: (items) => {
          if (!ev.listened(ev.toolbarPreparing)) return items;
          const e = { items: givenList(items) };
          untracked(() => ev.toolbarPreparing.fire(e));
          return e.items;
        },
      },
      this,
    );
    this.observeProperty('text', () => {
      this.drawBars();
      this.drawShell();
      this.pager.draw();
    });
    untracked(() => model.columnWindow.update(model.columns.visible(), 0, 0, [model.state.activeField]));
  }

  /** The toolbar and the bottom bar as the grid is now. */
  private drawBars() {
    if (this.isDisposed) return;
    this.topBar.draw();
    this.bottomActions.draw();
    untracked(() => {
      this.bottomBar.label = this.model.actionSets.targetLabel() || this.model.text('gridActions');
      this.bottomBar.visible = this.bottomShown();
    });
  }

  // Public API.

  get label(): string {
    return this.text;
  }
  set label(value: Bind<string>) {
    this.text = value;
  }

  /** The live feature switches: `grid.settings.resizable = false`. A function is tracked. */
  get settings(): GridSettings {
    return this.model.settings.view;
  }

  /**
   * The live bar above the rows: `grid.toolbar.items = ['searchPanel', { text: 'Refresh', click }]`.
   * A function is tracked. When `visible` is omitted, the bar appears while it has an item.
   */
  get toolbar(): GridToolbarOptions {
    return this.toolbarSwitches.view as GridToolbarOptions;
  }

  /**
   * What the toolbar's export button offers, live: `grid.export.formats = ['xlsx', 'csv']`. A function
   * is tracked.
   */
  get export(): GridExportSettings {
    return this.exportSwitches.view as GridExportSettings;
  }

  /** The live edit form of `editMode` `'form'` and `'popup'`: `grid.form.colCount = 3`. A function is tracked. */
  get form(): GridEditForm {
    return this.formSwitches.view as GridEditForm;
  }

  /** The live window of `editMode: 'popup'`: `grid.popup.width = '40rem'`. A function is tracked. */
  get popup(): GridEditPopup {
    return this.popupSwitches.view as GridEditPopup;
  }

  /**
   * One column's own live feature switches. A value set here takes precedence over `settings`, and
   * `undefined` returns to `settings`.
   * @example grid.columnSettings('amount').movable = false;
   */
  columnSettings(field: string): Partial<ColumnFeatures> {
    if (!this.model.columns.isBand(field)) this.model.columns.get(field);
    return this.model.columns.features.get(field)!.view;
  }

  /** The source of the rows: the one provided, or the one the grid created for `rows`. */
  get dataSource(): data.DataSource<T, unknown> {
    void this.model.state.connection;
    return this.model.data.source;
  }

  /** The unsaved changes of the rows. Subscribe to it or read it like any `ChangeTracker`. */
  get changeTracker(): data.ChangeTracker<T, unknown> {
    void this.model.state.connection;
    return this.model.data.tracker;
  }

  /** The number of data rows, including saved new rows (0 while the first response loads). Reactive. */
  get total(): number {
    return this.model.dataTotal + this.savedAdded();
  }

  /** `true` until the first rows arrive, and again after the sort changes until they arrive. Reactive. */
  get loading(): boolean {
    return this.model.state.status === 'loading';
  }

  /** The sort order. Assigning replaces it and returns to the first row. */
  get sort(): data.SortItem[] {
    return this.model.state.sort.map((s) => ({ ...s }));
  }
  set sort(sort: data.SortItem[]) {
    this.model.setSort(sort);
  }

  /**
   * The displayed page in paged mode, 0-based. In infinite mode, the last displayed page, and assigning
   * loads the pages up to that one and scrolls to its first row.
   */
  get page(): number {
    const { model } = this;
    if (model.mode !== 'infinite') return model.state.page;
    const size = model.pageSize;
    return size > 0 ? Math.max(0, Math.ceil(model.data.total / size) - 1) : 0;
  }
  set page(page: number) {
    const { model } = this;
    if (model.mode === 'infinite') {
      const size = model.pageSize;
      const first = Math.max(0, Math.floor(page)) * size;
      void model.loadTo(first + Math.max(1, size)).then(() => {
        if (!this.isDisposed && first < model.data.total) this.scrollToIndex(model.viewOfData(first), 'start');
      });
      return;
    }
    this.dropForm();
    this.leave();
    model.setPage(page);
  }

  /**
   * The number of pages in paged mode (at least 1). In infinite mode, the pages of all rows once their
   * count is known, otherwise the displayed pages. Reactive.
   */
  get pageCount(): number {
    return this.model.pageCount();
  }

  /**
   * In infinite mode, displays the next page of rows (`pageSize` more), after `onMoreRowsLoading`. Returns
   * `false` while the rows load, while a page is loading or has failed (`retry()`), or when every row is
   * displayed.
   */
  loadMore(): boolean {
    return this.model.loadMore();
  }

  /** In infinite mode, indicates that a page of rows is loading. Reactive. */
  get loadingMore(): boolean {
    void this.model.state.connection;
    return this.model.data.loadingMore;
  }

  /** Indicates that every row is displayed: always outside infinite mode, otherwise once the last page arrives. Reactive. */
  get endReached(): boolean {
    void this.model.state.connection;
    return this.model.data.ended;
  }

  /** The displayed page, 0-based. With a number, moves to that page, as `page` does. */
  pageIndex(): number;
  pageIndex(page: number): void;
  pageIndex(page?: number): number | void {
    if (page === undefined) return this.page;
    this.page = page;
  }

  /**
   * The rows per page in paged mode, 0 for every row on one page. With a number, displays that many, as
   * the pager's page sizes do (`onPageSizeChanging` can keep the current size). The grid returns to the
   * first page and saves the size with the layout (`layoutKey`).
   */
  pageSize(): number;
  pageSize(size: number): void;
  pageSize(size?: number): number | void {
    if (size === undefined) return this.model.pageSize;
    if (Math.max(0, Math.floor(size)) === this.model.pageSize) return;
    this.model.setPageSize(size);
  }

  /**
   * The data rows of every page, including saved new rows (the same as `total`). In infinite mode, every
   * matching row once known (counted, or the end reached), and -1 until then. Reactive.
   */
  totalCount(): number {
    const { model } = this;
    if (model.mode !== 'infinite') return this.total;
    const known = model.data.knownCount;
    return known === undefined ? -1 : known + this.savedAdded();
  }

  /** The rows the bottom bar counts (`rowCountMode`): every data row, or those that show. */
  private countedRows(): number {
    const shown = this.model.settings.get('rowCountMode') === 'shown' ? this.model.data.shownRowCount : undefined;
    return shown === undefined ? this.totalCount() : shown + this.savedAdded();
  }

  /**
   * The column order, widths, visibility, sticky sides and sort. Store it and assign it back later, or
   * set a `layoutKey` on the grid.
   */
  get layout(): GridLayout {
    return this.model.layout;
  }
  set layout(layout: GridLayout) {
    this.model.layout = layout;
  }

  /** How tight the rows are now: the user's choice (`layout.density`), else `settings.density`. Reactive. */
  get density(): GridDensity {
    return this.model.density;
  }

  /** The row of the active cell, or `undefined` on the header or while the row loads. */
  get activeRow(): T | undefined {
    const i = this.model.state.activeRow;
    return i >= 0 ? this.model.rowAt(i) : undefined;
  }

  get activeField(): string {
    return this.model.state.activeField;
  }

  /** Indicates whether there are unsaved changes (edited, new or deleted rows). Reactive. */
  get hasChanges(): boolean {
    return this.model.stats.changed > 0;
  }

  /** The unsaved changes: new rows, updated rows (the row itself and the changed values) and deleted rows. */
  get changes(): GridChanges<T> {
    void this.model.state.edits;
    return this.model.data.changes();
  }

  /** The number of rows whose save failed or that have messages to fix. Reactive. */
  get errorCount(): number {
    return this.model.stats.failed;
  }

  /**
   * Returns to the columns' own settings and the initial sort. With `layoutKey`, that layout is saved
   * from now on. Filters are not affected.
   */
  resetLayout() {
    this.model.resetLayout();
  }

  /**
   * Reloads the rows while keeping the position, along with the text of the lookup columns. Saved new
   * rows leave the new-row area and take their place among the rows. Everything that displays your data
   * is re-read (`repaint()`), and the summaries are recalculated.
   */
  refresh() {
    this.dropForm();
    this.leave();
    this.model.refreshLookups();
    this.model.data.refresh();
    this.model.summaries.reread();
    this.repaint();
  }

  /** Clears the cached text of the lookup columns and requests the text on screen again. */
  refreshLookups() {
    this.model.refreshLookups();
  }

  /** Occurs before a cell editor is created. Change its props (`e.options`), or set `e.cancel = true`. */
  get onEditorPreparing(): MotifEvent<GridEditorPreparingEventArgs<T>> {
    return this.on(this.model.events.editorPreparing);
  }

  /** Reloads what failed to load. In infinite mode, reloads a failed page, after `onMoreRowsLoading`. */
  retry() {
    const { model } = this;
    const data = model.data;
    const ev = model.events;
    if (data.moreFailed && !ev.ask(ev.moreRowsLoading, () => ({ skip: data.total, take: data.pageSize, cancel: false }))) return;
    data.retry();
  }

  /** Scrolls row `index` into view (in paged mode, moves to its page). New rows count as rows. */
  scrollToIndex(index: number, align: 'nearest' | 'start' | 'end' = 'start') {
    const i = Math.max(0, Math.min(this.model.count - 1, Math.floor(index)));
    if (i >= 0) this.body.reveal(i, align);
  }

  /** Fits every visible, resizable column to its header and the displayed rows, measured with the window's next reads. */
  autoSizeColumns() {
    this.fitAll(false);
  }

  /** Sets focus on the active cell. */
  override focus(): boolean {
    this.focusActive(true);
    return this.focusWithin;
  }

  /**
   * Sets focus in the filter row: in the editor of `field`, or of the first column that has one. `text` is typed there
   * first, in a text or number box. A grid that has not laid its rows out yet takes focus once it has; another call
   * until then takes the place of this one. Returns `false` when there is no such editor.
   */
  focusFilter(field?: string, text?: string): boolean {
    const { model } = this;
    if (!model.showsFilterRow()) return false;
    const to = field ?? model.columns.visibleData().find((f) => model.columns.can(f, 'filterRow'));
    if (to === undefined || !model.columns.can(to, 'filterRow')) return false;
    this.onceLaidOut(() => {
      this.setActive(FILTER_ROW, to);
      this.syncTabStop();
      this.revealColumn(to);
      this.filterCell(to)?.focus(text || undefined);
    });
    return true;
  }

  /**
   * Runs `run` once the rows are laid out: at once when they are. They are out of sight until then, and what is out of
   * sight takes no focus. One waits at a time, the last one given; `null` gives it up.
   */
  onceLaidOut(run: (() => void) | null): void {
    this.waitingForLayout = run && !this.laidOut ? run : null;
    if (run && this.laidOut) run();
  }

  /**
   * Opens a new row, as the "New row" button does: at the bottom (the grid moves to the end, and a
   * virtual list loads only the last block) or at the top, with the first cell a new row can fill in
   * edit mode; with `newRow.pinned`, in the empty pinned row. The row being edited is left first, and
   * no row is added if it cannot be left. `values`
   * fill the new row as if typed. While the rows load (before the first of them arrive, or after the
   * sort changes), it waits for them; `false` if the grid is disposed first.
   */
  addRow(values?: Partial<T>): Promise<boolean> {
    const { model } = this;
    // Until the rows arrive a new row has no place among them: at the end it would stand before them.
    if (model.state.status === 'loading') return model.rowsLoaded().then((ok) => (ok ? this.addRow(values) : false));
    if (model.state.busy) return Promise.resolve(false);
    if (this.formEdit && !this.cancelForm(false)) return Promise.resolve(false);
    const pending = this.pendingInvalid;
    if (pending && pending !== model.state.session && hasKeys(model.edit(pending)?.errors ?? {})) {
      this.focusError(pending, this.firstErrorField(pending));
      return Promise.resolve(false);
    }
    return new Promise((resolve) => {
      this.leaveRowThen(
        () => {
          const top = model.newRowPosition === 'top';
          // With `newRow.pinned`, the empty row becomes the new row, where it stands.
          if (model.pinsNewRow) {
            resolve(this.openPin(values, top ? 'start' : 'end'));
            return;
          }
          const i = model.insertAdded(top ? 0 : model.addedRows.length, values);
          if (i >= 0) this.openNewRow(i, top ? 'start' : 'end');
          resolve(i >= 0);
        },
        () => resolve(false),
      );
    });
  }

  /**
   * Deletes a row (by default, the active row) according to the save mode: `batch` marks it until
   * `saveChanges()`, `wait` sends it and resolves when the response arrives, and `background` sends it
   * through the queue. A new row that was never saved is discarded. With `confirmDelete`, outside batch
   * mode, the user is prompted first. Resolves to `false` when the deletion failed or was not confirmed.
   */
  deleteRow(row?: T): Promise<boolean> {
    const target = this.locate(row);
    return target ? this.deleteRows([target.obj]) : Promise.resolve(false);
  }

  /**
   * Deletes several rows in one save, as `deleteRow` does for one row. In `wait` and `background` modes
   * they are sent together, in one request when the adapter saves in batches. The user is prompted once.
   * Resolves to `false` when a row failed or the deletion was not confirmed.
   */
  async deleteRows(rows: readonly T[]): Promise<boolean> {
    const { model } = this;
    // The empty pinned row is no row to delete.
    rows = rows.filter((row) => !model.isPinned(this.locate(row)?.rowId));
    const saved = rows.filter((row) => !model.isNew(this.locate(row)!.rowId)).length;
    if (saved && !(await this.askDelete(saved))) return false;
    const targets = rows.map((row) => this.locate(row)!);
    for (const { rowId } of targets) {
      if (this.formEdit?.rowId === rowId) this.closeForm(false);
      if (model.state.session === rowId) {
        this.closeEditor();
        model.setSession(null);
      }
    }
    return model.removeRows(targets.map(({ rowId, obj, index }) => ({ rowId, row: obj, index: index >= 0 ? model.dataIndex(index) : -1 })));
  }

  /** Removes the deletion mark of a row (batch mode). */
  restoreRow(row: T) {
    const target = this.locate(row);
    if (target) this.model.restore(target.rowId);
  }

  /**
   * Sends every unsaved change: deleted rows, then updated rows, then new rows. The row being edited
   * is included when it passes validation. Rows the backend rejects keep their marks and messages.
   */
  async saveChanges(): Promise<{ saved: number; failed: number }> {
    const { model } = this;
    if (model.state.busy) return { saved: 0, failed: 0 };
    if (this.formEdit && !(await this.saveForm())) return { saved: 0, failed: 1 };
    if (!this.commitEditor()) return { saved: 0, failed: 1 };
    const rowId = model.state.session;
    if (rowId) {
      if (model.isUntouched(rowId)) {
        model.setSession(null);
        model.discard(rowId);
      } else {
        const bad = model.validate(rowId);
        if (bad !== null) {
          this.focusError(rowId, bad);
          model.announce(model.text('gridFixErrors'));
          return { saved: 0, failed: 1 };
        }
        model.setSession(null);
      }
    }
    return model.saveChanges();
  }

  /** Discards every unsaved change: edits, new rows and deletion marks. */
  discardChanges() {
    const rows = this.model.data.tracker.pendingRows();
    if (!this.canDrop(rows)) return;
    this.formEdit?.form.end(true);
    this.closeForm(false);
    this.closeEditor();
    this.model.setSession(null);
    this.pendingInvalid = null;
    this.model.discardChanges();
    this.focusActive(false);
    this.dropped(rows);
  }

  /** Moves to the next row whose save failed or that has messages. Returns whether there was one. */
  goToNextError(): boolean {
    const { model } = this;
    const keys = model.errorKeys();
    if (!keys.length) return false;
    const current = this.activeRowId ? keys.indexOf(this.activeRowId) : -1;
    for (let n = 1; n <= keys.length; n++) {
      const rowId = keys[(current + n) % keys.length];
      let i = model.indexOfKey(rowId);
      if (i < 0) {
        const seen = model.lastSeenIndex(rowId);
        if (seen >= 0) i = model.viewOfData(seen);
      }
      if (i < 0) continue;
      this.navigate(i, this.firstErrorField(rowId) || model.state.activeField);
      return true;
    }
    return false;
  }

  // Events. `onKeyHandling` avoids `onKeyDown`, a DOM event name in JSX.

  private on<A>(emitter: Emitter<A>): MotifEvent<A> {
    return this.model.events.event(emitter);
  }

  /** Occurs after an editor is created, in a cell or in the edit form. */
  get onEditorPrepared(): MotifEvent<GridEditorPreparedEventArgs<T>> {
    return this.on(this.model.events.editorPrepared);
  }

  /** Occurs when a row is validated before saving. Add messages to `e.errors`, or set `e.isValid = false`. */
  get onRowValidating(): MotifEvent<GridRowValidatingEventArgs<T>> {
    return this.on(this.model.events.rowValidating);
  }

  /**
   * Occurs when a cell is clicked. Set `e.cancel = true` to prevent the grid's handling (selection, the
   * group toggle and the editor).
   */
  get onCellClick(): MotifEvent<GridCellClickEventArgs<T>> {
    return this.on(this.model.events.cellClick);
  }

  /** Occurs when a cell is double-clicked. Set `e.cancel = true` to keep its editor closed. */
  get onCellDblClick(): MotifEvent<GridCellClickEventArgs<T>> {
    return this.on(this.model.events.cellDblClick);
  }

  /** Occurs when a row is clicked, after its cell's event. Set `e.cancel = true` to prevent the grid's handling. */
  get onRowClick(): MotifEvent<GridRowClickEventArgs<T>> {
    return this.on(this.model.events.rowClick);
  }

  /** Occurs when a row is double-clicked. Set `e.cancel = true` to keep the editor closed. */
  get onRowDblClick(): MotifEvent<GridRowClickEventArgs<T>> {
    return this.on(this.model.events.rowDblClick);
  }

  /**
   * Occurs when a cell is rendered for a row, so that you can style it. The element is reused, so set
   * and clear what you change.
   */
  get onCellPrepared(): MotifEvent<GridCellPreparedEventArgs<T>> {
    return this.on(this.model.events.cellPrepared);
  }

  /**
   * Occurs when a row is rendered, so that you can style it. The element is reused, so set and clear
   * what you change.
   */
  get onRowPrepared(): MotifEvent<GridRowPreparedEventArgs<T>> {
    return this.on(this.model.events.rowPrepared);
  }

  /** Occurs when rows have arrived and been laid out. */
  get onContentReady(): MotifEvent<GridContentReadyEventArgs> {
    return this.on(this.model.events.contentReady);
  }

  /** Occurs when loading or saving fails. */
  get onDataErrorOccurred(): MotifEvent<GridDataErrorEventArgs<T>> {
    return this.on(this.model.events.dataErrorOccurred);
  }

  /** Occurs before a cell editor opens. Set `e.cancel = true` to keep it closed. */
  get onEditingStart(): MotifEvent<GridEditingStartEventArgs<T>> {
    return this.on(this.model.events.editingStart);
  }

  /** Occurs before a new row opens. Change `e.data` or `e.values`, or set `e.cancel = true`. */
  get onInitNewRow(): MotifEvent<GridInitNewRowEventArgs<T>> {
    return this.on(this.model.events.initNewRow);
  }

  /** Occurs before changes are sent. Set `e.cancel = true` to keep them unsent. */
  get onSaving(): MotifEvent<GridSavingEventArgs<T>> {
    return this.on(this.model.events.saving);
  }

  /** Occurs when the response to a save arrives. */
  get onSaved(): MotifEvent<GridSavedEventArgs<T>> {
    return this.on(this.model.events.saved);
  }

  /** Occurs before a new row is sent. Change `e.data`, or set `e.cancel = true`. */
  get onRowInserting(): MotifEvent<GridRowInsertingEventArgs<T>> {
    return this.on(this.model.events.rowInserting);
  }

  /** Occurs when a new row is saved. */
  get onRowInserted(): MotifEvent<GridRowInsertedEventArgs<T>> {
    return this.on(this.model.events.rowInserted);
  }

  /** Occurs before a row's changes are sent. Change `e.changes`, or set `e.cancel = true`. */
  get onRowUpdating(): MotifEvent<GridRowUpdatingEventArgs<T>> {
    return this.on(this.model.events.rowUpdating);
  }

  /** Occurs when a row's changes are saved. */
  get onRowUpdated(): MotifEvent<GridRowUpdatedEventArgs<T>> {
    return this.on(this.model.events.rowUpdated);
  }

  /** Occurs before a row's deletion is sent. Set `e.cancel = true` to keep the row. */
  get onRowRemoving(): MotifEvent<GridRowRemovingEventArgs<T>> {
    return this.on(this.model.events.rowRemoving);
  }

  /** Occurs when a row is deleted on the backend. */
  get onRowRemoved(): MotifEvent<GridRowRemovedEventArgs<T>> {
    return this.on(this.model.events.rowRemoved);
  }

  /** Occurs before unsaved changes are discarded. Set `e.cancel = true` to keep them. */
  get onEditCanceling(): MotifEvent<GridEditCancelingEventArgs<T>> {
    return this.on(this.model.events.editCanceling);
  }

  /** Occurs when unsaved changes are discarded. */
  get onEditCanceled(): MotifEvent<GridEditCanceledEventArgs<T>> {
    return this.on(this.model.events.editCanceled);
  }

  /** Occurs before the check box of a yes/no cell is checked or unchecked. Set `e.cancel = true` to leave it. */
  get onCellToggling(): MotifEvent<GridCellTogglingEventArgs<T>> {
    return this.on(this.model.events.cellToggling);
  }

  /** Occurs when the check box of a yes/no cell was checked or unchecked. */
  get onCellToggled(): MotifEvent<GridCellToggledEventArgs<T>> {
    return this.on(this.model.events.cellToggled);
  }

  /** Occurs before the active cell moves. Set `e.cancel = true` to keep it in place. */
  get onFocusedCellChanging(): MotifEvent<GridFocusedCellChangingEventArgs<T>> {
    return this.on(this.model.events.focusedCellChanging);
  }

  /** Occurs when the active cell moves. */
  get onFocusedCellChanged(): MotifEvent<GridFocusedCellChangedEventArgs<T>> {
    return this.on(this.model.events.focusedCellChanged);
  }

  /** Occurs before the active row changes. Set `e.cancel = true` to keep the current row. */
  get onFocusedRowChanging(): MotifEvent<GridFocusedRowChangingEventArgs<T>> {
    return this.on(this.model.events.focusedRowChanging);
  }

  /** Occurs when the active row changes. */
  get onFocusedRowChanged(): MotifEvent<GridFocusedRowChangedEventArgs<T>> {
    return this.on(this.model.events.focusedRowChanged);
  }

  /**
   * Occurs when a key is pressed in the grid, before the grid handles it. Set `e.cancel = true` to
   * prevent the grid's handling.
   */
  get onKeyHandling(): MotifEvent<GridKeyHandlingEventArgs> {
    return this.on(this.model.events.keyHandling);
  }

  /** Occurs when a setting of the grid, a column or the toolbar is assigned. */
  get onOptionChanged(): MotifEvent<GridOptionChangedEventArgs> {
    return this.on(this.model.events.optionChanged);
  }

  /** Occurs before an export starts. Change `e.options`, or set `e.cancel = true`. */
  get onExporting(): MotifEvent<GridExportingEventArgs> {
    return this.on(this.model.events.exporting);
  }

  /** Occurs when an export finishes. */
  get onExported(): MotifEvent<GridExportedEventArgs> {
    return this.on(this.model.events.exported);
  }

  /** Occurs before a column menu or a row menu opens. Change `e.items`, or set `e.cancel = true`. */
  get onContextMenuPreparing(): MotifEvent<GridContextMenuPreparingEventArgs<T>> {
    return this.on(this.model.events.contextMenuPreparing);
  }

  /** Occurs when the toolbar is laid out. Change `e.items`. */
  get onToolbarPreparing(): MotifEvent<GridToolbarPreparingEventArgs> {
    return this.on(this.model.events.toolbarPreparing);
  }

  /** Occurs before the sort changes. Set `e.cancel = true` to keep the current sort. */
  get onSortChanging(): MotifEvent<GridSortChangingEventArgs> {
    return this.on(this.model.events.sortChanging);
  }

  /** Occurs when the sort changes. */
  get onSortChanged(): MotifEvent<GridSortChangedEventArgs> {
    return this.on(this.model.events.sortChanged);
  }

  /** Occurs before the filters apply. Set `e.cancel = true` to restore the previous ones. */
  get onFilterChanging(): MotifEvent<GridFilterChangingEventArgs> {
    return this.on(this.model.events.filterChanging);
  }

  /** Occurs when the filters apply. */
  get onFilterChanged(): MotifEvent<GridFilterChangedEventArgs> {
    return this.on(this.model.events.filterChanged);
  }

  /** Occurs before another page appears. Set `e.cancel = true` to stay on the current page. */
  get onPageChanging(): MotifEvent<GridPageChangingEventArgs> {
    return this.on(this.model.events.pageChanging);
  }

  /** Occurs when another page appears. */
  get onPageChanged(): MotifEvent<GridPageChangedEventArgs> {
    return this.on(this.model.events.pageChanged);
  }

  /**
   * Occurs before the rows per page change (the pager's page sizes, `pageSize(n)`). Set
   * `e.cancel = true` to keep the current value.
   */
  get onPageSizeChanging(): MotifEvent<GridPageSizeChangingEventArgs> {
    return this.on(this.model.events.pageSizeChanging);
  }

  get onPageSizeChanged(): MotifEvent<GridPageSizeChangedEventArgs> {
    return this.on(this.model.events.pageSizeChanged);
  }

  /**
   * In infinite mode, occurs before the next page of rows loads (the view nears the end, `loadMore()`,
   * Ctrl+End). Set `e.cancel = true` to keep the rows as they are.
   */
  get onMoreRowsLoading(): MotifEvent<GridMoreRowsLoadingEventArgs> {
    return this.on(this.model.events.moreRowsLoading);
  }

  /** In infinite mode, occurs when a page of rows arrives. */
  get onMoreRowsLoaded(): MotifEvent<GridMoreRowsLoadedEventArgs> {
    return this.on(this.model.events.moreRowsLoaded);
  }

  /** Occurs before a layout change by the user is saved. Set `e.cancel = true` to restore the previous layout. */
  get onLayoutChanging(): MotifEvent<GridLayoutChangingEventArgs> {
    return this.on(this.model.events.layoutChanging);
  }

  /** Occurs after the user changes the layout. */
  get onLayoutChange(): MotifEvent<GridLayout> {
    return this.on(this.model.events.layoutChanged);
  }

  /** Occurs before cells are copied to the clipboard. Change `e.text` or `e.html`, or set `e.cancel = true`. */
  get onCopying(): MotifEvent<GridCopyingEventArgs> {
    return this.on(this.model.events.copying);
  }

  /** Occurs before text is pasted. Change `e.text`, or set `e.cancel = true`. */
  get onPasting(): MotifEvent<GridPastingEventArgs> {
    return this.on(this.model.events.pasting);
  }

  // State and rows programmatically.

  /** `'loading'` until the rows arrive (and after a new query), `'error'` if the load failed, otherwise `'ready'`. Reactive. */
  get status(): 'loading' | 'ready' | 'error' {
    return this.model.state.status;
  }

  /** The error of the last load, or `null`. Reactive. */
  get loadError(): data.DataError | null {
    void this.model.state.status;
    void this.model.state.failedBlocks;
    return this.model.data.source.error;
  }

  /** The blocks of rows that failed to load after the first response. `retry()` reloads them. Reactive. */
  get failedBlocks(): number {
    return this.model.state.failedBlocks;
  }

  /** The cell whose editor is open, or `null`. Reactive. */
  get editingCell(): GridEditingCell<T> | null {
    const editing = this.model.state.editing;
    const at = this.editTarget;
    if (!editing || !at) return null;
    return { rowIndex: this.model.indexOfKey(at.rowId, this.model.state.activeRow), field: editing.field, row: at.row };
  }

  /** Indicates that a row is being saved and the grid is waiting (`wait` mode). Keys and clicks wait too. Reactive. */
  get saving(): boolean {
    return this.model.state.busy;
  }

  /** Indicates that an export is running. Reactive. */
  get exporting(): boolean {
    return this.model.state.exporting;
  }

  /** The active row's index, where new rows count, -1 is the header and -2 is the filter row. Assigning moves there. */
  get focusedRowIndex(): number {
    return this.model.state.activeRow;
  }
  set focusedRowIndex(index: number) {
    this.focusCell(index);
  }

  /**
   * The active row's key, or `undefined` on the header, a group row or a new row. Assigning moves to the
   * row with that key when it is loaded.
   */
  get focusedRowKey(): unknown {
    return this.getKeyByRowIndex(this.model.state.activeRow);
  }
  set focusedRowKey(key: unknown) {
    void this.navigateToRow(key);
  }

  /** The currently rendered rows (those in view, and the active row wherever it is), in order. */
  getVisibleRows(): GridVisibleRow<T>[] {
    const { model } = this;
    const rows: GridVisibleRow<T>[] = this.body.drawn().map(({ index, part, group }) => ({
      rowIndex: index,
      rowType: this.rowTypeOf(index),
      row: group ? undefined : model.rowAt(index),
      key: this.getKeyByRowIndex(index),
      groupKey: group ? [...group.path] : undefined,
      part,
    }));
    // A row's details come right after it, with its index and key.
    for (const d of this.body.drawnDetails()) rows.push({ rowIndex: d.index, rowType: d.kind === 'adaptive' ? 'detailAdaptive' : 'detail', row: d.row, key: d.key, part: d.part });
    const order = (type: GridRowType) => (type === 'detailAdaptive' ? 1 : type === 'detail' ? 2 : 0);
    return rows.sort((a, b) => a.rowIndex - b.rowIndex || order(a.rowType) - order(b.rowType));
  }

  /** The part of grid row `rowIndex` while it is rendered. */
  getRowPart(rowIndex: number): ComponentBase | undefined {
    return this.body.rowAt(rowIndex)?.part ?? this.body.groupRowAt(rowIndex)?.part ?? this.body.footerRowAt(rowIndex)?.part;
  }

  /** The part of a cell while its row is rendered. A group row returns its single cell for any field. */
  getCellPart(rowIndex: number, field: string): ComponentBase | undefined {
    return this.body.cellAt(rowIndex, field);
  }

  /** The key of grid row `rowIndex`, or `undefined` for a new row, a group row, the header or a row still loading. */
  getKeyByRowIndex(rowIndex: number): unknown {
    const { model } = this;
    if (rowIndex < 0 || model.groupAt(rowIndex)) return undefined;
    const row = model.rowAt(rowIndex);
    if (row === undefined || model.isNew(model.rowIdAt(rowIndex))) return undefined;
    const adapter = model.data.source.adapter;
    return adapter.keys.hasKey(row) ? adapter.keyOf(row) : undefined;
  }

  /** The grid index of the row with this key while it is loaded (in-memory rows always are), otherwise -1. */
  getRowIndexByKey(key: unknown): number {
    const row = this.model.data.rowByKey(key);
    return row === undefined ? -1 : this.model.indexOfRow(row);
  }

  /** The row with this key: loaded, previously found, or requested from the data source. */
  byKey(key: unknown): Promise<T | undefined> {
    return this.model.data.source.byKey(key);
  }

  /**
   * The value displayed in a cell (its unsaved edit when there is one). With `value`, writes it as the
   * user would: into the row's draft, validated, and sent according to the save mode (in batch mode, on
   * `saveChanges()`).
   */
  cellValue(rowIndex: number, field: string, value?: unknown): unknown {
    const { model } = this;
    let row = rowIndex >= 0 ? model.rowAt(rowIndex) : undefined;
    let rowId = rowIndex >= 0 ? model.rowIdAt(rowIndex) : undefined;
    const col = model.columns.get(field);
    if (row === undefined || rowId === undefined || model.groupAt(rowIndex)) return undefined;
    if (arguments.length < 3) return model.value(rowId, row, col);
    // Written into the empty pinned row: a new row, among the new rows at once (the row being edited is another).
    if (model.isPinned(rowId)) {
      if (!this.fillPin()) return undefined;
      row = model.rowAt(rowIndex)!;
      rowId = model.rowIdAt(rowIndex)!;
    }
    model.writeCell(rowId, row, field, value, model.dataIndex(rowIndex));
    if (model.state.session !== rowId && model.saveMode !== 'batch' && model.hasPending(rowId) && model.validate(rowId) === null) void model.commit(rowId);
    model.syncPin();
    return value;
  }

  /**
   * Moves to the row with this key (its page in paged mode) and makes it the active row. Focus moves
   * with it only while the grid has focus. Resolves to whether the row was found among the loaded rows.
   */
  navigateToRow(key: unknown): Promise<boolean> {
    const i = this.getRowIndexByKey(key);
    if (i < 0) return Promise.resolve(false);
    const field = this.model.state.activeField;
    if (this.focusWithin) return Promise.resolve(this.navigate(i, field));
    if (!this.canMoveTo(i, field)) return Promise.resolve(false);
    this.setActive(i, field);
    this.body.reveal(i);
    this.syncTabStop();
    return Promise.resolve(true);
  }

  /** Moves the active cell and focus to a cell, as the arrow keys do (leaving an edited row saves it first). Returns whether it moved. */
  focusCell(rowIndex: number, field: string = this.model.state.activeField): boolean {
    return this.navigate(rowIndex, field);
  }

  /** Opens a cell's editor, as Enter does. Returns whether the move to it could start. */
  editCell(rowIndex: number, field: string): boolean {
    return this.navigate(rowIndex, field, { edit: true });
  }

  /**
   * Opens the editor of the first cell of a row the user can fill. With `editMode` `'form'` or `'popup'`,
   * opens its edit form.
   */
  editRow(rowIndex: number): boolean {
    const field = this.editableFields(rowIndex)[0];
    return field !== undefined && this.navigate(rowIndex, field, { edit: true });
  }

  /** `editRow` for the row with this key, while it is loaded. */
  editRowByKey(key: unknown): boolean {
    const i = this.getRowIndexByKey(key);
    return i >= 0 && this.editRow(i);
  }

  /**
   * Saves the current edit, as Save does: the edit form, otherwise the row being edited (according to
   * the save mode), and in batch mode every unsaved change (`saveChanges()`). Resolves to whether it
   * succeeded.
   */
  async saveEditData(): Promise<boolean> {
    const { model } = this;
    if (this.formEdit && !(await this.saveForm())) return false;
    if (model.saveMode === 'batch') return (await this.saveChanges()).failed === 0;
    if (!model.state.session && !this.editor) return true;
    return new Promise((resolve) => {
      this.leaveRowThen(
        () => resolve(true),
        () => resolve(false),
      );
    });
  }

  /**
   * Discards the current edit, as Cancel does: the edit form or the row being edited, and in batch mode
   * every unsaved change (`discardChanges()`).
   */
  cancelEditData() {
    const { model } = this;
    if (this.formEdit) {
      this.cancelForm(true);
      return;
    }
    if (model.saveMode === 'batch') {
      this.discardChanges();
      return;
    }
    const rec = model.edit(model.state.session ?? undefined);
    if (rec) this.cancelRow(rec.row);
    else this.closeEditor();
  }

  /**
   * Keeps the open editor's value and closes it. The row remains the edited row until it is left, and
   * in `'cell'` mode it is saved. In the edit form, keeps the value of every field. Returns `false` when
   * a value cannot be read.
   */
  closeEditCell(): boolean {
    if (this.formEdit) return this.formEdit.form.keepAll() === null;
    if (!this.editor) return true;
    const ok = this.commitEditor();
    if (ok) {
      this.focusActive(false);
      this.saveCell();
    }
    return ok;
  }

  /** Starts a group of programmatic changes. The rows are laid out once, at the last `endUpdate()`. */
  beginUpdate() {
    this.updates++;
  }

  endUpdate() {
    if (this.updates === 0 || --this.updates > 0 || !this.relayoutWaiting) return;
    this.relayoutWaiting = false;
    this.layOut();
  }

  /**
   * What `reState()` does here: the options given (the grid's, its parts', the columns') are read again, and
   * what shows the app's data is drawn again (`repaint()`). Nothing is loaded.
   */
  private readGivenAgain() {
    const { model } = this;
    for (const switches of this.givenHolders()) if (switches !== this.toolbarSwitches && switches !== this.exportSwitches) switches.touchAll();
    this.builderOptions.touch();
    this.model.summaries.reread();
    this.repaint();
  }

  /** Every set of options the grid was given: its own, its parts', each column's. */
  private givenHolders(): Switches<object>[] {
    const { model } = this;
    const own = [model.settings, model.details.options, model.adaptive.options, model.rowDrag.values, this.toolbarSwitches, this.formSwitches, this.popupSwitches, this.builderPopupSwitches, this.exportSwitches];
    return [...own, ...model.columns.features.values()] as unknown as Switches<object>[];
  }

  /**
   * The options given as functions (`actionsWidth: () => state.width`) are the developer's live values: followed here
   * together (a reactive source by itself, plain data on `reState()`); a value that changed touches its key, and the grid
   * tells it. Made again when the columns change, each column having its own.
   */
  private followGiven() {
    this.stopGiven?.();
    const holders = this.givenHolders();
    let before: Map<string, unknown>[] | null = null;
    this.stopGiven = follow(
      this,
      'givenFunctions',
      () => holders.map((holder) => holder.givenValues()),
      (now) => {
        const last = before;
        before = now;
        if (last) now.forEach((values, i) => holders[i].touchChanged(last[i], values));
      },
    );
  }

  /**
   * Redraws everything that displays your data, without loading: the rows, their details and adaptive
   * detail, the group rows and footers, the totals, the bars and their actions. Your data can be plain
   * or reactive, and the grid reads it as it is, so call this after changing it in place (or
   * `repaintRows(keys)` for some rows, and `refresh()` to reload).
   */
  repaint() {
    this.toolbarSwitches.touchAll();
    this.exportSwitches.touchAll();
    this.topBar.redraw();
    this.model.actionSets.refresh();
    if (untracked(() => this.model.summaries.showsTotal())) this.totalRow.redraw();
    this.body.repaint();
  }

  /** Redraws only the rows with these keys, with their details, after their data is changed in place. */
  repaintRows(keys: readonly unknown[]) {
    const adapter = this.model.data.source.adapter;
    this.body.repaintRows(new Set(givenList(keys).map((key) => adapter.keyString(key))));
  }

  /**
   * Re-reads the actions of every row and both bars, after a value read by the `actions` function or by
   * an action's `visible`, `disabled` or `text` is changed in place.
   */
  refreshActions() {
    this.model.actionSets.refresh();
  }

  /** The whole filter of the rows: the source's own, the filter row, the header filters and the search. Reactive. */
  getCombinedFilter(): data.FilterExpression | null {
    return this.model.filter;
  }

  // Columns at run time.

  /**
   * Adds a column at runtime, at `index` among the data columns (by default, last), with its width,
   * visibility and sticky side, or those in the saved layout. Its `groupIndex` groups the rows by it.
   * A band includes its columns, and a column with `ownerBand` is placed in that band. The layout and
   * the saved layout follow.
   */
  addColumn(column: GridColumnItem<T>, index?: number) {
    const { model } = this;
    const previous = model.columnFields();
    this.dropForm();
    for (const field of model.addColumn(column, index)) {
      this.placeColumn(field);
      this.watchColumn(model.columns.get(field));
    }
    model.keepLayout();
    model.events.tell(model.events.optionChanged, () => ({ name: 'columns', value: model.columnFields(), previous }));
  }

  /**
   * Removes a column with its sort, grouping and filter (without `…Changing` events). The layout follows. The unsaved
   * values entered in it stay if they are valid and are taken back if not.
   */
  deleteColumn(field: string) {
    const { model } = this;
    const cols = model.columns;
    if (!cols.defs.has(field) || cols.isInternal(field)) return;
    const previous = model.columnFields();
    this.dropForm();
    this.keepTyped(field);
    if (this.headerFilter.opened) this.headerFilter.close();
    if (this.menu.opened) this.menu.close();
    this.stopWatching(field);
    model.forgetColumn(field);
    const lost = this.removeCells(field);
    model.removeColumn(field);
    if (lost) this.focusActive(false);
    model.keepLayout();
    model.events.tell(model.events.optionChanged, () => ({ name: 'columns', value: model.columnFields(), previous }));
  }

  /** The number of data columns, including hidden ones. */
  columnCount(): number {
    return this.model.columnFields().length;
  }

  /**
   * The definitions of the currently displayed data columns, in display order, including those the
   * width hides (`adaptiveHiddenColumns`). Reactive.
   */
  getVisibleColumns(): GridColumn<T>[] {
    const cols = this.model.columns;
    return cols.listedData().map((field) => cols.get(field));
  }

  /**
   * Reads or writes an option of a column: its layout (`width`, `visible` or `hidden`, `flex`, `sticky`,
   * `visibleIndex` among the visible columns), sort (`sortOrder`, `sortIndex`), `groupIndex`, header
   * filter (`filterValues`, `filterType`), a feature switch (`sortable`, `resizable` …, as in
   * `columnSettings`) or any other field of its definition (`title`, `format`, `lookup`, `cell` …, which
   * redraws the column). Without a name, returns all of them. An object sets several at once.
   */
  columnOption(field: string): Record<string, unknown>;
  columnOption(field: string, name: ColumnOptionName): unknown;
  columnOption(field: string, name: ColumnOptionName, value: unknown): void;
  columnOption(field: string, options: Partial<Record<ColumnOptionName, unknown>>): void;
  columnOption(field: string, name?: ColumnOptionName | Partial<Record<ColumnOptionName, unknown>>, value?: unknown): unknown {
    const { model } = this;
    const cols = model.columns;
    if (cols.isBand(field)) return this.bandOption(field, name, value, arguments.length);
    const def = cols.get(field);
    if (cols.isInternal(field)) throw new Error(`[motifx-ui] DataGrid: "${field}" is the grid's own column`);
    const features = COLUMN_FEATURES as readonly string[];
    const read = (n: ColumnOptionName): unknown => {
      switch (n) {
        case 'width':
          return cols.width(field);
        case 'visible':
          return !cols.state.hidden[field];
        case 'hidden':
          return !!cols.state.hidden[field];
        case 'flex':
          return cols.state.flex[field] ?? 0;
        case 'sticky':
          return cols.state.sticky[field] ?? null;
        case 'visibleIndex':
          return cols.shownBeside(field).indexOf(field);
        case 'sortOrder':
          return model.state.sort.find((s) => s.field === field)?.dir ?? null;
        case 'sortIndex':
          return model.state.sort.findIndex((s) => s.field === field);
        case 'groupIndex':
          return model.groups.fields().indexOf(field);
        case 'filterValues':
          return model.filters.get(field)?.values;
        case 'filterType':
          return model.filters.get(field)?.filterType ?? 'include';
        case 'title':
          return cols.title(field);
        default:
          if (features.includes(n)) return cols.features.get(field)!.own(n as keyof ColumnFeatures) ?? model.settings.get(n as keyof ColumnFeatures);
          return (cols.get(field) as unknown as Record<string, unknown>)[n];
      }
    };
    if (name === undefined) {
      const names: ColumnOptionName[] = ['width', 'visible', 'flex', 'sticky', 'visibleIndex', 'sortOrder', 'sortIndex', 'groupIndex', 'filterValues', 'filterType', 'title', ...COLUMN_FEATURES];
      return { ...(def as unknown as Record<string, unknown>), ...Object.fromEntries(names.map((n) => [n, read(n)])) };
    }
    if (typeof name === 'object') {
      // The definition first, in one go; then the rest in the order given.
      const own = Object.entries(name).filter(([n]) => !COLUMN_STATE.has(n) && !features.includes(n));
      if (own.length) this.changeDefinition(field, Object.fromEntries(own));
      for (const [n, v] of Object.entries(name)) if (COLUMN_STATE.has(n) || features.includes(n)) this.columnOption(field, n as ColumnOptionName, v);
      return;
    }
    if (arguments.length < 3) return read(name);
    if (!COLUMN_STATE.has(name) && !features.includes(name)) {
      this.changeDefinition(field, { [name]: value });
      return;
    }
    const previous = read(name);
    switch (name) {
      case 'width':
        cols.resize(field, Number(value));
        break;
      case 'visible':
      case 'hidden':
        cols.setHidden(field, name === 'visible' ? !value : !!value);
        model.keepActiveFieldVisible();
        break;
      case 'flex':
        cols.setFlex(field, Number(value));
        break;
      case 'sticky':
        cols.setSticky(field, (value as 'start' | 'end' | null) ?? null);
        break;
      case 'visibleIndex': {
        const target = cols.shownBeside(field)[Number(value)];
        if (target !== undefined && cols.zoneOf(target) === cols.zoneOf(field)) cols.move(field, cols.siblings(field).indexOf(target));
        break;
      }
      case 'sortOrder':
      case 'sortIndex': {
        const sort = model.state.sort.map((s) => ({ ...s }));
        const at = sort.findIndex((s) => s.field === field);
        const dir = name === 'sortOrder' ? (value as 'asc' | 'desc' | null) : (sort[at]?.dir ?? 'asc');
        if (at >= 0) sort.splice(at, 1);
        const to = name === 'sortIndex' ? Number(value) : at;
        if (dir && !(name === 'sortIndex' && to < 0)) sort.splice(to < 0 ? sort.length : Math.min(to, sort.length), 0, { field, dir });
        model.setSort(sort);
        break;
      }
      case 'groupIndex':
        if (typeof value === 'number' && value >= 0) model.groupBy(field, value);
        else model.ungroup(field);
        break;
      case 'filterValues':
        model.setFilterValues(field, (value as readonly unknown[] | null | undefined) ?? undefined, model.filters.get(field)?.filterType);
        break;
      case 'filterType':
        model.setFilterValues(field, model.filters.get(field)?.values, value === 'exclude' ? 'exclude' : 'include');
        break;
      default:
        (this.columnSettings(field) as Record<string, unknown>)[name] = value;
        return;
    }
    model.keepLayout();
    model.events.tell(model.events.optionChanged, () => ({ name, field, value: read(name), previous }));
  }

  /** `columnOption` of a band: `visible` / `hidden`, `sticky`, `visibleIndex` among the columns and bands beside it, `title`, its feature switches. */
  private bandOption(id: string, name: ColumnOptionName | Partial<Record<ColumnOptionName, unknown>> | undefined, value: unknown, given: number): unknown {
    const { model } = this;
    const cols = model.columns;
    const features = COLUMN_FEATURES as readonly string[];
    const def = cols.bands.get(id)!.def as unknown as Record<string, unknown>;
    const read = (n: string): unknown => {
      switch (n) {
        case 'visible':
          return !cols.state.hidden[id];
        case 'hidden':
          return !!cols.state.hidden[id];
        case 'sticky':
          return cols.sideOf(id);
        case 'visibleIndex':
          return cols.shownBeside(id).indexOf(id);
        case 'title':
          return cols.title(id);
        default:
          return features.includes(n) ? (cols.features.get(id)!.own(n as keyof ColumnFeatures) ?? model.settings.get(n as keyof ColumnFeatures)) : def[n];
      }
    };
    if (name === undefined) return { ...def, ...Object.fromEntries(['visible', 'sticky', 'visibleIndex', 'title', 'movable', 'hideable', 'pinnable', 'menu'].map((n) => [n, read(n)])) };
    if (typeof name === 'object') {
      for (const [n, v] of Object.entries(name)) this.bandOption(id, n as ColumnOptionName, v, 3);
      return;
    }
    if (given < 3) return read(name);
    const previous = read(name);
    switch (name) {
      case 'visible':
      case 'hidden':
        cols.setHidden(id, name === 'visible' ? !value : !!value);
        model.keepActiveFieldVisible();
        break;
      case 'sticky':
        cols.setSticky(id, (value as 'start' | 'end' | null) ?? null);
        break;
      case 'visibleIndex': {
        const target = cols.shownBeside(id)[Number(value)];
        if (target !== undefined && cols.zoneOf(target) === cols.zoneOf(id)) cols.move(id, cols.siblings(id).indexOf(target));
        break;
      }
      default:
        if (!features.includes(name)) throw new Error(`[motifx-ui] DataGrid: a band has no option "${name}"`);
        (this.columnSettings(id) as Record<string, unknown>)[name] = value;
        return;
    }
    model.keepLayout();
    model.events.tell(model.events.optionChanged, () => ({ name, field: id, value: read(name), previous }));
  }

  /** Other fields of a column's definition: the column is recreated with them, its layout, sort and filter kept. */
  private changeDefinition(field: string, change: Record<string, unknown>) {
    const { model } = this;
    const cols = model.columns;
    if ('field' in change && change.field !== field) throw new Error(`[motifx-ui] DataGrid: the field of column "${field}" cannot change`);
    const before = cols.get(field) as unknown as Record<string, unknown>;
    const previous = Object.fromEntries(Object.keys(change).map((n) => [n, n === 'title' ? cols.title(field) : before[n]]));
    this.dropForm();
    if (this.editTarget?.field === field) this.closeEditor();
    const next = { ...before, ...change } as unknown as GridColumn<T>;
    cols.replace(next);
    // Only the title is followed where it shows; anything else makes the column's cells again.
    if (Object.keys(change).some((n) => n !== 'title')) {
      // Focus in a filter editor goes to the new one in its place, for the typing to go on.
      const inFilter = this.filterRow.focusedPart(field);
      const lost = this.removeCells(field);
      this.placeColumn(field);
      if (lost) this.focusActive(false);
      if (lost && inFilter !== null) this.filterRow.refocus(field, inFilter);
      if (cols.state.width[field] !== undefined) cols.state.width[field] = cols.clampWidth(field, cols.state.width[field]);
      if (Object.keys(change).some((n) => COLUMN_DATA.has(n))) model.columnReadChanged(field);
      if (Object.keys(change).some((n) => COLUMN_CHECKS.has(n))) model.checkAgain(field);
      this.body.repaint();
    }
    this.stopWatching(field);
    this.watchColumn(next);
    for (const n of Object.keys(change)) model.events.tell(model.events.optionChanged, () => ({ name: n, field, value: n === 'title' ? cols.title(field) : change[n], previous: previous[n] }));
  }

  /** A column's cells in every row, header and bar. */
  private placeColumn(field: string) {
    this.header.addColumn(field);
    this.filterRow.addColumn(field);
    this.body.addColumn(field);
    this.totalRow.addColumn(field);
  }

  /** Takes a column's cells out. Whether focus went with the active cell: the caller gives it to the one active then. */
  private removeCells(field: string): boolean {
    const active = this.tabbable && !this.tabbable.isDisposed && holdsFocus(this.tabbable) ? this.tabbable : null;
    this.header.removeColumn(field);
    this.filterRow.removeColumn(field);
    this.body.removeColumn(field);
    this.totalRow.removeColumn(field);
    return !!active && !holdsFocus(active);
  }

  /**
   * Follows a column's own functions: a new `groupIndex` moves the column in the grouping, none
   * ungroups it; new `filterValues` or `filterType` filter it again.
   */
  private watchColumn(col: GridColumn<T>) {
    const { model } = this;
    const stops: (() => void)[] = [];
    // The first value is the one the column was added with; a later one that is the same changes nothing, so a
    // `reState()` keeps what the user did since.
    const watch = <V,>(name: string, get: () => V, apply: (value: V) => void, same: (a: V, b: V) => boolean = Object.is) => {
      let first = true;
      let last: V;
      stops.push(
        follow(this, name, get, (value) => {
          if (!first && same(value, last)) return;
          const was = first;
          first = false;
          last = value;
          if (!was) apply(value);
        }),
      );
    };
    const index = col.groupIndex;
    if (typeof index === 'function') {
      watch('groupIndex', index, (at) => {
        if (typeof at === 'number' && at >= 0) model.groupBy(col.field, at);
        else model.ungroup(col.field);
      });
    }
    if (typeof col.filterValues === 'function' || typeof col.filterType === 'function') {
      watch(
        'filterValues',
        () => {
          const values = readField(col, 'filterValues');
          return { values: values ? givenList(values) : undefined, type: readField(col, 'filterType') };
        },
        ({ values, type }) => model.setFilterValues(col.field, values, type),
        (a, b) => a.type === b.type && sameList(a.values, b.values),
      );
    }
    // What the column shows, given as functions (its title, …): read again when they read otherwise, and told.
    const shown = COLUMN_LOOK.filter((key) => typeof col[key] === 'function');
    if (shown.length) watch('columnLook', () => shown.map((key) => readField(col, key)), () => model.notices.tell('columns'), sameList);
    if (stops.length) this.columnWatches.set(col.field, stops);
  }

  private stopWatching(field: string) {
    for (const stop of this.columnWatches.get(field) ?? []) stop();
    this.columnWatches.delete(field);
  }

  /** What the user set up: the layout (columns, sort, grouping), filters, search text, page and page size, selection and active row. */
  state(): GridStateValue;
  /** Restores a state. Omitted parts are not changed. */
  state(value: Partial<GridStateValue>): void;
  state(value?: Partial<GridStateValue>): GridStateValue | void {
    if (value === undefined) {
      return {
        ...this.layout,
        filters: this.filters,
        filterValue: this.filterValue,
        filterEnabled: this.filterEnabled,
        searchText: this.searchText,
        page: this.page,
        pageSize: this.pageSize(),
        selectedKeys: this.selectedKeys,
        focusedRowKey: this.focusedRowKey,
      };
    }
    if (value.columns) this.layout = { columns: value.columns, sort: value.sort ?? this.sort, group: value.group };
    else {
      if (value.sort) this.sort = value.sort;
      if (value.group) this.group = value.group;
    }
    if (value.filters) this.filters = value.filters;
    if (value.filterValue !== undefined) this.filterValue = value.filterValue;
    if (value.filterEnabled !== undefined) this.filterEnabled = value.filterEnabled;
    if (value.searchText !== undefined) this.searchByText(value.searchText);
    if (value.selectedKeys) this.selectedKeys = value.selectedKeys;
    if (value.pageSize !== undefined) this.pageSize(value.pageSize);
    if (value.page !== undefined) this.page = value.page;
    if (value.focusedRowKey !== undefined) void this.navigateToRow(value.focusedRowKey);
  }

  // Actions.

  /** The built-in actions, to include in `actions` or to call: `grid.actions.remove`. */
  get actions(): GridBuiltInActions<T> {
    return this.builtIns;
  }

  /**
   * The rows the toolbar and bottom bar actions currently act on (`actionsTarget`): the selected rows
   * or the active row. Empty when there are none, and for a selection whose rows are not loaded (read
   * `selection` in that case). Reactive.
   */
  get actionTargets(): T[] {
    const target = this.model.actionSets.target();
    return target.kind === 'rows' ? [...target.rows] : [];
  }

  /** The actions the toolbar and the bottom bar currently show for those rows. Reactive. */
  get barActions(): GridBarAction<T>[] {
    const sets = this.model.actionSets;
    return (['toolbar', 'bottom'] as const).flatMap((location) =>
      sets.barEntries(location).map((e) => ({ action: e.action, location, text: e.text, count: e.count, disabled: e.disabled, rows: e.items.map((it) => it.row) })),
    );
  }

  /**
   * Runs an action programmatically, as a click does, on `rows` or on the rows the bars currently act
   * on. Rows share an action by its `id`, and it runs only where it is visible and enabled for them.
   * Resolves to the outcome, or `null` when the action is not available or `onActionRunning` canceled it.
   */
  runAction(id: string, rows?: readonly T[]): Promise<GridActionRanEventArgs<T> | null> {
    const sets = this.model.actionSets;
    const target: ActionTarget<T> = rows ? (rows.length ? { kind: 'rows', rows: [...rows], from: 'focused' } : { kind: 'none' }) : sets.target();
    const entry = untracked(() => sets.entries(target, () => true).find((e) => e.action.id === id));
    return entry ? this.startEntry(entry, 'code') : Promise.resolve(null);
  }

  /** Stops the action running on several rows. Rows not yet started are skipped. */
  stopAction() {
    this.runner.stop();
  }

  /**
   * Occurs before an action runs (in a row, a bar, a row's menu or programmatically). Set
   * `e.cancel = true` to prevent it.
   */
  get onActionRunning(): MotifEvent<GridActionRunningEventArgs<T>> {
    return this.on(this.model.events.actionRunning);
  }

  /** Occurs after an action runs, and reports how many rows succeeded or failed and whether it was stopped. */
  get onActionRan(): MotifEvent<GridActionRanEventArgs<T>> {
    return this.on(this.model.events.actionRan);
  }

  // Selection.

  /** The selection as a state: rows one by one, or every row of a filter except some. Reactive. */
  get selection(): GridSelection {
    return this.model.selection.snapshot();
  }

  /** Occurs whenever the selection changes. */
  get onSelectionChanged(): MotifEvent<GridSelectionChangedEventArgs> {
    return this.on(this.model.events.selectionChanged);
  }

  /** Occurs before the selection changes, by the user or programmatically. Set `e.cancel = true` to keep it. */
  get onSelectionChanging(): MotifEvent<GridSelectionChangingEventArgs> {
    return this.on(this.model.events.selectionChanging);
  }

  /** The number of selected rows. With "all" selected, the total of the filter minus the rows removed. Reactive. */
  get selectedCount(): number {
    return this.model.selection.count(this.model.dataTotal);
  }

  /**
   * The keys of the selected rows. With "all" selected over data that loads in parts, only the loaded
   * rows are known, so read `selection` for the whole state. Assign to select exactly these rows.
   */
  get selectedKeys(): unknown[] {
    const sel = this.model.selection;
    if (!sel.all) return sel.snapshot().keys;
    return this.loadedRows()
      .filter((row) => sel.isSelected(this.model.selectId(row)))
      .map((row) => this.model.data.source.adapter.keyOf(row));
  }
  set selectedKeys(keys: readonly unknown[]) {
    const adapter = this.model.data.source.adapter;
    this.model.selection.replace(keys.map((key) => [adapter.keyString(key), key]));
  }

  /** The selected rows that are loaded (all of them for in-memory rows). */
  get selectedRows(): T[] {
    const { model } = this;
    const sel = model.selection;
    if (sel.all) return this.loadedRows().filter((row) => sel.isSelected(model.selectId(row)));
    const out: T[] = [];
    for (const key of sel.snapshot().keys) {
      const row = model.data.rowByKey(key);
      if (row !== undefined) out.push(row);
    }
    return out;
  }

  /**
   * The selection as a data layer filter, for server operations: the selected keys, or the filter of
   * "all" without the rows removed. `undefined` when nothing is selected or the key is not a single
   * field.
   */
  get selectionFilter(): data.FilterExpression | null | undefined {
    const sel = this.selection;
    const fields = this.model.data.source.adapter.keys.fields;
    if (!fields || fields.length !== 1) return undefined;
    const key = fields[0];
    if (sel.all) return data.and(sel.filter, sel.except.length ? data.not(data.where(key, 'in', sel.except)) : null);
    return sel.keys.length ? data.where(key, 'in', sel.keys) : undefined;
  }

  isSelected(row: T): boolean {
    return this.model.selection.isSelected(this.model.selectId(row));
  }

  /** Selects a row. With `add`, keeps the rows already selected (multiple selection). */
  selectRow(row: T, add = false) {
    const id = this.model.selectId(row);
    if (id === undefined || this.model.settings.get('selection') === 'none') return;
    const key = this.model.data.source.adapter.keyOf(row);
    if (add && this.model.settings.get('selection') === 'multiple') this.model.selection.set(id, key, true);
    else this.model.selection.only(id, key, this.model.indexOfRow(row));
  }

  deselectRow(row: T) {
    const id = this.model.selectId(row);
    if (id !== undefined) this.model.selection.set(id, this.model.data.source.adapter.keyOf(row), false);
  }

  /** Selects every row of the current filter (multiple selection), loaded or not, whatever `settings.selectAllScope` is. */
  selectAll() {
    if (this.model.settings.get('selection') === 'multiple') this.model.selection.selectAll(this.model.filter);
  }

  clearSelection() {
    this.model.selection.clear();
  }

  // Cell ranges.

  /**
   * The cell ranges (`settings.cellSelection`), each from the cell where it started to its far corner,
   * by row key and field. Reactive. Assign to set them (`[]` clears them). A range whose corner matches
   * no row or column is omitted.
   */
  get cellRanges(): GridCellRange[] {
    void this.model.cellRanges.state.version;
    return this.model.cellRanges.toPublic();
  }
  set cellRanges(ranges: readonly GridCellRange[]) {
    const r = this.model.cellRanges;
    const list = ranges.map((range) => r.fromPublic(range)).filter((e) => e !== null);
    r.set(this.model.settings.get('cellSelection') === 'single' ? list.slice(-1) : list);
  }

  /** Occurs before the cell ranges change, by the user or programmatically. Set `e.cancel = true` to keep them. */
  get onCellSelectionChanging(): MotifEvent<GridCellSelectionChangingEventArgs> {
    return this.on(this.model.events.cellSelectionChanging);
  }

  /** Occurs whenever the cell ranges change. `e.byDrag` is `true` while one is drawn with the pointer. */
  get onCellSelectionChanged(): MotifEvent<GridCellSelectionChangedEventArgs> {
    return this.on(this.model.events.cellSelectionChanged);
  }

  /**
   * Selects the cells from `from` to `to` (one cell when it is omitted), in place of the current ranges
   * or after them (`add`, with `cellSelection: 'multiple'`). Returns whether the range is displayed.
   */
  selectCells(from: GridCellPoint, to: GridCellPoint = from, add = false): boolean {
    const { model } = this;
    const mode = model.settings.get('cellSelection');
    if (mode === 'none') return false;
    const entry = model.cellRanges.fromPublic({ from, to });
    if (!entry) return false;
    return model.cellRanges.set(add && mode === 'multiple' ? [...model.cellRanges.entries, entry] : [entry]);
  }

  clearCellSelection() {
    this.model.cellRanges.clear();
  }

  /**
   * The selected cells of the loaded rows, each once, row by row in the grid's order, with their values
   * (including unsaved edits).
   */
  getSelectedCellValues(): GridCellValue<T>[] {
    const { model } = this;
    const out: GridCellValue<T>[] = [];
    model.cellRanges.forEachRow((rowIndex, fields) => {
      const row = model.rowAt(rowIndex);
      const rowId = model.rowIdAt(rowIndex);
      if (row === undefined || rowId === undefined) return;
      const key = this.getKeyByRowIndex(rowIndex);
      for (const field of fields) out.push({ rowIndex, key, field, value: model.value(rowId, row, model.columns.get(field)), row });
    });
    return out;
  }

  /**
   * The count, sum, average, minimum and maximum of the selected cells (loaded rows only), as in a
   * spreadsheet's status bar. Reactive.
   */
  get cellSelectionSummary(): GridCellSummary {
    void this.model.cellRanges.state.version;
    void this.model.state.edits;
    void this.model.state.version;
    return untracked(() => this.summarizeCells().summary);
  }

  // Filters.

  /** The filters by field (filter row and header filter). Assign to replace them, and `{}` clears them. */
  get filters(): GridFilters {
    return this.model.filters.toFilters();
  }
  set filters(filters: GridFilters) {
    this.model.filters.replace(filters);
  }

  /** The whole filter of the rows, in data layer form: the source's own and the grid's. Reactive. */
  get filter(): data.FilterExpression | null {
    return this.model.filter;
  }

  /**
   * Removes every filter, including the filter row, the header filters, the filter value and the search
   * text. The conditions selected in the filter row are not affected.
   */
  clearFilters() {
    this.model.filters.clearAll();
    if (this.model.search.state.text) this.model.search.setText('');
  }

  /**
   * The filter value, in data layer form: the filter builder's conditions and, with
   * `settings.filterSyncEnabled`, those of the filter row and header filters. Reactive. With sync,
   * assigning distributes the conditions those can display to them. A function is tracked.
   */
  get filterValue(): data.FilterExpression | null {
    return this.model.filters.filterValue();
  }
  set filterValue(value: Bind<data.FilterExpression | null>) {
    this.stopFilterValueBinding?.();
    this.stopFilterValueBinding = null;
    if (typeof value !== 'function') {
      untracked(() => this.takeFilterValue(value));
      return;
    }
    this.stopFilterValueBinding = follow(this, 'filterValue', value, (next) => this.takeFilterValue(next));
  }

  /** Indicates whether the filter value applies (the filter panel's check box). Reactive. A function is tracked. */
  get filterEnabled(): boolean {
    return this.model.filters.enabled;
  }
  set filterEnabled(value: Bind<boolean>) {
    this.stopFilterEnabledBinding?.();
    this.stopFilterEnabledBinding = null;
    if (typeof value !== 'function') {
      this.model.filters.enabled = value !== false;
      return;
    }
    this.stopFilterEnabledBinding = follow(
      this,
      'filterEnabled',
      () => value() !== false,
      (on) => on !== this.model.filters.enabled && (this.model.filters.enabled = on),
    );
  }

  /**
   * The filter value as the filter panel displays it: `[City] Equals 'Ankara' And …`, with the columns'
   * titles and text. Reactive.
   */
  get filterText(): string {
    const { model } = this;
    void this.lookupTexts.n;
    const value = model.filters.filterValue();
    if (!value) return '';
    const customOperations = this.builderWindow.customOperations();
    const text = filterText(value, { fields: builderFields(model, customOperations), customOperations, texts: model.texts, locale: model.formatter.locale });
    return this.props.filterPanelText ? this.props.filterPanelText({ text, filterValue: value }) : text;
  }

  /** The live filter builder the filter panel opens: `grid.filterBuilder.maxGroupLevel = 1`. A function is tracked. */
  get filterBuilder(): GridFilterBuilderOptions {
    return this.builderOptions.view;
  }

  /** The live window the filter builder opens in: `grid.filterBuilderPopup.width = '50rem'`. A function is tracked. */
  get filterBuilderPopup(): GridFilterBuilderPopup {
    return this.builderPopupSwitches.view as GridFilterBuilderPopup;
  }

  /** Opens the filter builder on the filter value. Returns `false` when `onFilterBuilderOpening` kept it closed. */
  openFilterBuilder(): boolean {
    return untracked(() => this.builderWindow.open());
  }

  /**
   * Closes the filter builder's window. With `apply`, acts as OK. Returns `false` when it is not open or
   * `onFilterBuilderClosing` kept it open.
   */
  closeFilterBuilder(apply = false): boolean {
    return untracked(() => this.builderWindow.close(apply));
  }

  /** The filter builder while its window is open. */
  get filterBuilderInstance(): FilterBuilder | null {
    return this.builderWindow.builder;
  }

  /**
   * Removes the filter value (the panel's Clear) and, with sync, the filters of the filter row and
   * header filters. The search is not affected.
   */
  clearFilterValue() {
    untracked(() => this.model.filters.clearValue());
  }

  /** Occurs before the filter builder opens. Set `e.cancel = true` to keep it closed. */
  get onFilterBuilderOpening(): MotifEvent<GridFilterBuilderOpeningEventArgs> {
    return this.on(this.model.events.filterBuilderOpening);
  }
  get onFilterBuilderOpened(): MotifEvent<GridFilterBuilderOpenedEventArgs> {
    return this.on(this.model.events.filterBuilderOpened);
  }
  /** Occurs before the filter builder closes, with OK (`e.apply`) or not. Set `e.cancel = true` to keep it open. */
  get onFilterBuilderClosing(): MotifEvent<GridFilterBuilderClosingEventArgs> {
    return this.on(this.model.events.filterBuilderClosing);
  }
  get onFilterBuilderClosed(): MotifEvent<GridFilterBuilderClosedEventArgs> {
    return this.on(this.model.events.filterBuilderClosed);
  }

  private takeFilterValue(value: data.FilterExpression | null | undefined) {
    const filters = this.model.filters;
    if (JSON.stringify(value ?? null) === JSON.stringify(filters.filterValue())) return;
    filters.setFilterValue(value ?? null);
  }

  // Search.

  /**
   * The search panel's text. The displayed rows contain it in a searchable column. Reactive. Assigning
   * searches immediately, and a function is tracked.
   */
  get searchText(): string {
    return this.model.search.state.text;
  }
  set searchText(text: Bind<string>) {
    this.stopSearchBinding?.();
    this.stopSearchBinding = null;
    if (typeof text !== 'function') {
      this.searchByText(text);
      return;
    }
    this.stopSearchBinding = follow(
      this,
      'searchText',
      () => text() ?? '',
      (value) => value !== this.model.search.state.text && this.searchByText(value),
    );
  }

  /** Searches for text immediately, as the search panel does after a typing pause. `''` stops searching. */
  searchByText(text: string) {
    this.model.search.setText(text ?? '');
  }

  /** Occurs when the search text changes, typed in the search box or set programmatically. */
  get onSearchTextChanged(): MotifEvent<GridSearchTextChangedEventArgs> {
    return this.on(this.model.events.searchTextChanged);
  }

  /** Occurs before the search text changes. Set `e.cancel = true` to keep the previous text. */
  get onSearchTextChanging(): MotifEvent<GridSearchTextChangingEventArgs> {
    return this.on(this.model.events.searchTextChanging);
  }

  /** Opens the column list (show and hide), below the toolbar's column button when it is visible. */
  showColumnChooser() {
    const bar = this.topBar.bar;
    const button = this.topBar.controlOf('columnChooserButton');
    const shown = button instanceof Control && !bar.overflowed.includes(button) && isRendered(button);
    const anchor = shown ? button : this.headPart;
    this.menu.openColumns(anchor ?? this);
  }

  // Grouping.

  /**
   * The grouped columns, in order, with the order of their groups: `[{ field: 'city', dir: 'asc' }]`.
   * Assign to group the rows by them (`[]` ungroups). A newly grouped column leaves the sort.
   */
  get group(): data.GroupItem[] {
    return this.model.groups.items.map((g) => ({ ...g }));
  }
  set group(items: data.GroupItem[]) {
    this.model.setGroup(items ?? []);
  }

  /** Removes all grouping. */
  clearGrouping() {
    this.model.setGroup([]);
  }

  /** Groups by a column at a position among the grouped columns (by default, last). A grouped column moves there. */
  groupBy(field: string, index?: number, dir?: 'asc' | 'desc') {
    this.model.columns.get(field);
    this.model.setGroup(this.model.groups.withField(field, index ?? Number.MAX_SAFE_INTEGER, dir));
  }

  /** Removes one column from the grouping. */
  ungroup(field: string) {
    this.model.ungroup(field);
  }

  /** Sets the order of a grouped column's groups. */
  setGroupOrder(field: string, dir: 'asc' | 'desc') {
    if (this.model.groups.isGrouped(field) && this.model.groups.dirOf(field) !== dir) this.model.toggleGroupOrder(field, false);
  }

  /** Occurs before the grouping changes, by the user or programmatically. Set `e.cancel = true` to keep it. */
  get onGroupingChanging(): MotifEvent<GridGroupingChangingEventArgs> {
    return this.on(this.model.events.groupingChanging);
  }

  /** Occurs after the grouping changes. */
  get onGroupingChanged(): MotifEvent<GridGroupingChangedEventArgs> {
    return this.on(this.model.events.groupingChanged);
  }

  /** Occurs before a dropped header or chip changes the grouping. Set `e.cancel = true` to cancel the drop. */
  get onGroupDropping(): MotifEvent<GridGroupDroppingEventArgs> {
    return this.on(this.model.events.groupDropping);
  }

  /** Expands every group of a level (0 is the top level), or of every level. */
  expandAll(level?: number) {
    this.model.setAllExpanded(true, level);
  }

  /** Collapses every group of a level (0 is the top level), or of every level. */
  collapseAll(level?: number) {
    this.model.setAllExpanded(false, level);
  }

  /**
   * How a subclass whose rows are a tree reads them (`TreeList`); `null` for plain rows. Called once, from the
   * constructor, before the subclass's own fields exist: it reads only the props.
   */
  protected treeSetup(_props: DataGridProps<T>): GridTreeSetup<T> | null {
    return null;
  }

  /** A tree: the node of the row with this key, among the rows held; `null` when it is not there. */
  protected treeNodeOfKey(key: unknown): TreeNode | null {
    return this.model.treeNodeOfKey(key);
  }

  /** A tree: the row of a node. */
  protected rowOfTreeNode(node: TreeNode): T | undefined {
    return this.model.rowOfTreeNode(node);
  }

  /** A tree: whether a row opens: it has rows below it, or they are still to load and may be there. */
  protected treeNodeCanOpen(node: TreeNode): boolean {
    return this.model.treeCanOpen(node);
  }

  /** A text of the grid's, in its language. */
  protected uiText(key: keyof UiStrings): string {
    return this.model.text(key);
  }

  /** Says a text of the grid's to assistive technology. */
  protected announceText(key: keyof UiStrings) {
    this.model.announce(this.model.text(key));
  }

  /** A tree: the keys of the selected rows (`TreeList.getSelectedRowKeys`). */
  protected treeSelectedKeys(mode: 'all' | 'leavesOnly' | 'excludeRecursive'): unknown[] {
    return this.model.treeSelectedKeys(mode);
  }

  /** A tree: the key of a row, as the data names it. */
  protected treeRowKey(row: T): unknown {
    return this.model.data.source.adapter.keyOf(row);
  }

  /** A tree: whether the rows below the row with this key show. */
  protected isTreeRowOpen(key: unknown): boolean {
    const node = this.model.treeNodeOfKey(key);
    return !!node && this.model.treeCanOpen(node) && this.model.treeShownOpen(node);
  }

  /** A tree: opens or closes the rows below the row with this key, telling it before and after. Returns whether it changed. */
  protected setTreeRowOpen(key: unknown, open: boolean): boolean {
    const node = this.model.treeNodeOfKey(key);
    return !!node && this.toggleTreeNode(node, open);
  }

  /** A tree: opens or closes every row. */
  protected setTreeAllOpen(open: boolean) {
    if (!this.model.tree) return;
    this.model.setTreeAll(open);
    this.treeToggled();
  }

  /** A tree: the keys of the open rows that have rows below them. */
  protected treeOpenKeys(): unknown[] {
    return this.model.treeOpenKeys();
  }

  /** A tree: opens the rows with these keys, and closes every other one. */
  protected setTreeOpenKeys(keys: readonly unknown[]) {
    if (!this.model.tree) return;
    this.model.setTreeOpenKeys(keys);
  }

  /** A tree: rows were opened or closed by the user or by code (`TreeList` keeps `expandedKeys` in step). */
  protected treeToggled(): void {}

  /** A tree: its node summaries changed (`nodeSummary`); the cells work them out again. */
  protected treeSummariesChanged() {
    this.model.treeSummaries?.changed();
  }

  /** A tree: puts back the open rows `layoutKey` kept. Returns whether there were any. */
  protected restoreKeptTree(): boolean {
    return this.model.restoreKeptTree();
  }

  /**
   * A tree read on demand, after its rows were read: the rows that are open (`expandedKeys`, a kept layout) and show,
   * whose rows below are still to load, load them; the rows below those load when they have come.
   */
  private loadOpenRows() {
    const { model } = this;
    const tree = model.tree;
    const view = model.data.treeView();
    if (!tree || !view || this.isDisposed) return;
    untracked(() => {
      const shows = (node: TreeNode) => {
        for (let p = node.parent; p; p = p.parent) if (!model.treeShownOpen(p)) return false;
        return true;
      };
      for (const node of view.nodes) {
        if (!tree.isOpen(node.id) || !model.treeNeedsLoad(node) || !model.treeCanOpen(node) || tree.isLoading(node.id) || tree.failure(node.id) !== undefined || !shows(node)) continue;
        const row = model.rowOfTreeNode(node);
        if (row !== undefined) void this.loadTreeNode(node, row, model.data.source.adapter.keyOf(row), false);
      }
    });
  }

  /** A tree: opens or closes the rows below a row, telling it before (it can be canceled) and after. */
  private toggleTreeNode(node: TreeNode, open: boolean): boolean {
    const { model } = this;
    const row = model.rowOfTreeNode(node);
    if (row === undefined || !model.treeCanOpen(node) || model.treeShownOpen(node) === open || model.tree!.isLoading(node.id)) return false;
    const key = model.data.source.adapter.keyOf(row);
    const ev = model.events;
    const e: GridRowExpandingEventArgs = { kind: 'node', key, row, cancel: false };
    (open ? ev.rowExpanding : ev.rowCollapsing).fire(e);
    if (e.cancel) return false;
    if (open && model.treeNeedsLoad(node)) {
      void this.loadTreeNode(node, row, key);
      return true;
    }
    if (!model.setTreeOpen(node, open)) return false;
    this.treeToggled();
    (open ? ev.rowExpanded : ev.rowCollapsed).fire({ kind: 'node', key, row });
    return true;
  }

  /**
   * A tree: loads the rows below a row that opens, showing it open and busy meanwhile; then they show and `onRowExpanded`
   * comes (`told`; not for a row that was open already). A failure closes the row again, marks it and says so (`onDataErrorOccurred`); opening it again tries again.
   */
  private async loadTreeNode(node: TreeNode, row: T, key: unknown, told = true) {
    const { model } = this;
    const tree = model.tree!;
    const lazy = model.treeLazy!;
    const id = node.id;
    tree.startLoad(id);
    model.setTreeOpen(node, true);
    let rows: readonly T[];
    try {
      rows = (await lazy.load(row)) ?? [];
    } catch (error) {
      if (this.isDisposed) return;
      tree.endLoad(id, error ?? 'failed');
      const now = model.treeNodeOfKey(key);
      if (now) model.setTreeOpen(now, false);
      model.announce(model.text('loadFailed'));
      model.events.tell(model.events.dataErrorOccurred, () => ({ error: data.DataError.from(error, 'load'), operation: 'load' as const, row }));
      return;
    }
    if (this.isDisposed) return;
    lazy.add(row, rows);
    tree.endLoad(id);
    await model.data.source.reload();
    if (this.isDisposed) return;
    // Rows that load below a selected row are selected too (recursive selection).
    const now = model.treeNodeOfKey(key);
    if (now && model.treeSelectsRecursive() && untracked(() => model.selection.isSelected(now.id))) {
      const adapter = model.data.source.adapter;
      const below = now.children.flatMap((c) => {
        const r = model.rowOfTreeNode(c);
        return r === undefined ? [] : [[c.id, adapter.keyOf(r)] as [string, unknown]];
      });
      model.selection.setRows(below, true);
    }
    this.treeToggled();
    if (told) model.events.rowExpanded.fire({ kind: 'node', key, row });
  }

  /**
   * A tree: moves a row below `parent` (`undefined`: a root), before `before`, a row beside it there (`undefined`: last),
   * with `onRowReordering` and `onRowReordered`. Resolves to whether it moved.
   */
  protected moveTreeRow(row: T, parent: T | undefined, before: T | undefined): Promise<boolean> {
    return this.treeMoves?.moveTo(row, parent, before) ?? Promise.resolve(false);
  }

  /** A tree: the events of its row moves (`TreeList`'s `onRowReordering` and `onRowReordered`). */
  protected get treeMoveEvents() {
    const ev = this.model.events;
    return { reordering: this.on(ev.rowReordering), reordered: this.on(ev.rowReordered) };
  }

  /** A tree: its roots, in order. */
  protected treeRoots(): readonly TreeNode[] {
    return this.model.data.treeView()?.roots ?? [];
  }

  /** A tree: reads the rows again (how they show when filtered changed). */
  protected refreshTreeRows() {
    this.model.data.refresh();
  }

  /** Whether a filter or the search leaves rows out. Reactive. */
  protected get rowsFiltered(): boolean {
    return this.model.isFiltered();
  }

  /** A tree: drops every row that loaded on demand, the roots too, and reads them again. */
  protected reloadTree() {
    const lazy = this.model.treeLazy;
    if (!lazy) return;
    lazy.clear();
    this.model.tree!.forgetLoaded();
    this.model.data.refresh();
  }

  /**
   * Keys on a tree's row. In the tree column, Right opens a closed row, or goes to the first row below it when it is
   * open, and Left closes an open row, or goes to the row above it; anywhere else (and on a row with nothing to open)
   * they move as on any cell. `*` opens the row and every row beside it.
   */
  private onTreeKey(e: KeyboardEvent, row: number, field: string): boolean {
    const { model } = this;
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    const node = model.treeNodeAt(row);
    if (!node) return false;
    if (e.key === '*') {
      e.preventDefault();
      const siblings = node.parent ? node.parent.children : (model.data.treeView()?.roots ?? []);
      for (const sibling of siblings) this.toggleTreeNode(sibling, true);
      return true;
    }
    if (e.shiftKey || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') || field !== model.treeField()) return false;
    const forward = (e.key === 'ArrowRight') !== isRtl(this);
    const can = model.treeCanOpen(node);
    const open = can && model.treeShownOpen(node);
    if (forward && can && !open) this.toggleTreeNode(node, true);
    else if (forward && open) this.navigate(model.stepRow(row, 1), field);
    else if (!forward && open) this.toggleTreeNode(node, false);
    else if (!forward && node.parent) {
      const above = model.indexOfTreeNode(node.parent);
      if (above >= 0) this.navigate(above, field);
    } else return false;
    e.preventDefault();
    return true;
  }

  /**
   * Expands a group by its key: the group values from the top level down (`['Ankara']`,
   * `['Ankara', 'Draft']`). Returns whether it expanded. A group that is still loading does not.
   */
  expandGroup(key: readonly unknown[]): boolean {
    const node = this.model.findGroup(key);
    return !!node && this.toggleGroup(node, true);
  }

  /** Collapses a group by its key (see `expandGroup`). Returns whether it collapsed. */
  collapseGroup(key: readonly unknown[]): boolean {
    const node = this.model.findGroup(key);
    return !!node && this.toggleGroup(node, false);
  }

  /** Indicates whether a group is expanded, by its key (see `expandGroup`). */
  isGroupExpanded(key: readonly unknown[]): boolean {
    const node = this.model.findGroup(key);
    void this.model.groups.state.version;
    return !!node && this.model.groups.isExpanded(node);
  }

  /**
   * Occurs before a group or a row's details open. `e.kind` indicates which, and `e.key` is its key. Set
   * `e.cancel = true` to keep it closed.
   */
  get onRowExpanding(): MotifEvent<GridRowExpandingEventArgs> {
    return this.on(this.model.events.rowExpanding);
  }

  /** Occurs after a group or a row's details open. */
  get onRowExpanded(): MotifEvent<GridRowExpandedEventArgs> {
    return this.on(this.model.events.rowExpanded);
  }

  /** Occurs before a group or a row's details close. Set `e.cancel = true` to keep it open. */
  get onRowCollapsing(): MotifEvent<GridRowExpandingEventArgs> {
    return this.on(this.model.events.rowCollapsing);
  }

  /** Occurs after a group or a row's details close. */
  get onRowCollapsed(): MotifEvent<GridRowExpandedEventArgs> {
    return this.on(this.model.events.rowCollapsed);
  }

  // Details (master-detail).

  /**
   * The live `masterDetail` options: `grid.masterDetail.enabled = true`. A function is tracked, and
   * `onOptionChanged` reports `masterDetail.enabled` ….
   */
  get masterDetail(): GridMasterDetail<T> {
    return this.model.details.options.view as GridMasterDetail<T>;
  }

  /**
   * Opens a row's details by its key, as its arrow does (`onRowExpanding` can keep them closed).
   * Returns whether they opened. A row that is not loaded or has no details does not open.
   */
  expandRow(key: unknown): boolean {
    return this.toggleDetail(this.model.indexOfDetailKey(key), true);
  }

  /** Closes a row's details by its key (see `expandRow`). Returns whether they closed. */
  collapseRow(key: unknown): boolean {
    return this.toggleDetail(this.model.indexOfDetailKey(key), false);
  }

  /** Indicates whether a row's details are open, by its key. Reactive. */
  isRowExpanded(key: unknown): boolean {
    const { model } = this;
    if (!model.details.on) return false;
    const row = model.data.rowByKey(key);
    if (row !== undefined && !model.details.canExpand(row)) return false;
    return model.details.isOpen(model.data.source.adapter.keyString(key));
  }

  /** Opens the details of every row. Like `expandAll()` for groups, it raises no row events. */
  expandAllRows() {
    this.model.details.setAll(true);
    this.body.refreshDetails();
  }

  /** Closes the details of every row. */
  collapseAllRows() {
    this.leaveDetails();
    this.model.details.setAll(false);
    this.body.refreshDetails();
  }

  // Row drag and drop.

  /**
   * The live `rowDragging` options: `grid.rowDragging.allowReordering = true`. A function is tracked,
   * handlers can be set too, and `onOptionChanged` reports `rowDragging.allowReordering` ….
   */
  get rowDragging(): GridRowDragging<T> {
    return this.model.rowDrag.view;
  }

  /**
   * Moves grid row `fromIndex` to `toIndex` as dropping it there would (the keys that move a row use
   * this). It raises `onDragStart`, `onDragChange` and `onDragEnd` of `rowDragging`, any of which can
   * cancel the move, and then `onReorder`, whose handler moves the data. Resolves to whether `onReorder`
   * was raised.
   */
  moveRow(fromIndex: number, toIndex: number): Promise<boolean> {
    return this.rowDrag.move(fromIndex, toIndex);
  }

  // Adaptive columns.

  /**
   * The live `adaptiveDetail` options: `grid.adaptiveDetail.colCount = 1`. A function is tracked, and
   * `onOptionChanged` reports `adaptiveDetail.colCount` ….
   */
  get adaptiveDetail(): GridAdaptiveDetail {
    return this.model.adaptive.options.view as GridAdaptiveDetail;
  }

  /**
   * The columns the width currently hides (`settings.columnHidingEnabled`, a column's `hidingPriority`),
   * by field, in display order. Reactive.
   */
  get adaptiveHiddenColumns(): string[] {
    return [...this.model.columns.state.adaptive];
  }

  /**
   * Opens the adaptive detail of the row with this key, as its "…" button does. Any open detail closes
   * first, and `onAdaptiveDetailRowExpanding` can keep it closed. Returns whether it opened. A row that
   * is not loaded, or a grid with no hidden column, does not open.
   */
  expandAdaptiveDetailRow(key: unknown): boolean {
    const i = this.getRowIndexByKey(key);
    return i >= 0 && this.toggleAdaptive(i, true);
  }

  /** Closes the adaptive detail that is open. Returns whether it closed. */
  collapseAdaptiveDetailRow(): boolean {
    return this.closeAdaptive();
  }

  /** Indicates whether the row with this key has its adaptive detail open. Reactive. */
  isAdaptiveDetailRowExpanded(key: unknown): boolean {
    const { model } = this;
    const id = model.adaptive.state.rowId;
    if (id === null || !model.columns.state.adaptive.length) return false;
    const row = model.data.rowByKey(key);
    return row !== undefined && model.rowIdOf(row) === id;
  }

  /** Occurs when a row's adaptive detail lays out its form. Change `e.formOptions`. */
  get onAdaptiveDetailRowPreparing(): MotifEvent<GridAdaptiveDetailRowPreparingEventArgs<T>> {
    return this.on(this.model.events.adaptiveDetailRowPreparing);
  }

  /** Occurs before a row's adaptive detail opens. Set `e.cancel = true` to keep it closed. */
  get onAdaptiveDetailRowExpanding(): MotifEvent<GridAdaptiveRowExpandingEventArgs<T>> {
    return this.on(this.model.events.adaptiveDetailRowExpanding);
  }

  get onAdaptiveDetailRowExpanded(): MotifEvent<GridAdaptiveRowExpandedEventArgs<T>> {
    return this.on(this.model.events.adaptiveDetailRowExpanded);
  }

  /** Occurs before a row's adaptive detail closes. Set `e.cancel = true` to keep it open. */
  get onAdaptiveDetailRowCollapsing(): MotifEvent<GridAdaptiveRowExpandingEventArgs<T>> {
    return this.on(this.model.events.adaptiveDetailRowCollapsing);
  }

  get onAdaptiveDetailRowCollapsed(): MotifEvent<GridAdaptiveRowExpandedEventArgs<T>> {
    return this.on(this.model.events.adaptiveDetailRowCollapsed);
  }

  // Summaries.

  /**
   * The summaries: `totalItems` in the row below the rows, and `groupItems` in group rows and footers.
   * A function is tracked, including a function in a field of an item. After a change in place (an
   * item's field, the items or the row values), call `refreshSummary()`.
   */
  get summary(): GridSummary<T> {
    return this.model.summaries.config();
  }
  set summary(summary: Bind<GridSummary<T>>) {
    this.model.summaries.value = summary;
  }

  /**
   * A total summary value, by the item's `name`, its position in `totalItems`, its type, its column or
   * `type_column` (`'sum_amount'`). `undefined` while it is not known. Reactive.
   */
  getTotalSummaryValue(name: string | number): unknown {
    return this.model.summaries.totalValue(name);
  }

  /**
   * A group summary value, with the group by its key (see `expandGroup`) and the item as in
   * `getTotalSummaryValue`. Reactive.
   */
  getGroupSummaryValue(key: readonly unknown[], name: string | number): unknown {
    void this.model.state.version;
    const node = this.model.findGroup(key);
    return node ? this.model.summaries.groupValue(node, name) : undefined;
  }

  /** `'loading'` while a server calculates the totals (or every row loads for them), `'error'` if that failed. */
  get summaryStatus(): 'loading' | 'ready' | 'error' {
    return this.model.summaries.state.status;
  }

  /** Re-reads the summary items and recalculates the values, after a change in place. */
  refreshSummary() {
    this.model.summaries.reread();
  }

  /** Occurs when the summary values are recalculated. */
  get onSummaryChanged(): MotifEvent<GridSummaryChangedEventArgs> {
    return this.on(this.model.events.summaryChanged);
  }

  // Copy, paste, export.

  /**
   * Copies as Ctrl+C does: the cell ranges, otherwise the selected rows of a multiple selection,
   * otherwise the active cell, as tab-separated text and an HTML table, with the copyable visible
   * columns. Returns the text, or `''` when there was nothing to copy.
   */
  copy(): string {
    const { model } = this;
    const ranged = this.hasRanges();
    const content = ranged ? this.clipboard.copyRanges() : this.clipboard.copy();
    if (content === 'all') model.announce(model.text('gridCopyUseExport'));
    if (content === 'unloaded') model.announce(model.text('gridCopyNotLoaded'));
    if (!content || content === 'all' || content === 'unloaded') return '';
    const ev = model.events;
    if (ev.listened(ev.copying)) {
      const e = { text: content.text, html: content.html, rows: content.rows, ranges: ranged ? model.cellRanges.toPublic() : [], cancel: false };
      ev.copying.fire(e);
      if (e.cancel) return '';
      content.text = e.text;
      content.html = e.html;
    }
    writeClipboard(this, content);
    const count = content.cells || content.rows;
    model.announce(content.cells ? model.text('gridCopiedCells', { count }) : content.rows ? model.text('gridCopiedRows', { count }) : model.text('gridCopiedCell'));
    return content.text;
  }

  /**
   * Pastes as Ctrl+V does: tab-separated text into the cells the user can fill, from the active cell
   * (with cell ranges, the first cell of the last range) to the right and down. One value alone fills
   * every cell of the ranges. Values go into the rows' drafts and are validated like typed values, and
   * rows other than the active row are saved according to the save mode. Returns the number of cells
   * written.
   */
  paste(text: string): number {
    const { model } = this;
    const st = model.state;
    if (st.busy || !model.settings.get('paste') || st.activeRow < 0 || !this.commitEditor()) return 0;
    let activeId = model.rowIdAt(st.activeRow);
    if (activeId === undefined || (st.session && st.session !== activeId)) return 0;
    let rowIndex = st.activeRow;
    let field = st.activeField;
    const box = this.hasRanges() ? model.cellRanges.boxes().at(-1) : undefined;
    if (box) {
      rowIndex = box.top;
      field = model.cellRanges.axis().find((f) => box.fields.has(f)) ?? field;
    }
    const ev = model.events;
    if (ev.listened(ev.pasting)) {
      const e = { text, rowIndex, field, cancel: false };
      ev.pasting.fire(e);
      if (e.cancel) return 0;
      text = e.text;
    }
    const lines = readDelimited(text, '\t');
    const one = !!box && lines.length === 1 && lines[0].length === 1;
    const pin = model.pinIndex();
    const blank = pin >= 0 && model.isPinned(model.rowIdAt(pin));
    const result = one ? this.clipboard.fill(lines[0][0]) : this.clipboard.paste(text, rowIndex, field);
    // Pasted into the empty pinned row, the active row is the new row it became: that one stays in edit.
    if (model.isPinned(activeId)) activeId = model.rowIdAt(st.activeRow) ?? activeId;
    this.saveWritten(result, activeId);
    model.syncPin();
    // A line went into the empty pinned row: it is another row now, drawn again.
    if (blank && !model.isPinned(model.rowIdAt(pin))) this.body.relayout(true);
    model.announce(result.cells ? model.text('gridPasted', { count: result.cells }) : model.text('gridNothingPasted'));
    return result.cells;
  }

  /**
   * The rows of the filter in sort order, with the visible exportable columns in display order, as
   * objects by field: the displayed text of the cells, or their values (`values: 'raw'`). In-memory rows
   * are used as they are, and server rows are requested in parts (`pageSize`) through the data source.
   * Group footers follow their rows and the totals row comes last, as objects with the same fields and
   * their displayed text (`summaries: false` omits them).
   */
  async exportRows(options: GridExportOptions = {}): Promise<Record<string, unknown>[]> {
    const run = await this.runExport('rows', options, (o, signal) => this.exporter.table(o, signal));
    if (!run) return [];
    const table = run.result;
    const rows: Record<string, unknown>[] = [];
    const summaries = this.exporter.summaryObjects(table);
    let next = 0;
    table.rows.forEach((cells, i) => {
      for (; next < summaries.length && summaries[next].after <= i; next++) rows.push(summaries[next].values);
      rows.push(Object.fromEntries(table.fields.map((f, j) => [f, cells[j]])));
    });
    for (; next < summaries.length; next++) rows.push(summaries[next].values);
    this.model.events.tell(this.model.events.exported, () => ({ format: 'rows' as const, rows: rows.length }));
    return rows;
  }

  /**
   * Saves the rows as `exportRows` collects them in a CSV file that a spreadsheet can open: UTF-8 with
   * a byte order mark, the locale's separator, and column titles first. Returns the text.
   */
  async exportCsv(options: GridExportOptions = {}): Promise<string> {
    const run = await this.runExport('csv', options, (o, signal) => this.exporter.table(o, signal));
    if (!run) return '';
    const table = run.result;
    options = run.options;
    const text = this.exporter.csv(table, options);
    if (options.download !== false) {
      const name = (options.fileName ?? (this.text || 'export')).replace(/[\\/:*?"<>|]+/g, '-');
      this.exporter.download(text, /\.csv$/i.test(name) ? name : `${name}.csv`);
    }
    this.model.events.tell(this.model.events.exported, () => ({ format: 'csv' as const, rows: table.rows.length, text }));
    return text;
  }

  /**
   * Performs a command of the toolbar's export button. `'csv'` runs `exportCsv`, and any other format
   * raises `onExporting` with that `format` and `selectedRowsOnly`, where the application writes the
   * file (`exportDataGrid` of the `excel` entry for `'xlsx'`, of the `pdf` entry for `'pdf'`).
   */
  async exportTo(format: string, options: GridExportOptions = {}): Promise<void> {
    if (format === 'csv') {
      await this.exportCsv(options);
      return;
    }
    const ev = this.model.events;
    this.selectedNext = !!options.selected;
    if (!ev.listened(ev.exporting)) {
      errorHandler.reportSuppressed('DataGrid.export', new Error(`DataGrid: nothing writes '${format}' files. Write them in onExporting (exportDataGrid from @motifx-community/ui/excel for 'xlsx', from @motifx-community/ui/pdf for 'pdf').`));
      return;
    }
    const e: GridExportingEventArgs = { format, component: this, selectedRowsOnly: !!options.selected, options: { ...options }, cancel: false };
    ev.exporting.fire(e);
    if (e.cancel) this.selectedNext = false;
  }

  /**
   * Passes the rows of an export to `write`, a file writer, as a sheet of typed cells (header, group
   * rows, data rows, group footers and totals). `exportDataGrid` writes it to an ExcelJS worksheet. The
   * rows load as in `exportRows` (in parts from a server, with progress, stopped by `signal` or the load
   * panel's button). `onExported` follows with `format` once `write` finishes. It raises no
   * `onExporting`, because an `onExporting` handler calls this method.
   */
  async exportSheet<R>(options: GridSheetOptions, write: (sheet: GridSheet<T>) => R | Promise<R>): Promise<R> {
    // Read before anything is drawn: the direction and the widths the columns have on screen.
    const rtl = isRtl(this);
    const widths = this.shownWidths();
    const selected = options.selectedRowsOnly ?? this.selectedNext;
    this.selectedNext = false;
    const format = options.format ?? 'xlsx';
    const given: GridExportOptions = { selected, pageSize: options.pageSize, onProgress: options.onProgress, signal: options.signal, loadPanel: options.loadPanel ?? true };
    const collect = (o: GridExportOptions, signal: AbortSignal) =>
      this.exporter.sheet({ ...options, onProgress: o.onProgress, selected, rtl, widthOf: (field) => widths.get(field) ?? this.model.columns.width(field) }, signal);
    const run = await this.runExport(format, given, collect, false);
    const sheet = run!.result;
    const result = await write(sheet);
    const rows = sheet.rows.filter((r) => r.rowType === 'data').length;
    this.model.events.tell(this.model.events.exported, () => ({ format, rows }));
    return result;
  }

  /** Stops the export shown by the load panel. Its promise rejects with an `AbortError`. */
  cancelExport() {
    if (this.exportPanel.kind === 'export') this.stopPanelExport?.();
  }

  // Lifecycle.

  override onConfigured() {
    const { model } = this;
    const settings = model.settings;
    this.class.add('mx-data-grid');
    this.drawRoot();
    // What the grid does about a change in its state: checked on every turn the grid tells changes, before the views draw.
    this.motif.setDisposable(
      model.notices.before(() => {
        for (const check of this.reactions) safeCall(check, 'DataGrid');
      }),
    );

    // Filters: applied at once, or after a typing pause; a feature switched off takes its filter out.
    this.whenChanged(
      () => [JSON.stringify(model.filters.expression()), JSON.stringify(model.filters.filterValue()), model.filters.enabled],
      () => model.queueFilter(),
    );

    // The search text and the filter value the app follows; the columns searched changed: search again.
    const searchProp = this.props.searchText;
    if (typeof searchProp === 'function') this.searchText = searchProp;
    const filterValueProp = this.props.filterValue;
    if (typeof filterValueProp === 'function') this.filterValue = filterValueProp;
    const filterEnabledProp = this.props.filterEnabled;
    if (typeof filterEnabledProp === 'function') this.filterEnabled = filterEnabledProp;
    this.whenChanged(
      () => [model.search.fields().join('\n')],
      (first) => !first && model.search.refresh(),
    );

    // What the bars' actions act on is said politely when it changes (not when the grid starts).
    let barTarget: string | null = null;
    this.whenChanged(
      () => [this.barShown() ? model.actionSets.targetLabel() : ''],
      () => {
        const text = this.barShown() ? model.actionSets.targetLabel() : '';
        if (barTarget !== null && text && text !== barTarget) model.announce(text);
        barTarget = text;
      },
    );

    // Keys of the selected rows given by the app.
    follow(this, 'selectedKeys', () => read(this.props.selectedKeys), (keys) => {
      if (keys !== undefined) this.selectedKeys = givenList(keys);
    });

    // The cell ranges given by the app; another cell selection mode keeps what it allows.
    follow(this, 'cellRanges', () => read(this.props.cellRanges), (ranges) => {
      if (ranges !== undefined) this.cellRanges = givenList(ranges);
    });
    this.whenChanged(
      () => [settings.get('cellSelection')],
      () => {
        const mode = settings.get('cellSelection');
        const r = model.cellRanges;
        if (mode === 'none') r.reset();
        else if (mode === 'single' && r.entries.length > 1) r.set(r.entries.slice(-1));
      },
    );

    // The data props: other data, another mode or save mode starts again; another `pageSize` wins
    // over the size the user chose.
    let given: unknown[] | null = null;
    follow(
      this,
      'dataProps',
      () => [read(this.props.dataSource), read(this.props.mode), read(this.props.pageSize), read(this.props.saveMode)],
      (now) => {
        const last = given;
        given = now;
        if (!last || now.every((value, i) => Object.is(value, last[i]))) return;
        if (now[2] !== last[2]) model.chosenPageSize = null;
        this.closeForm(false);
        this.closeEditor();
        this.pendingInvalid = null;
        model.connect();
        this.body.toStart();
      },
    );

    // Another edit mode: an open form closes, and to or from 'batch' the data starts again with that save mode.
    this.whenChanged(
      () => [settings.get('editMode')],
      (first) => {
        if (first) return;
        const mode = settings.get('editMode');
        if (this.formEdit && (mode === 'form' || mode === 'popup' ? mode !== this.formEdit.mode : true)) this.dropForm();
        if (model.wantedSaveMode() === model.data.tracker.saveMode) return;
        this.closeForm(false);
        this.closeEditor();
        this.pendingInvalid = null;
        model.connect();
        this.body.toStart();
      },
    );

    // The empty pinned row comes, goes or moves with `newRow.pinned`, `newRow.position`, `addRows` and the edit mode.
    let pinWas: unknown[] | null = null;
    follow(this, 'pinnedRow', () => [model.pinsNewRow, model.newRowPosition], (now) => {
      const was = pinWas;
      pinWas = now;
      if (!was || now.every((value, i) => Object.is(value, was[i]))) return;
      model.syncPin();
      this.body.relayout(true);
    });

    // Rows in memory: a new array loads again, one given while the grid waited to be built (in a part held by `x-wait`)
    // too; the array the source read already does not; a change in place shows after `refresh()`.
    follow(this, 'rows', () => read(this.props.rows), (rows) => {
      if (read(this.props.dataSource) || !model.rowsRead || rows === model.rowsRead.rows) return;
      void model.data.source.reload();
    });

    // Open groups: the list follows the switches (autoExpandAll, a column's autoExpandGroup).
    this.whenChanged(
      () => [model.groups.track()],
      (first) => !first && model.data.regroupView(),
    );

    // Who groups and how every row loads for it: grouped again when they change.
    this.whenChanged(
      () => [settings.get('remoteGrouping'), settings.get('groupLoadPageSize')],
      (first) => !first && model.regroupWithSettings(),
    );

    // The functions of the columns the app follows (`groupIndex`, `filterValues`, `filterType`).
    for (const col of model.columns.definitions()) this.watchColumn(col);
    this.motif.setDisposable(() => {
      for (const field of [...this.columnWatches.keys()]) this.stopWatching(field);
    });

    // Summaries: other items or other ways to work them out start again; group items a server
    // cannot compute group the rows in memory; footer rows come and go with their items.
    let firstGiven = true;
    follow(this, 'summary', () => model.summaries.givenKey(), () => {
      if (firstGiven) firstGiven = false;
      else model.notices.tell('summaries');
    });
    let lastServer = '';
    let lastFooters = false;
    this.whenChanged(
      () => {
        const s = model.summaries;
        return [s.value, s.rereads, s.signature(), JSON.stringify(s.serverItems(s.groupItems(), model.data.source.adapter)), s.hasFooters()];
      },
      (first) => {
        const s = model.summaries;
        const server = JSON.stringify(s.serverItems(s.groupItems(), model.data.source.adapter));
        const footers = s.hasFooters();
        if (!first) {
          s.refresh();
          if (server !== lastServer) model.regroupWithSettings();
          else if (footers !== lastFooters) model.data.regroupView();
        }
        lastServer = server;
        lastFooters = footers;
      },
    );

    // Master-detail: turning it on or off, `autoExpandAll` or another template open or close every
    // row again; another template recreates the details.
    let lastTemplate: unknown;
    this.whenChanged(
      () => {
        const options = model.details.options;
        return [options.get('enabled'), options.get('autoExpandAll'), options.get('template')];
      },
      (first) => {
        const template = model.details.options.get('template');
        if (!first) {
          this.leaveDetails();
          if (template !== lastTemplate) this.body.dropDetails();
          model.details.reset();
          this.body.refreshDetails();
        }
        lastTemplate = template;
      },
    );

    // What the details' rows and heights depend on: they are found and laid out again.
    this.whenChanged(
      () => {
        const options = model.details.options;
        return [options.get('canExpand'), options.get('height'), options.get('estimatedHeight'), options.get('keepDetails'), options.get('keepAcrossPages'), options.get('keepLimit')];
      },
      (first) => !first && this.body.refreshDetails(),
    );

    // Order or visibility changed: reorder cells, renumber, keep the active column visible.
    this.whenChanged(
      () => {
        const cols = model.columns;
        const visible = cols.visible();
        return [cols.state.revision, visible.join('\n'), visible.map((f) => cols.zoneOf(f)).join('\n'), JSON.stringify(cols.hasBands ? cols.shownBands(visible) : []), model.showsFilterRow()];
      },
      () => {
        // Focus in the active cell, as it was before the change.
        const held = this.tabbable && !this.tabbable.isDisposed && holdsFocus(this.tabbable) ? this.tabbable : null;
        const visible = model.columns.visible();
        this.findColumns(visible);
        this.arrangeColumns(visible, model.showsFilterRow());
        model.keepActiveFieldVisible();
        // Its column left (a header dropped on the group panel, a column hidden): focus goes to the cell active now, in
        // the grid, instead of falling to the page.
        if (held && this.activePart() !== held) this.focusActive(false);
        else this.syncTabStop();
      },
    );

    // Virtual columns: other widths, another width of the viewport or other settings draw other columns.
    this.whenChanged(
      () => {
        const visible = model.columns.visible();
        return [visible.join('\n'), model.columns.template(visible), model.columns.anyVirtual(visible), settings.get('extraColumns'), model.state.width];
      },
      () => this.updateColumns(),
    );

    // Sizes and sticky offsets: CSS only, no row is touched.
    this.whenChanged(
      () => {
        const cols = model.columns;
        const visible = cols.visible();
        return [JSON.stringify([visible, cols.template(visible), [...cols.stickyOffsets(visible)], visible.map((f) => cols.align(f)), visible.map((f) => cols.wraps(f)), cols.hasBands ? cols.shownBands(visible) : [], cols.anyVirtual(visible)])];
      },
      () => {
        const cols = model.columns;
        const visible = cols.visible();
        const align = new Map<string, string>();
        for (const f of visible) align.set(f, cols.align(f));
        const wrap = new Set(visible.filter((f) => cols.wraps(f)));
        if (this.shell) this.writeTracks(this.shell.vp, visible);
        this.styles.update(visible, cols.stickyOffsets(visible), align, cols.hasBands ? cols.shownBands(visible) : [], cols.anyVirtual(visible), wrap);
        // Rows as tall as their cells: the body measures them, the widths and the columns told so they are measured again.
        this.body.setWrap(wrap.size > 0, `${visible.join('\n')}|${cols.template(visible)}|${[...wrap].join('\n')}`);
      },
    );

    // The columns the width hides: calculated from the widths kept and the viewport's width only, so
    // hiding them cannot feed back into it.
    this.whenChanged(
      () => [model.columns.fitWidth(model.state.width).join('\n')],
      () => {
        const hidden = model.columns.fitWidth(model.state.width);
        const cols = model.columns;
        if (hidden.join('\n') !== cols.state.adaptive.join('\n')) cols.state.adaptive = hidden;
        this.model.notices.tell('columns');
      },
    );

    // No column hidden any more: the adaptive detail closes.
    this.whenChanged(
      () => [model.columns.state.adaptive.length === 0, model.adaptive.state.rowId],
      () => {
        if (model.columns.state.adaptive.length > 0 || model.adaptive.state.rowId === null) return;
        this.leaveAdaptive();
        model.adaptive.close();
        this.body.relayout(true);
      },
    );

    // An adaptive detail editing opened closes when the row is left.
    this.whenChanged(
      () => {
        const a = model.adaptive.state;
        return [model.state.session, a.auto, a.rowId];
      },
      () => {
        const a = model.adaptive.state;
        if (!a.auto || a.rowId === null || model.state.session === a.rowId) return;
        const i = model.adaptiveIndex();
        if (i < 0 || !this.toggleAdaptive(i, false)) {
          model.adaptive.close();
          this.body.relayout(true);
        }
      },
    );

    // Rows arrived, the total changed, rows were added, sizes, the page or the page size changed: lay the body out again.
    this.whenChanged(
      () => {
        const st = model.state;
        return [st.version, st.status, st.connection, st.added, st.rowHeight, st.viewport, st.page, st.pageSize];
      },
      () => {
        if (this.updates > 0) this.relayoutWaiting = true;
        else this.layOut();
        // Rows that were loading under a drag selection came.
        this.dragSelect.refresh();
      },
    );
  }

  /** What the grid does when a part of its state is no longer what it was (see `whenChanged`). */
  private readonly reactions: (() => void)[] = [];

  /**
   * Runs `run` now, then whenever one of the values `values` reads is not what it read last: checked on every turn the
   * grid tells changes, before the views draw. Nothing is followed.
   */
  private whenChanged(values: () => readonly unknown[], run: (first: boolean) => void) {
    let last: readonly unknown[] | null = null;
    const check = () =>
      untracked(() => {
        const now = values();
        if (last && now.every((value, i) => Object.is(value, last![i]))) return;
        const first = last === null;
        last = now;
        run(first);
      });
    this.reactions.push(check);
    check();
  }

  /** The grid's own element as the grid is now: its mode, look and state. */
  private drawRoot() {
    if (this.isDisposed) return;
    untracked(() => {
      const { model } = this;
      const settings = model.settings;
      const status = model.state.status;
      put(this, 'data-mode', model.mode);
      mark(this, 'data-striped', settings.get('striped'));
      mark(this, 'data-mouse-scroll', settings.get('mouseScroll'));
      // Compact, the grid is a compact density place of its own; standard, it follows the page's.
      put(this, 'data-density', model.density === 'compact' ? 'compact' : null);
      put(this, 'data-header-buttons', settings.get('headerButtons'));
      put(this, 'data-selection', settings.get('selection') === 'none' ? null : settings.get('selection'));
      // While there are no rows to show, the body keeps room for the message (`emptyRows`).
      put(this, 'data-state', status === 'loading' ? 'loading' : status === 'error' ? 'error' : model.isEmpty ? 'empty' : null);
      css(this, '--_empty-rows', String(Math.max(0, settings.get('emptyRows'))));
    });
  }

  /** Follows the data, lays the body out, and tells that the rows are there. */
  private layOut() {
    const { model } = this;
    this.followData();
    this.body.relayout(true);
    this.syncTabStop();
    if (model.state.status === 'ready') model.events.tell(model.events.contentReady, () => ({ total: this.total }));
  }

  override onBuilt() {
    // Drawn once all of it is in the grid: a part not wanted now is removed of its place.
    this.drawShell();
    this.topBar.arrange();
    // Header cells and rows are built in definition order; put them in display order.
    const visible = this.model.columns.visible();
    this.header.arrange(visible);
    if (this.headPart) this.bands.arrange(visible, this.headPart, this.header);
    if (this.model.showsFilterRow()) this.filterRow.arrange(visible);
    this.body.arrange(visible);
    this.totalRow.arrange(visible);
  }

  override onMounted() {
    const shell = this.shell;
    if (!shell) return;
    this.styles.attach(this);
    this.motif.setDisposable(() => this.styles.detach());
    this.measureSizes();
    this.writeTracks(shell.vp, this.model.columns.visible());
    this.body.relayout(true);
    this.syncTabStop();
  }

  /**
   * The columns' tracks, and how wide a row is with them. Always both: a grid in the details of a row would take what it
   * does not write from the grid around it.
   */
  private writeTracks(viewport: ComponentBase, visible: string[]) {
    const cols = this.model.columns;
    css(viewport, '--_columns', cols.template(visible));
    css(viewport, '--_row-width', cols.rowWidth(visible));
  }

  override onDisposing() {
    clearTimeout(this.columnsTimer);
    clearTimeout(this.joinedTimer);
    for (const controller of this.exports) controller.abort();
    this.runner.dispose();
    this.editor = null;
    this.tip.hide();
    this.groupPanel.dispose();
    this.model.dispose();
  }

  /** The grid's own parts around the rows, made once in `view` and drawn by `drawShell`. */
  private shell: Shell | null = null;

  override view() {
    const { model } = this;
    const settings = model.settings;
    const div = (className: string, parent?: ComponentBase) => (parent ? part<HTMLDivElement>(parent, 'div', className) : loose<HTMLDivElement>('div', className));
    const span = (className: string, parent: ComponentBase) => part<HTMLSpanElement>(parent, 'span', className);

    const main = div('mx-data-grid__main');
    const viewport = div('mx-data-grid__viewport', main);
    this.viewportPart = viewport;
    scrollContain(viewport);
    // The columns from the first frame: rows drawn before the template would stack in one column.
    this.writeTracks(viewport, this.model.columns.visible());
    // Out of sight until the grid's own sheet (hidden and sticky columns, alignment) is in the page and the rows are laid out for the sizes read.
    mark(this, 'data-settling', true);
    this.motif.setDisposable(this.dragSelect.holdTouch(viewport));
    viewport.motif.on('scroll', () => {
      // Read in the scroll event, after the browser laid the page out: the rounds lay nothing out for the scroll.
      const at = scrollOf(viewport);
      this.scrolledStart = at.start;
      this.measureScroll();
      // Sideways as the element counts it: right to left, the scroll from the start is to the left.
      this.body.onScroll({ top: at.top, left: at.start && isRtl(viewport) ? -at.start : at.start });
      this.tip.hide();
      this.syncTabStop();
    });
    // The wheel scrolls the rows by the grid's own steps, and sideways when they scroll only sideways; an open editor
    // sees the keys first.
    viewport.motif.on('wheel', (_, e) => {
      this.mouseScroll.interrupt();
      if (!this.body.onWheel(e)) this.body.onWheelAcross(e);
    });
    viewport.motif.on('keydown:capture', (_, e) => this.onEditorCapture(e));
    viewport.motif.on('keydown', (_, e) => this.onKey(e));
    viewport.motif.on('focusin', (_, e) => this.onFocusIn(e));
    viewport.motif.on('focusout', (_, e) => this.onFocusOut(e));
    viewport.motif.on('paste', (_, e) => this.onPaste(e));
    viewport.motif.on('pointerdown', (_, e) => this.onPointerDown(e));
    viewport.motif.on('click', (_, e) => this.onClick(e));
    viewport.motif.on('dblclick', (_, e) => this.onDoubleClick(e));
    viewport.motif.on('contextmenu', (_, e) => this.onContextMenu(e));
    viewport.motif.on('pointermove', (_, e) => {
      if (this.body.detailFrom(e)) this.tip.hide();
      else if (settings.get('tooltips')) this.tip.hovered(this.tipFrom(e));
    });
    viewport.motif.on('pointerleave', () => this.tip.hide());
    // The parts that hold the rows carry the grid's id: its own sheet finds the rows through them (`ColumnStyles`).
    const rowsOf = { 'data-grid-id': this.gridId };
    const head = div('mx-data-grid__head', viewport);
    head.attr.add({ role: 'rowgroup', ...rowsOf });
    this.headPart = head;
    head.controls.add(this.header, this.filterRow);
    this.body.attr.add(rowsOf);
    viewport.controls.add(this.body);
    const foot = div('mx-data-grid__foot', viewport);
    foot.attr.add({ role: 'rowgroup', ...rowsOf });
    this.footPart = foot;
    foot.controls.add(this.totalRow);

    const overlay = div('mx-data-grid__overlay', main);
    const loading = div('mx-data-grid__state', overlay);
    const spinner = new Spinner({ size: 'sm' });
    loading.controls.add(spinner);
    const empty = div('mx-data-grid__state', overlay);
    const emptyText = span('', empty);
    const clear = new Button({});
    clear.class.add('mx-data-grid__clear-filters');
    clear.motif.on('click', () => this.clearFilters());
    empty.controls.add(clear);
    const failed = div('mx-data-grid__state', overlay);
    failed.attr.add({ 'data-tone': 'danger', role: 'alert' });
    const failedText = span('', failed);
    const retry = new Button({});
    retry.motif.on('click', () => this.retry());
    failed.controls.add(retry);

    const more = div('mx-data-grid__load-more', main);
    more.attr.add({ role: 'status' });
    const moreSpinner = new Spinner({ size: 'sm' });
    more.controls.add(moreSpinner);
    const moreFailed = span('', more);
    const moreRetry = new Button({});
    moreRetry.motif.on('click', () => this.retry());
    more.controls.add(moreRetry);

    const exporting = div('mx-data-grid__export-panel', main);
    const progress = new ProgressBar({ size: 'sm', stretch: true });
    progress.class.add('mx-data-grid__export-progress');
    progress.valueText = () => {
      const panel = this.exportPanel;
      const count = (n: number) => model.formatter.count(n);
      return panel.kind === 'action'
        ? model.text('gridActionProgress', { done: panel.loaded, total: panel.total })
        : model.text('gridExportProgress', { loaded: panel.loaded, total: panel.total });
    };
    const cancel = new Button({});
    cancel.class.add('mx-data-grid__export-cancel');
    cancel.motif.on('click', () => this.stopPanelExport?.());
    exporting.controls.add(progress, cancel);
    const probe = div('mx-data-grid__probe', main);
    probe.attr.add({ 'aria-hidden': 'true' });
    this.probePart = probe;
    const measuring = div('mx-data-grid__measure', main);
    measuring.attr.add({ 'aria-hidden': 'true' });
    this.measurePart = measuring;
    // The size of the buttons is read with the grid's own sizes, before the rows show.
    if (this.model.columns.actionsWanted()) this.widths.frame();
    // The sizes come from the size observers, after the browser laid them out; read in a round, they would lay the
    // page out again there. The viewport's inner box is its client box (it has no padding); its whole height tells
    // the frame around it (a scroll bar). A viewport out of the page has lost its scroll: it is read again.
    const saw = (change: (seen: NonNullable<DataGrid<T>['seen']>) => void) => {
      const seen = (this.seen ??= { width: 0, height: 0, outer: 0, head: 0, foot: 0, row: 0 });
      change(seen);
      this.measureSizes();
    };
    onLayout(viewport, 'size', (size) => saw((seen) => {
      if (!size.width && !size.height) this.body.forgetScroll();
      seen.width = Math.round(size.width);
      seen.height = Math.round(size.height);
    }), { box: 'content' });
    onLayout(viewport, 'size', (size) => saw((seen) => (seen.outer = Math.round(size.height))));
    onLayout(head, 'size', (size) => saw((seen) => (seen.head = Math.round(size.height))));
    onLayout(foot, 'size', (size) => saw((seen) => (seen.foot = Math.round(size.height))));
    onLayout(probe, 'size', (size) => saw((seen) => (seen.row = Math.round(size.height))));

    const bar = div('mx-data-grid__bar');
    bar.controls.add(this.bottomBar);
    const count = span('mx-data-grid__count', bar);
    const selected = span('mx-data-grid__selected', bar);
    const cells = span('mx-data-grid__cell-summary', bar);
    const someFailed = span('mx-data-grid__note', bar);
    someFailed.attr.add({ 'data-tone': 'danger', role: 'status' });
    const someFailedText = textPart(someFailed, '');
    const someRetry = new Button({});
    someRetry.motif.on('click', () => this.retry());
    someFailed.controls.add(someRetry);
    const errors = span('mx-data-grid__note mx-data-grid__errors', bar);
    errors.attr.add({ 'data-tone': 'danger', role: 'status' });
    const errorsText = textPart(errors, '');
    const nextError = new Button({});
    nextError.motif.on('pointerdown', (_, e) => e.preventDefault());
    nextError.motif.on('click', () => this.goToNextError());
    errors.controls.add(nextError);
    bar.controls.add(this.pager);

    const live = div('mx-data-grid__live');
    live.attr.add({ 'aria-live': 'polite' });
    const error = div('mx-data-grid__live');
    error.attr.add({ id: model.errorId });

    this.shell = {
      vp: viewport,
      foot,
      overlay,
      loading,
      empty,
      failed,
      spinner,
      emptyText,
      clear,
      failedText,
      retry,
      more,
      moreSpinner,
      moreFailed,
      moreRetry,
      exporting,
      progress,
      cancel,
      bar,
      count,
      selected,
      cells,
      someFailed,
      someFailedText,
      someRetry,
      errors,
      errorsText,
      nextError,
      live,
      error,
    };
    const all = motifFragment();
    all.controls.add(this.topBar.bar, main, this.filterPanel, bar, live, error);
    return all;
  }

  /** The grid's own parts as the grid is now: what the rows' box says of them, the states, the bar, the live regions. */
  private drawShell() {
    const parts = this.shell;
    if (!parts || this.isDisposed) return;
    untracked(() => {
      const { model } = this;
      const st = model.state;
      const settings = model.settings;
      const t = (key: Parameters<typeof model.text>[0], values?: Record<string, unknown>) => model.text(key, values);
      const count = (n: number) => model.formatter.count(n);
      const vp = parts.vp;
      put(vp, 'role', model.groups.any || model.tree ? 'treegrid' : 'grid');
      put(vp, 'aria-label', this.text || t('gridLabel'));
      // Infinite: unknown until the last part came.
      put(vp, 'aria-rowcount', String(st.status === 'loading' || !model.data.ended ? -1 : model.count + model.headRows + (model.summaries.showsTotal() ? 1 : 0) + model.openDetailCount()));
      put(vp, 'aria-multiselectable', settings.get('selection') === 'multiple' || settings.get('cellSelection') !== 'none' ? 'true' : null);
      put(vp, 'aria-colcount', String(model.columns.visible().length));
      put(vp, 'aria-busy', st.status === 'loading' || st.busy ? 'true' : null);
      put(parts.foot, 'aria-label', t('gridTotalSummary'));
      kept(parts.foot, model.summaries.showsTotal());

      const overlay = st.status === 'loading' ? 'loading' : st.status === 'error' ? 'error' : model.isEmpty ? 'empty' : null;
      kept(parts.overlay, overlay !== null);
      kept(parts.loading, overlay === 'loading');
      kept(parts.empty, overlay === 'empty');
      kept(parts.failed, overlay === 'error');
      parts.spinner.label = t('loading');
      text(parts.emptyText, model.isFiltered() ? t('gridNoMatches') : t('gridNoRows'));
      parts.clear.text = t('gridClearFilters');
      parts.clear.visible = model.isFiltered();
      text(parts.failedText, t('loadFailed'));
      parts.retry.text = t('retry');

      const more = model.moreState();
      put(parts.more, 'data-state', more);
      kept(parts.more, more !== null);
      parts.moreSpinner.label = t('gridLoadingMore');
      parts.moreSpinner.visible = more === 'loading';
      kept(parts.moreFailed, more === 'failed');
      text(parts.moreFailed, t('gridLoadMoreFailed'));
      parts.moreRetry.text = t('retry');
      parts.moreRetry.visible = more === 'failed';

      const panel = this.exportPanel;
      const acting = panel.kind === 'action';
      kept(parts.exporting, panel.shown);
      parts.progress.label = panel.text || t('gridExporting');
      parts.progress.value = panel.progress && panel.total > 0 ? panel.loaded : null;
      parts.progress.max = Math.max(1, panel.total);
      parts.progress.showValue = panel.progress && panel.total > 0;
      parts.cancel.text = acting ? t('gridActionStop') : t('gridExportCancel');
      parts.cancel.visible = panel.cancel;

      const showErrors = settings.get('errorSummary') && model.stats.failed > 0;
      const showSelected = settings.get('selection') !== 'none' && settings.get('selectedCount') && this.selectedCount > 0;
      const summary = this.cellSummaryText();
      kept(parts.bar, settings.get('rowCount') || st.failedBlocks > 0 || model.showsPager() || showErrors || showSelected || this.bottomShown() || summary !== '');
      kept(parts.count, settings.get('rowCount'));
      text(parts.count, st.status !== 'ready' ? '' : model.mode === 'infinite' && model.data.knownCount === undefined ? t('gridRecordsLoaded', { count: this.total }) : t('gridRecords', { count: this.countedRows() }));
      kept(parts.selected, showSelected);
      text(parts.selected, t('gridSelectedCount', { count: this.selectedCount }));
      kept(parts.cells, summary !== '');
      text(parts.cells, summary);
      kept(parts.someFailed, st.failedBlocks > (more === 'failed' ? 1 : 0));
      text(parts.someFailedText, t('gridSomeRowsFailed'));
      parts.someRetry.text = t('retry');
      kept(parts.errors, showErrors);
      text(parts.errorsText, t('gridSaveErrors', { count: model.stats.failed }));
      parts.nextError.text = t('gridNextError');

      text(parts.live, st.announcement);
      text(parts.error, st.activeRow >= 0 ? model.error(model.rowIdAt(st.activeRow), st.activeField) : '');
    });
  }

  // Elements, measuring.

  /** Whether the bottom bar holds actions now. Reactive. */
  private bottomShown(): boolean {
    const shown = this.bottomActions.shown();
    return shown.buttons.length + shown.menu.length > 0;
  }

  /** Whether the toolbar or the bottom bar holds actions now. Reactive. */
  private barShown(): boolean {
    if (this.bottomShown()) return true;
    const sets = this.model.actionSets;
    return sets.canShowIn('toolbar') && this.topBar.shown() && sets.barEntries('toolbar').length > 0;
  }

  /** New rows that are saved (they count as data rows). */
  private savedAdded(): number {
    void this.model.state.edits;
    let n = 0;
    for (const a of this.model.addedRows) if (!this.model.isNew(a.rowId)) n++;
    return n;
  }

  /**
   * Reads the viewport, header and row heights now and runs the layout work waiting in the window, for what needs the
   * answer at once: a test, a print, an export.
   */
  measure(): void {
    if (this.viewportPart) measure(this, this.readSizes, this.drawSizes);
    measureNow(this);
  }

  /** Draws the viewport, header and row heights as the size observers told them, with the window's next round. */
  private measureSizes() {
    if (this.viewportPart && this.seen) measure(this, this.readSeen, this.drawSizes);
  }

  /** The sizes told, as the drawing takes them: nothing is laid out for them. */
  private readonly readSeen = () => {
    const seen = this.seen!;
    // The first time, the action buttons that wait are read too: the rows show with the column as wide as they need.
    const buttons = this.laidOut ? null : this.widths.read();
    return { head: seen.head, foot: seen.foot, frame: seen.outer - seen.height, height: seen.height, width: seen.width, row: seen.row, buttons };
  };

  private readonly readSizes = () => {
    const vp = boxOf(this.viewportPart!);
    return {
      head: this.headPart ? boxOf(this.headPart).offsetHeight : 0,
      foot: this.footPart ? boxOf(this.footPart).offsetHeight : 0,
      frame: vp.offsetHeight - vp.clientHeight,
      height: vp.clientHeight,
      width: vp.clientWidth,
      row: this.probePart ? boxOf(this.probePart).offsetHeight : 0,
    };
  };

  private readonly drawSizes = (sizes: { head: number; foot: number; frame: number; height: number; width: number; row: number; buttons?: ReturnType<ActionWidths['read']> | null }) => {
    const state = this.model.state;
    const { head, foot } = sizes;
    css(this, '--_head-height', `${head}px`);
    // The pinned new row stands above the totals.
    css(this, '--_foot-height', `${foot}px`);
    // The mark of infinite mode sits over the last rows, above the totals and the scroll bar.
    css(this, '--_more-bottom', `${sizes.frame + foot}px`);
    const viewport = Math.max(0, sizes.height - head - foot);
    // Only what is another size is told: the cells draw again for the first measure.
    if (viewport !== state.viewport) {
      state.viewport = viewport;
      this.model.stateChanged('viewport');
    }
    if (sizes.width !== state.width) {
      state.width = sizes.width;
      this.model.stateChanged('width');
    }
    if (viewport > 0 && !state.measured) {
      state.measured = true;
      this.model.stateChanged('measured');
    }
    const h = this.model.fixedRowHeight ?? sizes.row;
    if (h > 0 && h !== state.rowHeight) {
      // Another density: the action buttons are measured again.
      this.widths.clear();
      this.model.actionSets.resize();
      state.rowHeight = h;
      this.model.stateChanged('rowHeight');
    }
    // The rows are laid out for the sizes read: they show from now on.
    mark(this, 'data-settling', false);
    this.laidOut = true;
    if (sizes.buttons) this.widths.write(sizes.buttons);
    const waiting = this.waitingForLayout;
    this.waitingForLayout = null;
    waiting?.();
  };

  /**
   * After the data changed: saved new rows the source now has leave the new-row area, the active row
   * follows a new row that moved, and until the user moves, the active cell follows the data (first
   * row when there is one, else the header).
   */
  private followData() {
    const { model } = this;
    const st = model.state;
    model.releaseSavedNewRows();
    if (this.activeRowId?.startsWith('+')) {
      const i = model.indexOfKey(this.activeRowId);
      if (i >= 0 && i !== st.activeRow) st.activeRow = i;
      this.model.stateChanged('activeRow');
    }
    if (!st.touched) {
      const next = st.status === 'ready' && model.reachable() > 0 ? model.firstRow() : HEADER_ROW;
      if (st.activeRow !== next) st.activeRow = next;
      this.model.stateChanged('activeRow');
      return;
    }
    if (st.status !== 'ready') return;
    if (st.activeRow >= 0 && !model.hasRow(st.activeRow)) {
      const last = model.lastRow();
      st.activeRow = last < 0 ? HEADER_ROW : model.mode !== 'paged' ? Math.min(st.activeRow, last) : model.firstRow();
      this.model.stateChanged('activeRow');
    }
    if (this.formEdit?.mode === 'form' && this.body.formIndex() < 0) this.closeForm(false);
    // The editor belongs to its row; if its cell left the drawn row, or that row shows another one now, finish it.
    const at = this.editTarget;
    if (this.editor && at && (at.cell.parent !== at.view.part || at.view.rowId !== at.rowId)) this.commitEditor() || this.closeEditor();
  }

  // The active cell, focus.

  /** The part of the active cell that takes focus: the cell, a button of the actions cell, the edit form's cell, a header. */
  private activePart(): ComponentBase | undefined {
    const { activeRow, activeField } = this.model.state;
    if (activeRow >= 0 && this.formEdit?.mode === 'form' && activeRow === this.body.formIndex()) {
      const cell = this.body.formCellPart();
      if (cell) return cell;
    }
    if (activeRow >= 0) {
      const cell = this.cellPartAt(activeRow, activeField);
      const view = this.body.rowAt(activeRow);
      if (cell && view && activeField === ACTIONS_FIELD) {
        const buttons = this.actionButtons(view);
        if (buttons.length) return buttons[Math.max(0, Math.min(buttons.length - 1, this.actionIndex))];
      }
      if (cell) return cell;
    }
    if (activeRow === FILTER_ROW) {
      const cell = this.filterRow.cellPart(activeField);
      if (cell) return cell;
    }
    return this.headerCellOf(activeField);
  }

  /** The cell of grid row `i` for `field` while the row is drawn: a group row's one cell, or a group footer itself, for any field. */
  private cellPartAt(i: number, field: string): ComponentBase | undefined {
    const group = this.body.groupRowAt(i);
    return this.body.cellPart(i, field) ?? (group ? group.cellPart : this.body.footerRowAt(i)?.part);
  }

  /** The header of a column, or of a band. */
  private headerCellOf(field: string): ComponentBase | undefined {
    return this.model.columns.isBand(field) ? this.bands.cellPart(field) : this.header.cellPart(field);
  }

  /** The buttons of a row's actions cell that show, in order, the "more" button last. */
  private actionButtons(view: GridRow<T>): ComponentBase[] {
    return view.actions?.buttonParts() ?? [];
  }

  /**
   * Exactly one cell is in the tab order: the active one. `leave: false` keeps the one it was in the tab order, for the
   * caller to take it out once focus has left it (`focusActive`).
   */
  private syncTabStop(leave = true) {
    // A virtual column the active cell moved to gets its cells first.
    const active = this.keptColumn();
    if (active && !this.model.columnWindow.has(active)) this.updateColumns();
    const part = this.activePart();
    if (!part) return;
    if (leave && this.tabbable && this.tabbable !== part && !this.tabbable.isDisposed) put(this.tabbable, 'tabindex', '-1');
    put(part, 'tabindex', this.tabStop ? '0' : '-1');
    this.tabbable = part;
  }

  private setActive(row: number, field: string) {
    const { model } = this;
    const st = model.state;
    st.touched = true;
    const moved = st.activeRow !== row;
    const shifted = moved || st.activeField !== field;
    if (moved) st.activeRow = row;
    if (st.activeField !== field) st.activeField = field;
    this.model.stateChanged('touched', 'activeRow', 'activeField');
    this.activeRowId = row >= 0 ? model.rowIdAt(row) : undefined;
    // In single selection the selection follows the active row.
    if (moved && row >= 0 && model.settings.get('selection') === 'single') this.selectOnly(row);
    if (!shifted) return;
    const ev = model.events;
    const target = row >= 0 ? model.rowAt(row) : undefined;
    ev.tell(ev.focusedCellChanged, () => ({ rowIndex: row, field, row: target }));
    if (moved) ev.tell(ev.focusedRowChanged, () => ({ rowIndex: row, row: target, key: this.getKeyByRowIndex(row) }));
  }

  /** Asks `onFocusedRowChanging` and `onFocusedCellChanging` before the active cell moves; whether it may. */
  private canMoveTo(row: number, field: string): boolean {
    const { model } = this;
    const ev = model.events;
    const st = model.state;
    const from = st.activeRow;
    const fromField = st.activeField;
    if (row === from && field === fromField) return true;
    const target = row >= 0 ? model.rowAt(row) : undefined;
    if (row !== from && !ev.ask(ev.focusedRowChanging, () => ({ rowIndex: row, previousRowIndex: from, row: target, cancel: false }))) return false;
    return ev.ask(ev.focusedCellChanging, () => ({ rowIndex: row, field, previousRowIndex: from, previousField: fromField, row: target, cancel: false }));
  }

  /** A setting a column may give for itself: its own value, else the grid's. */
  private columnSetting<K extends 'editOnKeyPress' | 'startEditAction'>(field: string, name: K): GridSettings[K] {
    const def = this.model.columns.defs.get(field);
    return (def && !this.model.columns.isInternal(field) ? read(def[name] as Bind<GridSettings[K]> | undefined) : undefined) ?? this.model.settings.get(name);
  }

  /** The kind of grid row `i`. */
  private rowTypeOf(i: number): GridRowType {
    const { model } = this;
    if (model.groupAt(i)) return 'group';
    if (model.footerAt(i)) return 'groupFooter';
    return model.isNew(model.rowIdAt(i)) ? 'new' : 'data';
  }

  private focusActive(reveal: boolean) {
    this.updateColumns();
    if (this.answeredLate) {
      this.syncTabStop();
      return;
    }
    const { activeRow, activeField } = this.model.state;
    if (reveal && activeRow >= 0) this.body.reveal(activeRow);
    const cols = this.model.columns;
    if (reveal) this.revealColumn(cols.isBand(activeField) ? (cols.leavesIn(activeField, cols.visible())[0] ?? activeField) : activeField);
    // The Tab stop it was leaves the tab order once focus has left it: a change to the tab index of the element that
    // has focus makes the browser work out the page's style at once.
    const was = this.tabbable;
    this.syncTabStop(false);
    const part = this.activePart();
    if (!part) return;
    focusOn(part, { preventScroll: true });
    if (was && was !== part && !was.isDisposed) put(was, 'tabindex', '-1');
    if (this.model.settings.get('tooltips')) this.tip.focus(part);
  }

  /** The column the active cell is in (a band's first one), drawn even while it is out of view. */
  private keptColumn(): string {
    const cols = this.model.columns;
    const field = this.model.state.activeField;
    return cols.isBand(field) ? (cols.leavesIn(field, cols.visible())[0] ?? '') : field;
  }

  /** The column Tab goes to in the filter row, while it is given its cells. */
  private tabTarget: string | null = null;

  /** Works out the columns that get cells (virtual columns); whether that changed. `late`: as in `ColumnWindow.update`. */
  private findColumns(visible: readonly string[], late = false): boolean {
    const { model } = this;
    const keep = [this.keptColumn()];
    if (this.editTarget) keep.push(this.editTarget.field);
    if (this.tabTarget) keep.push(this.tabTarget);
    return model.columnWindow.update(visible, this.columnsStart, model.state.width, keep, late);
  }

  /** Puts the cells of the header, the filter row, the rows and the totals in display order, with the columns drawn. */
  private arrangeColumns(visible: string[], filterRow = this.model.showsFilterRow()) {
    this.header.arrange(visible);
    if (this.headPart) this.bands.arrange(visible, this.headPart, this.header);
    if (filterRow) this.filterRow.arrange(visible);
    this.body.arrange(visible);
    this.totalRow.arrange(visible);
  }

  /** While columns are virtual, the columns that came into view get their cells. */
  private updateColumns(late = false) {
    const visible = untracked(() => this.model.columns.visible());
    if (!untracked(() => this.findColumns(visible, late))) return;
    const started = performance.now();
    untracked(() => this.arrangeColumns(visible));
    this.columnsTook = performance.now() - started;
  }

  /** The rows scrolled: how far sideways is read with the window's next reads, and virtual columns follow. */
  private measureScroll() {
    if (this.viewportPart) measure(this, this.readScroll, this.columnsScrolled);
  }

  /** As the last scroll event told: nothing is laid out for it. */
  private readonly readScroll = () => this.scrolledStart;

  /** The rows scrolled sideways to `start`: virtual columns follow at once, or once the scrolling stops (`renderAsync`). */
  private readonly columnsScrolled = (start: number) => {
    this.columnsStart = start;
    const { model } = this;
    const settings = model.settings;
    if (model.columnWindow.all) return;
    const async = settings.get('renderAsync');
    clearTimeout(this.columnsTimer);
    if (async === true || (async === 'auto' && this.columnsTook > settings.get('columnRenderingThreshold'))) {
      this.columnsTimer = setTimeout(() => {
        if (!this.isDisposed) this.updateColumns();
      }, Math.max(0, settings.get('columnRenderingDelay')));
    } else this.updateColumns(true);
  };

  /** Scrolls sideways, with the window's next reads, so the column is not under the sticky columns. */
  private revealColumn(field: string) {
    const vp = this.viewportPart;
    const cell = this.header.cellPart(field);
    const cols = this.model.columns;
    if (!vp || !cell || cols.sideOf(field)) return;
    const visible = cols.visible();
    const pinned = cols.stickyWidths(visible);
    // Virtual columns: from the widths given (the cells may have just been made).
    const target = this.model.columnWindow.all ? cell : { start: this.model.columnWindow.offsetOf(field, visible), size: cols.width(field) };
    reveal(vp, target, { axis: 'x', cover: { start: pinned.start, end: pinned.end } });
  }

  /** Focus leaves the grid: to the next (or previous) Tab stop outside the rows, else off the grid. */
  private moveFocusOut(forward: boolean) {
    const vp = this.shell?.vp;
    if (!vp) return;
    if (!focusPast(vp, forward)) releaseFocus(this);
  }

  // Editing.

  /** Visible data fields the user can fill in grid row `i` (a new row: `creatable`, else `editable`), in display order. */
  private editableFields(i: number): string[] {
    const { model } = this;
    const row = i >= 0 ? model.rowAt(i) : undefined;
    if (row === undefined) return [];
    const isNew = model.isNew(model.rowIdAt(i));
    return model.columns.visibleData().filter((f) => model.columns.canFill(f, row, isNew));
  }

  /**
   * Opens the editor of the active cell. `initialText` is the character typed to start editing. In the empty pinned row
   * the row becomes a new row first, and is dropped again when no editor opens.
   */
  private startEdit(initialText?: string): boolean {
    const { model } = this;
    const st = model.state;
    const i = st.activeRow;
    const field = st.activeField;
    // In the form modes a row is edited in its form; typing on a cell does not open it.
    if (model.editsInForm) return initialText === undefined && i >= 0 && this.openForm(i, field);
    if (i < 0 || st.busy || model.columns.isInternal(field)) return false;
    if (!model.isPinned(model.rowIdAt(i))) return this.openEditor(i, field, initialText);
    const row = model.rowAt(i);
    if (row === undefined || !model.columns.canFill(field, row, true) || !this.fillPin()) return false;
    if (this.openEditor(i, field, initialText)) {
      model.announce(model.text('gridRowAdded'));
      return true;
    }
    const filled = model.rowIdAt(i);
    if (filled !== undefined && model.isUntouched(filled)) model.discard(filled);
    return false;
  }

  /** Opens the editor of cell `field` of grid row `i`, the active cell. */
  private openEditor(i: number, field: string, initialText?: string): boolean {
    const { model } = this;
    const st = model.state;
    if (this.answeredLate) return false;
    const row = model.rowAt(i);
    const rowId = model.rowIdAt(i);
    if (row === undefined || rowId === undefined) return false;
    const rec = model.edit(rowId);
    if (rec?.saving || rec?.removed || !model.columns.canFill(field, row, !!rec?.isNew)) return false;
    const view = this.body.rowAt(i);
    const cell = view?.cellPart(field);
    if (!view || !cell) return false;
    this.closeEditor();
    const col = model.columns.get(field);
    const value = model.value(rowId, row, col);
    const typed = col.type === 'date' || col.type === 'datetime' || col.type === 'boolean' ? undefined : initialText;
    const entered = model.enteredOf(rowId, row);
    if (!model.events.ask(model.events.editingStart, () => ({ field, row, values: { ...entered.values }, getValue: entered.getValue, rowIndex: i, isNew: !!rec?.isNew, cancel: false }))) return false;
    const prepare = (options: Record<string, unknown>) => this.editorPreparing(field, row, entered, !!rec?.isNew, options);
    const editor = new CellEditor<T>(model, col, row, entered, value, typed, { commit: () => this.finishEdit('none'), cancel: () => this.cancelEdit() }, cell, prepare);
    if (editor.cancelled) {
      editor.dispose();
      return false;
    }
    this.editor = editor;
    this.editTarget = { rowId, row, field, view, cell };
    this.editorPrepared(field, row, entered, !!rec?.isNew, editor, 'cell');
    st.editing = { rowId, field };
    this.model.stateChanged('editing');
    model.setSession(rowId);
    if (this.pendingInvalid === rowId) this.pendingInvalid = null;
    this.tip.hide();
    editor.focus();
    this.openAdaptiveForEdit(i);
    return true;
  }

  /** `onEditorPreparing` for an editor about to be made: whether it may be. */
  private editorPreparing(field: string, row: T, entered: data.RowCheckContext<T>, isNew: boolean, options: Record<string, unknown>): boolean {
    const e: GridEditorPreparingEventArgs<T> = { field, row, values: { ...entered.values }, getValue: entered.getValue, isNew, options, cancel: false };
    this.model.events.editorPreparing.fire(e);
    return !e.cancel;
  }

  /** `onEditorPrepared` for an editor just made. */
  private editorPrepared(field: string, row: T, entered: data.RowCheckContext<T>, isNew: boolean, editor: CellEditor<T>, place: 'cell' | 'form' | 'adaptive') {
    const ev = this.model.events;
    ev.tell(ev.editorPrepared, () => ({ field, row, values: { ...entered.values }, getValue: entered.getValue, isNew, editor: editor.editor, part: editor.box, place }));
  }

  /**
   * Opens the edit form of grid row `i` (`editMode` `'form'`: in place of the row; `'popup'`: in a
   * modal window), with focus on `field` when it can be filled in. A form open on another row is
   * given up first, as Cancel does.
   */
  private openForm(i: number, field: string): boolean {
    const { model } = this;
    const st = model.state;
    const row = model.rowAt(i);
    const rowId = model.rowIdAt(i);
    if (st.busy || row === undefined || rowId === undefined || model.groupAt(i) || model.footerAt(i)) return false;
    const rec = model.edit(rowId);
    const isNew = !!rec?.isNew;
    if (rec?.saving || rec?.removed) return false;
    if (this.formEdit?.rowId === rowId) return this.formEdit.form.focus(field);
    if (!model.columns.listedData().some((f) => model.columns.canFill(f, row, isNew))) return false;
    if (this.formEdit && !this.cancelForm(false)) return false;
    if (!model.events.ask(model.events.editingStart, () => {
        const entered = model.enteredOf(rowId, row);
        return { field: '', row, values: entered.values, getValue: entered.getValue, rowIndex: i, isNew, cancel: false };
      })) return false;
    this.closeEditor();
    model.setSession(rowId, row);
    if (this.pendingInvalid === rowId) this.pendingInvalid = null;
    this.tip.hide();
    const mode = model.editMode === 'popup' ? 'popup' : 'form';
    const form = new EditForm<T>(
      model,
      rowId,
      row,
      this.formSwitches,
      {
        save: () => void this.saveForm(true),
        cancel: () => this.cancelForm(true),
        prepare: (f, r, c, n, options) => this.editorPreparing(f, r, c, n, options),
        prepared: (f, r, c, n, editor) => this.editorPrepared(f, r, c, n, editor, 'form'),
      },
      mode === 'form',
    );
    this.formEdit = { mode, rowId, row, form, window: null };
    if (mode === 'form') {
      this.body.showForm(rowId, row, i, form);
      this.body.reveal(i);
      this.syncTabStop();
      form.focus(field);
    } else this.openWindow(form, isNew);
    return true;
  }

  /** The edit form in a modal window (`editMode: 'popup'`): Save and Cancel in its footer, Enter and Escape press them. */
  private openWindow(form: EditForm<T>, isNew: boolean) {
    const { model } = this;
    const p = this.popupSwitches;
    const title = () => p.get('title') ?? model.text(isNew ? 'gridNewRowTitle' : 'gridEditRowTitle');
    const win = new MxForm({
      title: () => (p.get('showTitle') ? title() : ''),
      content: form,
      footer: form.buttons,
      width: () => p.get('width') ?? '',
      height: () => p.get('height') ?? '',
      resizable: () => p.get('resizable'),
      movable: () => p.get('movable'),
      showClose: () => p.get('showCloseButton'),
      showMaximize: () => p.get('showMaximize'),
      windowState: () => (p.get('fullScreen') ? 'maximized' : 'normal'),
      acceptButton: form.saveButton,
      cancelButton: form.cancelButton,
    });
    win.class.add('mx-data-grid__popup');
    // Without the title shown, the window still has its name.
    win.bindings.watch(() => {
      const name = p.get('showTitle') ? null : title();
      untracked(() => {
        if (name === null) win.attr.remove('aria-label');
        else win.attr.add({ 'aria-label': name });
      });
    });
    win.onShown(() => form.focus(this.model.state.activeField));
    // Closed by the user some other way (the close button): as Cancel, which may keep it open.
    win.onClosing((e) => {
      if (this.formEdit?.window !== win) return;
      if (e.reason === 'owner' || this.isDisposed) this.formEdit = null;
      else if (!this.cancelForm(true, true)) e.cancel = true;
    });
    this.formEdit!.window = win;
    void win.showDialog(this);
  }

  /**
   * Save in the edit form: every field is kept, the row checked and saved according to the save mode; the form closes
   * once it is. `send`: the user's own Save (the form's or the row's), which in batch mode sends this row at once;
   * `saveChanges()` sends every row itself.
   */
  private async saveForm(send = false): Promise<boolean> {
    const fe = this.formEdit;
    const { model } = this;
    const st = model.state;
    if (!fe) return true;
    if (st.busy) return false;
    const unread = fe.form.keepAll();
    if (unread !== null) {
      fe.form.focus(unread);
      return false;
    }
    const { rowId } = fe;
    const bad = model.validate(rowId);
    if (bad !== null) {
      this.formError(bad);
      return false;
    }
    model.setSession(null);
    if (this.pendingInvalid === rowId) this.pendingInvalid = null;
    const result = model.commit(rowId);
    const sending = send && model.saveMode === 'batch';
    let ok = true;
    if (result !== true || sending) {
      st.busy = true;
      this.model.stateChanged('busy');
      ok = result === true || (await result);
      if (ok && sending && !this.isDisposed) ok = (await model.saveRow(rowId)).failed === 0;
      st.busy = false;
      this.model.stateChanged('busy');
      if (this.isDisposed) return ok;
    }
    if (this.formEdit !== fe) return ok;
    if (!ok) {
      model.setSession(rowId, fe.row);
      this.formError(this.firstErrorField(rowId));
      return false;
    }
    this.closeForm(true);
    return true;
  }

  /** A message stops the form from being saved: focus goes to its field. */
  private formError(field: string) {
    const fe = this.formEdit;
    if (!fe) return;
    fe.form.focus(field || undefined);
    this.model.announce(this.model.text('gridFixErrors'));
  }

  /**
   * Cancel in the edit form: the row's unsaved edits are dropped (a new row goes away) and the form
   * closes; `onEditCanceling` may keep it open. `closing`: its window is closing already.
   */
  private cancelForm(focusRow: boolean, closing = false): boolean {
    const fe = this.formEdit;
    if (!fe) return true;
    const { model } = this;
    const rows = [model.edit(fe.rowId)?.row ?? fe.row];
    if (!this.canDrop(rows)) return false;
    fe.form.end(true);
    const shutting = this.closeForm(false, closing);
    if (model.state.session === fe.rowId) model.setSession(null);
    if (this.pendingInvalid === fe.rowId) this.pendingInvalid = null;
    if (model.isNew(fe.rowId) && focusRow) this.removeNewRow(fe.rowId, shutting);
    else {
      model.discard(fe.rowId);
      if (focusRow) this.afterClosed(shutting, () => this.focusActive(true));
    }
    this.dropped(rows);
    return true;
  }

  /** The data is about to change (sort, filter, page, refresh) or the edit mode changed: the form is given up. */
  private dropForm() {
    if (this.formEdit && !this.cancelForm(false)) this.closeForm(false);
  }

  /**
   * Takes the edit form away (and its window); with `focusRow`, focus goes back to the row. Returns
   * the window while it is still closing.
   */
  private closeForm(focusRow: boolean, closing = false): MxForm | null {
    const fe = this.formEdit;
    if (!fe) return null;
    this.formEdit = null;
    fe.form.end();
    const hadFocus = holdsFocus(fe.form);
    const win = fe.window;
    let shutting: MxForm | null = null;
    if (win) {
      if (closing || (win.isOpen && win.close())) shutting = win;
    } else this.body.hideForm();
    if (!fe.form.isDisposed && !win) void fe.form.dispose();
    this.syncTabStop();
    if (focusRow || (hadFocus && !win)) this.afterClosed(shutting, () => this.focusActive(true));
    return shutting;
  }

  /** Runs `then` once `win` has closed (a modal window blocks the page until the browser closed it), at once without one. */
  private afterClosed(win: MxForm | null, then: () => void) {
    if (!win) {
      then();
      return;
    }
    const closed = win.onClosed(() => {
      closed.dispose();
      if (!this.isDisposed) then();
    });
  }

  /** Writes the editor's value into the row's draft and closes it; `false` (the editor stays) when it cannot be read. */
  private commitEditor(): boolean {
    const ed = this.editor;
    const at = this.editTarget;
    if (!ed || !at) return true;
    const r = ed.read();
    if (!r.ok) {
      this.model.setError(at.row, at.field, r.message);
      this.model.announce(r.message);
      ed.focus();
      return false;
    }
    const i = this.model.indexOfKey(at.rowId, this.model.state.activeRow);
    const col = this.model.columns.get(at.field);
    if (col.lookup) this.model.lookups.remember(col, r.value, ed.chosen());
    this.model.writeCell(at.rowId, at.row, at.field, r.value, i >= 0 ? this.model.dataIndex(i) : -1);
    this.closeEditor();
    return true;
  }

  /** A column is about to go: what is typed in its editor, or in its field of the adaptive detail, is kept when it can be read. Else the value the cell had stays, and no message tells of the text. */
  private keepTyped(field: string) {
    const { model } = this;
    const at = this.editTarget;
    if (at?.field === field) {
      if (this.editor!.read().ok) this.commitEditor();
      else {
        this.closeEditor();
        if (model.error(at.rowId, field)) model.checkValue(at.rowId, at.row, field);
      }
    }
    const i = model.adaptiveIndex();
    const form = i >= 0 ? this.adaptiveFormAt(i)?.form : undefined;
    const ed = form?.editorOf(field);
    if (!form || !ed) return;
    if (ed.read().ok) form.keep(field);
    else if (model.error(form.rowId, field)) model.checkValue(form.rowId, form.row, field);
  }

  /** Closes the editor without keeping its value. Focus goes back to its cell when it was inside. */
  private closeEditor() {
    const ed = this.editor;
    if (!ed) return;
    const cell = this.editTarget?.cell;
    const hadFocus = holdsFocus(ed.box);
    this.editor = null;
    this.editTarget = null;
    this.model.state.editing = null;
    this.model.stateChanged('editing');
    if (hadFocus && cell) focusOn(cell, { preventScroll: true });
    ed.dispose();
  }

  /** Enter in an editor: keep the value, then stay, go down or go on like Tab. */
  private finishEdit(moves: GridSettings['enterMoves']) {
    const st = this.model.state;
    if (moves === 'next') {
      this.moveWithTab(1);
      return;
    }
    if (moves === 'down') {
      const next = this.model.stepRow(st.activeRow, 1);
      if (next !== st.activeRow) {
        this.navigate(next, st.activeField);
        return;
      }
    }
    if (this.commitEditor()) this.saveCell();
  }

  /** `editMode: 'cell'`: a row that is not new is handed to saving as each of its cells is left. */
  private savesEachCell(rowId: string | null | undefined): boolean {
    return this.model.editMode === 'cell' && !!rowId && !this.model.isNew(rowId);
  }

  /** In `'cell'` mode the cell just kept is saved now: the row is left (checked, then sent according to the save mode). */
  private saveCell() {
    if (this.savesEachCell(this.model.state.session)) this.leaveRowThen(() => this.focusActive(false));
  }

  /** Escape in an editor: a new row goes away; elsewhere the editor closes without keeping the value. */
  private cancelEdit() {
    const at = this.editTarget;
    if (at && this.model.isNew(at.rowId)) {
      const rows = [at.row];
      if (!this.canDrop(rows)) return;
      this.removeNewRow(at.rowId);
      this.dropped(rows);
      return;
    }
    this.closeEditor();
  }

  /** Asks `onEditCanceling` before the unsaved changes of `rows` are dropped. */
  private canDrop(rows: T[]): boolean {
    const ev = this.model.events;
    return ev.ask(ev.editCanceling, () => ({ rows, cancel: false }));
  }

  private dropped(rows: T[]) {
    const ev = this.model.events;
    ev.tell(ev.editCanceled, () => ({ rows }));
  }

  /** Escape on a cell: a new row goes away; an edited row gets its old values back. */
  private cancelRowEdits(): boolean {
    const { model } = this;
    const rowId = model.rowIdAt(model.state.activeRow);
    const rec = model.edit(rowId);
    if (!rowId || !rec || rec.saving) return false;
    if (rec.removed && !rec.isNew) return false;
    const rows = [rec.row];
    if (!this.canDrop(rows)) return true;
    if (rec.isNew) {
      this.removeNewRow(rowId);
      this.dropped(rows);
      return true;
    }
    model.discard(rowId);
    if (model.state.session === rowId) model.setSession(null);
    if (this.pendingInvalid === rowId) this.pendingInvalid = null;
    this.dropped(rows);
    return true;
  }

  /** Drops a new row; focus goes to the row above (same column), else the "New row" button, else the row below. */
  private removeNewRow(rowId: string, closing: MxForm | null = null) {
    const { model } = this;
    const field = model.state.activeField;
    this.closeEditor();
    const at = model.indexOfKey(rowId);
    if (model.state.session === rowId) model.setSession(null);
    model.discard(rowId);
    const above = at - 1;
    if (above >= 0 && model.hasRow(above)) {
      this.setActive(above, field);
      this.afterClosed(closing, () => this.focusActive(true));
      return;
    }
    const button = this.topBar.controlOf('addRowButton') as Button | null;
    if (button?.canFocus) {
      this.afterClosed(closing, () => button.focus());
      return;
    }
    const next = model.hasRow(at) ? at : model.firstRow();
    this.setActive(next, field);
    this.afterClosed(closing, () => this.focusActive(true));
  }

  /** Writes a value into the active cell without an editor (Space on a check box column, Delete). */
  private writeActiveCell(value: (current: unknown) => unknown): boolean {
    const { model } = this;
    const st = model.state;
    const i = st.activeRow;
    let row = i >= 0 ? model.rowAt(i) : undefined;
    let rowId = i >= 0 ? model.rowIdAt(i) : undefined;
    if (row === undefined || rowId === undefined || model.columns.isInternal(st.activeField)) return false;
    const rec = model.edit(rowId);
    if (model.editsInForm || rec?.saving || rec?.removed || !model.columns.canFill(st.activeField, row, model.isNew(rowId))) return false;
    if (st.session && st.session !== rowId) return false;
    const col = model.columns.get(st.activeField);
    const next = value(model.value(rowId, row, col));
    // A value written into the empty pinned row makes it a new row; an empty one (Delete) leaves it as it is.
    if (model.isPinned(rowId)) {
      if (data.isEmpty(next) || !this.fillPin()) return false;
      row = model.rowAt(i)!;
      rowId = model.rowIdAt(i)!;
    }
    model.writeCell(rowId, row, st.activeField, next, model.dataIndex(i));
    model.setSession(rowId);
    this.saveCell();
    return true;
  }

  /**
   * Tab (or Shift+Tab) in edit mode: to the next editable cell of the row; at the end of a new row the
   * chain opens the next new row; at the end of another row, to the next row; at the edge of the
   * grid, out of the grid. Leaving a row saves it as the mode says.
   */
  private moveWithTab(dir: 1 | -1, fromAdaptive = false) {
    const { model } = this;
    const st = model.state;
    const i = st.activeRow;
    const fields = this.editableFields(i);
    const at = fields.indexOf(st.activeField);
    const nextField = at < 0 ? fields[dir > 0 ? 0 : fields.length - 1] : fields[at + dir];
    if (nextField !== undefined) {
      this.navigate(i, nextField, { edit: true });
      return;
    }
    // The row's adaptive detail holds more of its cells: Tab goes on into it.
    const form = dir > 0 && !fromAdaptive ? this.adaptiveFormAt(i) : null;
    if (form && this.commitEditor() && form.focusFirst()) return;
    const rowId = model.rowIdAt(i);
    // The empty pinned row has nothing to finish: Tab goes on as from any row.
    if (dir > 0 && rowId && model.isNew(rowId) && !model.isPinned(rowId) && model.settings.get('addRows') && model.settings.get('tabChain')) {
      this.openNextNewRow(rowId);
      return;
    }
    const next = model.stepRow(i, dir);
    if (next !== i && next >= 0) {
      const nextFields = this.editableFields(next);
      const f = nextFields[dir > 0 ? 0 : nextFields.length - 1];
      const visible = model.columns.visibleData();
      this.navigate(next, f ?? visible[dir > 0 ? 0 : visible.length - 1] ?? st.activeField, { edit: f !== undefined });
      return;
    }
    this.leaveRowThen(() => this.moveFocusOut(dir > 0));
  }

  /** The Tab chain: finish the new row `rowId` and open the next one right below it (with `newRow.pinned`, in the empty pinned row). */
  private openNextNewRow(rowId: string) {
    const { model } = this;
    if (!this.commitEditor() || model.isUntouched(rowId)) return;
    this.leaveRowThen(() => {
      if (model.pinsNewRow) {
        this.openPin();
        return;
      }
      const k = model.addedRows.findIndex((a) => a.rowId === rowId);
      const i = model.insertAdded(k >= 0 ? k + 1 : model.addedRows.length);
      if (i >= 0) this.openNewRow(i);
    });
  }

  /**
   * The empty pinned row becomes a new row (`values` as entered) and its first cell a new row can fill opens, as
   * `openNewRow` does. `false` without an empty row, or when `onInitNewRow` cancelled.
   */
  private openPin(values?: Partial<T>, align: 'nearest' | 'start' | 'end' = 'nearest'): boolean {
    const { model } = this;
    model.syncPin();
    const i = model.pinIndex();
    if (i < 0 || !model.isPinned(model.rowIdAt(i)) || !this.fillPin(values)) return false;
    this.openNewRow(i, align);
    return true;
  }

  /** The empty pinned row becomes a new row in its place (`values` as entered), drawn at once; `false` when `onInitNewRow` cancelled. */
  private fillPin(values?: Partial<T>): boolean {
    if (this.model.fillPin(values) === null) return false;
    this.body.relayout(true);
    return true;
  }

  /** Brings a new row into view (to the very end or start for "New row", nearest for the chain) and opens the editor of its first cell a new row can fill. */
  private openNewRow(i: number, align: 'nearest' | 'start' | 'end' = 'nearest') {
    const { model } = this;
    const field = this.editableFields(i)[0] ?? model.columns.visibleData()[0] ?? model.state.activeField;
    model.setSession(model.rowIdAt(i) ?? null);
    this.setActive(i, field);
    this.body.reveal(i, align);
    this.goToCell(i, field, { edit: true });
    model.announce(model.text('gridRowAdded'));
  }

  /**
   * Leaves the row being edited so that `then` can run: the editor is read, the row is checked and
   * sent as the mode says. Blocked (focus on the first message) when it does not pass; in `wait` mode
   * `then` runs once the save worked. A new row nobody typed into is dropped; `then` gets its former
   * grid index (rows after it moved up by one), else -1.
   */
  private leaveRowThen(then: (removedAt: number) => void, otherwise?: () => void): boolean {
    const { model } = this;
    const st = model.state;
    const fail = () => {
      otherwise?.();
      return false;
    };
    if (st.busy) return fail();
    if (!this.commitEditor()) return fail();
    const joined = model.pinnedEdit;
    if (joined) {
      const go = then;
      then = (removedAt) => {
        go(removedAt);
        this.showJoined(joined);
      };
    }
    const rowId = st.session;
    if (!rowId) {
      then(-1);
      return true;
    }
    if (model.isUntouched(rowId)) {
      const at = model.indexOfKey(rowId);
      model.setSession(null);
      model.discard(rowId);
      then(at);
      return true;
    }
    if (!model.hasPending(rowId)) {
      model.setSession(null);
      if (!hasKeys(model.edit(rowId)?.errors ?? {})) {
        then(-1);
        return true;
      }
    }
    const bad = model.validate(rowId);
    if (bad !== null) {
      model.setSession(rowId);
      this.focusError(rowId, bad);
      model.announce(model.text('gridFixErrors'));
      return fail();
    }
    model.setSession(null);
    if (this.pendingInvalid === rowId) this.pendingInvalid = null;
    const result = model.commit(rowId);
    if (result === true) {
      then(-1);
      return true;
    }
    st.busy = true;
    this.model.stateChanged('busy');
    // Focus moved out of the grid while the answer comes, by the user or the page: not by the guard that moves it off a
    // cell that went away (the row the user left).
    let movedAway = false;
    const stopWatching = onDocument(this, 'focusin', (e) => {
      if (!isRescuingFocus() && !holdsFocus(this, e)) movedAway = true;
    }, true);
    void result.then((ok) => {
      stopWatching();
      st.busy = false;
      this.model.stateChanged('busy');
      if (this.isDisposed) return;
      // Focus stays where it was moved to while the answer came.
      this.answeredLate = movedAway && focusIsElsewhere(this);
      try {
        if (ok) {
          then(-1);
          return;
        }
        model.setSession(rowId);
        this.focusError(rowId, this.firstErrorField(rowId));
        otherwise?.();
      } finally {
        this.answeredLate = false;
      }
    });
    return true;
  }

  /**
   * Focus left the rows, or the data is about to change: finish the editor and the row without
   * blocking. A row with messages stays as it is (its edits kept, marked) and is remembered.
   */
  private leave() {
    const { model } = this;
    if (this.formEdit) return;
    if (this.editor && !this.commitEditor()) this.closeEditor();
    const rowId = model.state.session;
    if (!rowId || model.state.busy) return;
    const joined = model.pinnedEdit;
    // Once what comes with it is done: the rows may be about to change.
    if (joined) queueMicrotask(() => this.showJoined(joined));
    model.setSession(null);
    if (model.isUntouched(rowId)) {
      model.discard(rowId);
      return;
    }
    if (!model.hasPending(rowId)) return;
    if (model.validate(rowId) !== null) {
      this.pendingInvalid = rowId;
      return;
    }
    void model.commit(rowId);
  }

  /**
   * A new row left the pinned place and joined the rows, next to it: when the rows there are in view, they scroll so
   * that it is seen, not under the empty row that came back. After a press in the rows this waits until a double click
   * is over, so its second click does not come to another row.
   */
  private showJoined(rowId: string) {
    clearTimeout(this.joinedTimer);
    if (this.isDisposed) return;
    const left = this.pressedAt + DOUBLE_CLICK - performance.now();
    if (left > 0) {
      this.joinedTimer = setTimeout(() => this.showJoined(rowId), left);
      return;
    }
    const { model } = this;
    const i = model.indexOfKey(rowId);
    if (i >= 0 && rowId !== model.pinnedEdit) this.body.revealBeside(i, model.newRowPosition === 'top' ? i + 1 : i - 1);
  }

  /** The first visible field of a row with a message, or `''` (a message of the whole row). */
  private firstErrorField(rowId: string): string {
    const errors = this.model.edit(rowId)?.errors;
    if (!errors) return '';
    return this.model.columns.visibleData().find((f) => errors[f]) ?? '';
  }

  /** Moves to the cell of a message (`field` `''`, or one without a cell: the row's status cell, else the active column). */
  private focusError(rowId: string, field: string) {
    const { model } = this;
    const i = model.indexOfKey(rowId, model.state.activeRow);
    if (i < 0) return;
    const shown = model.columns.visible();
    const status = shown.includes(STATUS_FIELD) ? STATUS_FIELD : '';
    this.setActive(i, (shown.includes(field) ? field : this.firstErrorField(rowId)) || status || model.state.activeField);
    this.focusActive(true);
  }

  /**
   * Goes to a cell. Leaving the current row first saves it as the mode says and may block (messages)
   * or wait (`wait` mode); the move happens once the row could be left.
   */
  private navigate(row: number, field: string, opts: GoToCellOptions = {}): boolean {
    const { model } = this;
    const st = model.state;
    // A band has a header only: in the rows, its first column.
    const cols = model.columns;
    if (row !== HEADER_ROW && cols.isBand(field)) field = cols.leavesIn(field, cols.visible())[0] ?? cols.visibleData()[0] ?? field;
    if (st.busy || !this.canMoveTo(row, field)) return false;
    const target = row >= 0 ? model.rowIdAt(row) : undefined;
    const targetRow = row >= 0 && !model.groupAt(row) && !model.footerAt(row) ? model.rowAt(row) : undefined;
    if (this.formEdit) {
      if (!opts.edit || target === this.formEdit.rowId) {
        this.goToCell(row, field, opts);
        return true;
      }
      // Editing another row gives up the form, as Cancel does.
      if (!this.cancelForm(false)) return false;
    }
    if (st.session && target === st.session && !this.savesEachCell(st.session)) {
      if (!this.commitEditor()) return false;
      this.goToCell(row, field, opts);
      return true;
    }
    return this.leaveRowThen((removedAt) => {
      // The row went elsewhere when the one left moved (the empty pinned row came back before it): followed by its id.
      let moved = target !== undefined ? model.indexOfKey(target, row) : -1;
      if (moved < 0 && targetRow !== undefined) moved = model.indexOfRow(targetRow);
      if (moved >= 0) row = moved;
      else if (removedAt >= 0 && row > removedAt) row--;
      if (row >= 0 && !model.hasRow(row)) row = model.lastRow();
      this.goToCell(row, field, opts);
    });
  }

  private goToCell(row: number, field: string, opts: GoToCellOptions) {
    this.setActive(row, field);
    this.focusActive(opts.reveal !== false);
    if (opts.edit) this.startEdit(typeof opts.edit === 'string' ? opts.edit : undefined);
  }

  // Where an event came from: the parts that could have sent it are asked (`isEventFrom`).

  /** Whether an event came from the open cell editor. */
  private fromEditor(e: Event): boolean {
    return !!this.editor && this.editor.box.motif.isEventFrom(e);
  }

  /** Whether an event came from the edit form shown in place of a row. */
  private fromForm(e: Event): boolean {
    return !!this.formEdit && this.formEdit.form.motif.isEventFrom(e);
  }

  /** Whether an event came from what the rows hold of their own: the open editor, the edit form, a row's details. */
  private fromRowContent(e: Event): boolean {
    return this.fromEditor(e) || this.fromForm(e) || !!this.body.detailFrom(e);
  }

  /** The data row an event came from, with the cell it came from and that cell's field. */
  private cellFrom(e: Event): { view: GridRow<T>; field: string; cell: ComponentBase } | null {
    const view = this.body.rowFrom(e);
    if (!view) return null;
    for (const field of this.model.columns.state.order) {
      const cell = view.cellPart(field);
      if (cell?.motif.isEventFrom(e)) return { view, field, cell };
    }
    return null;
  }

  /** The header an event came from: a column's (by its field) or a band's (by its id). */
  private headerFrom(e: Event): { field: string; cell: ComponentBase } | null {
    if (!this.headPart?.motif.isEventFrom(e)) return null;
    for (const [field, cell] of this.header.cells) if (cell.motif.isEventFrom(e)) return { field, cell };
    const cols = this.model.columns;
    for (const { id } of cols.hasBands ? cols.shownBands(cols.visible()) : []) {
      const cell = this.bands.cellPart(id);
      if (cell?.motif.isEventFrom(e)) return { field: id, cell };
    }
    return null;
  }

  /** The summary cell of a group footer an event came from, with its field. */
  private footerCellFrom(footer: GroupFooterRow<T>, e: Event): { field: string; cell: ComponentBase } | null {
    for (const field of this.model.columns.state.order) {
      const cell = footer.cellPart(field);
      if (cell?.motif.isEventFrom(e)) return { field, cell };
    }
    return null;
  }

  /** The cell of the row of totals an event came from, with its field. */
  private totalCellFrom(e: Event): { field: string; cell: ComponentBase } | null {
    for (const field of this.model.columns.state.order) {
      const cell = this.totalRow.cellPart(field);
      if (cell?.motif.isEventFrom(e)) return { field, cell };
    }
    return null;
  }

  /** The tip of the part an event came from: a cell or action button of a data row, a filter's condition button, a header title, a summary cell. */
  private tipFrom(e: Event): CellTipTarget | null {
    if (this.fromEditor(e)) return null;
    const row = this.body.rowFrom(e);
    if (row) return row.tipFrom(e);
    const filter = this.filterRow.cellFrom(e);
    if (filter) return filter.conditionPart?.motif.isEventFrom(e) ? filter.conditionTip() : null;
    const header = this.headerFrom(e);
    if (header) {
      const title = header.cell.controls.items.find((c) => c.class.has('mx-data-grid__title'));
      return title?.motif.isEventFrom(e) ? tipOfPart(title) : null;
    }
    const footer = this.body.footerRowFrom(e);
    const summary = footer ? this.footerCellFrom(footer, e)?.cell : (this.body.groupRowFrom(e)?.alignedFrom(e) ?? this.totalCellFrom(e)?.cell);
    return summary ? tipOfPart(summary) : null;
  }

  /** The action button of a data row an event came from. */
  private actionFrom(e: Event): { view: GridRow<T>; button: ComponentBase } | null {
    const view = this.body.rowFrom(e);
    const button = view ? this.actionButtons(view).find((b) => b.motif.isEventFrom(e)) : undefined;
    return view && button ? { view, button } : null;
  }

  /** Whether a key came to the part of the open editor that takes the keys (its input, its check box, its list's box). */
  private toEditorInput(ed: CellEditor<T>, e: Event): boolean {
    return !!ed.inputPart?.motif.isEventFrom(e);
  }

  /** Whether a key came to one of the grid's own parts that take focus, not to what such a part holds (a field of the app's in a cell). */
  private toOwnPart(e: Event): boolean {
    const at = this.cellFrom(e);
    if (at) return cameTo(at.cell, e);
    const form = this.body.formCellPart();
    if (form?.motif.isEventFrom(e)) return cameTo(form, e);
    const group = this.body.groupRowFrom(e);
    if (group) return cameTo(group.cellPart, e);
    const footer = this.body.footerRowFrom(e);
    if (footer) return cameTo(footer.part, e);
    const header = this.headerFrom(e);
    if (header) return cameTo(header.cell, e);
    const filter = this.filterRow.fieldFrom(e);
    if (filter === undefined) return false;
    const cell = this.filterRow.cellPart(filter);
    return (!!cell && cameTo(cell, e)) || !!this.filterRow.cellFrom(e)?.conditionPart?.motif.isEventFrom(e);
  }

  // Events.

  private onFocusIn(e: FocusEvent) {
    if (this.fromEditor(e)) return;
    const detail = this.body.detailFrom(e);
    if (detail) {
      this.enterDetail(detail);
      return;
    }
    if (this.fromForm(e)) {
      const i = this.body.formIndex();
      if (i >= 0 && i !== this.model.state.activeRow) this.setActive(i, this.model.state.activeField);
      this.syncTabStop();
      return;
    }
    const filter = this.filterRow.fieldFrom(e);
    if (filter !== undefined) {
      if (!this.canMoveTo(FILTER_ROW, filter)) {
        this.focusActive(false);
        return;
      }
      if (this.model.state.session) this.leave();
      this.setActive(FILTER_ROW, filter);
      this.syncTabStop();
      return;
    }
    // The row of totals: the rows are left, as for any place outside them.
    if (this.totalRow.motif.isEventFrom(e)) {
      if (this.editor && !this.commitEditor()) return;
      if (this.model.state.session) this.leave();
      return;
    }
    const group = this.body.groupRowFrom(e) ?? this.body.footerRowFrom(e);
    if (group) {
      if (group.index < 0) return;
      if (!this.canMoveTo(group.index, this.model.state.activeField)) {
        this.focusActive(false);
        return;
      }
      if (this.editor && !this.commitEditor()) return;
      if (this.model.state.session) this.leave();
      this.setActive(group.index, this.model.state.activeField);
      this.syncTabStop();
      return;
    }
    const header = this.headerFrom(e);
    if (header) {
      // Focus on what a header holds (a button of its own content) leaves the active cell where it is.
      if (!cameTo(header.cell, e)) return;
      if (!this.canMoveTo(HEADER_ROW, header.field)) {
        this.focusActive(false);
        return;
      }
      this.leave();
      this.setActive(HEADER_ROW, header.field);
      this.syncTabStop();
      return;
    }
    const at = this.cellFrom(e);
    if (!at || at.view.index < 0) return;
    const { view, field } = at;
    const button = this.actionButtons(view).findIndex((b) => b.motif.isEventFrom(e));
    if (button >= 0) this.actionIndex = button;
    if (!this.canMoveTo(view.index, field)) {
      this.focusActive(false);
      return;
    }
    if (this.editor) {
      const same = this.editTarget?.rowId === view.rowId && this.editTarget?.field === field;
      if (!same && !this.commitEditor()) return;
    }
    if (this.model.state.session && view.rowId !== this.model.state.session) this.leave();
    this.setActive(view.index, field);
    this.syncTabStop();
  }

  private onFocusOut(e: FocusEvent) {
    const vp = this.viewportPart;
    if (vp && focusGoesInto(vp, e)) return;
    const next = e.relatedTarget;
    this.tip.hide();
    if (this.model.state.adjust) this.endAdjust(true);
    if (this.formEdit) return;
    // Leaving the rows ends the edit; focus that only moved inside the grid's own work comes back at
    // once, and switching windows keeps everything as it is.
    if (!next && !windowHasFocus(this)) return;
    queueMicrotask(() => {
      const rows = this.shell?.vp;
      if (!this.isDisposed && !(rows && holdsFocus(rows))) this.leave();
    });
  }

  /** A click on a cell of another row: leave the current row first (it may block or wait). */
  private onPointerDown(e: PointerEvent) {
    this.pressedAt = performance.now();
    // The middle button scrolls the rows by dragging (`mouseScroll`), and does nothing else in them.
    if (e.button === 1) this.mouseScroll.press(e);
    if (e.button !== 0) return;
    const { activeRow, activeField } = this.model.state;
    this.pressFrom = { row: activeRow, field: activeField };
    // A row taken to be moved is not selected by dragging, and a drag that scrolls the rows selects nothing.
    if (!this.rowDrag.press(e) && !this.mouseScroll.press(e)) this.dragSelect.press(e);
    if (this.fromRowContent(e)) return;
    const group = this.body.groupRowFrom(e) ?? this.body.footerRowFrom(e);
    if (group && group.index >= 0) {
      // Leaving the row being edited for a group row or footer may block or wait, as for any row.
      const st = this.model.state;
      if (st.busy || st.session) e.preventDefault();
      if (!st.busy && st.session) this.navigate(group.index, st.activeField, { reveal: false });
      return;
    }
    const at = this.cellFrom(e);
    if (!at || at.view.index < 0) return;
    const st = this.model.state;
    if (st.busy) {
      e.preventDefault();
      return;
    }
    if (!st.session || at.view.rowId === st.session) return;
    e.preventDefault();
    this.navigate(at.view.index, at.field, { reveal: false });
  }

  private onDoubleClick(e: MouseEvent) {
    if (this.fromRowContent(e)) return;
    const group = this.body.groupRowFrom(e);
    if (group?.node && group.index >= 0) {
      this.askClick(e, true, group.cellPart, group.part, group.index, group.node.field, group.node);
      return;
    }
    const footer = this.body.footerRowFrom(e);
    if (footer?.node && footer.index >= 0) {
      const at = this.footerCellFrom(footer, e);
      this.askClick(e, true, at?.cell ?? footer.part, footer.part, footer.index, at?.field ?? '', footer.node);
      return;
    }
    if (this.clickedTotals(e, true)) return;
    const at = this.cellFrom(e);
    if (!at || at.view.index < 0) return;
    const { view, field } = at;
    if (!this.askClick(e, true, at.cell, view.part, view.index, field, null)) return;
    if (view.index !== this.model.state.activeRow || this.columnSetting(field, 'startEditAction') !== 'dblClick') return;
    this.startEdit();
  }

  /** The click events of a cell and of its row (the app gets their elements); whether the grid may go on with its own handling. */
  private askClick(e: MouseEvent, double: boolean, cell: ComponentBase, rowPart: ComponentBase, index: number, field: string, group: GroupNode | null, rowType = this.rowTypeOf(index)): boolean {
    const { model } = this;
    const ev = model.events;
    const row = group || rowType === 'totalFooter' ? undefined : model.rowAt(index);
    const groupKey = group ? [...group.path] : undefined;
    const cellOk = ev.ask(double ? ev.cellDblClick : ev.cellClick, () => ({ field, row, rowIndex: index, rowType, groupKey, part: cell, event: e, cancel: false }));
    const rowOk = ev.ask(double ? ev.rowDblClick : ev.rowClick, () => ({ row, rowIndex: index, rowType, groupKey, part: rowPart, event: e, cancel: false }));
    return cellOk && rowOk;
  }

  /** A click on the row of totals: its cell's and its row's events (`rowType: 'totalFooter'`). */
  private clickedTotals(e: MouseEvent, double: boolean): boolean {
    const row = this.totalRow;
    if (!row.motif.isEventFrom(e)) return false;
    const at = this.totalCellFrom(e);
    this.askClick(e, double, at?.cell ?? row, row, this.model.count, at?.field ?? '', null, 'totalFooter');
    return true;
  }

  /** A right click on a row: its menu, when `onContextMenuPreparing` gives it items. */
  private onContextMenu(e: MouseEvent) {
    if (this.fromRowContent(e)) return;
    const group = this.body.groupRowFrom(e);
    const footer = group ? undefined : this.body.footerRowFrom(e);
    const at = group || footer ? null : this.cellFrom(e);
    const cell = group ? group.cellPart : footer ? footer.part : at?.cell;
    const index = group ? group.index : footer ? footer.index : (at?.view.index ?? -1);
    if (!cell || index < 0) return;
    const field = group?.node?.field ?? at?.field ?? '';
    // A data row's menu belongs to that row: it becomes the active one (the selection stays).
    if (!group && !footer && index !== this.model.state.activeRow) this.navigate(index, field, { reveal: false });
    // Sent by a key, it has no point: the menu opens at the cell.
    const fromKeys = e.button !== 2 && e.clientX === 0 && e.clientY === 0;
    if (this.openRowMenu(index, field, cell, fromKeys ? null : { x: e.clientX, y: e.clientY })) e.preventDefault();
  }

  /**
   * A row's menu: the row's actions, and what `onContextMenuPreparing` makes of them. It opens at the pointer (`at`), or
   * at the cell for a key. Returns whether it opened.
   */
  private openRowMenu(index: number, field: string, anchor: ComponentBase, at: Point | null = null): boolean {
    const { model } = this;
    const row = model.groupAt(index) || model.footerAt(index) ? undefined : model.rowAt(index);
    const own = row !== undefined && !model.state.busy ? untracked(() => this.actionMenuItems(row)) : [];
    const items = this.prepareMenu('row', field, index, row, own);
    if (!items?.length) return false;
    const label = model.text('gridRowMenu');
    if (at) this.moreMenu.openAt(at, items, anchor, label);
    else this.moreMenu.open(items, anchor, label);
    return true;
  }

  /** The items of a menu about to open, as `onContextMenuPreparing` leaves them; `null` when it cancels. */
  private prepareMenu(target: 'header' | 'row', field: string, rowIndex: number, row: T | undefined, items: MenuItem[]): MenuItem[] | null {
    const ev = this.model.events;
    if (!ev.listened(ev.contextMenuPreparing)) return items;
    const e = { target, field, row, rowIndex, items: [...items], cancel: false };
    ev.contextMenuPreparing.fire(e);
    return e.cancel ? null : e.items;
  }

  /** `onKeyHandling`: whether the grid may handle the key. */
  private askKey(e: KeyboardEvent): boolean {
    const { model } = this;
    const st = model.state;
    return model.events.ask(model.events.keyHandling, () => ({ event: e, rowIndex: st.activeRow, field: st.activeField, cancel: false }));
  }

  private onClick(e: MouseEvent) {
    if (this.fromRowContent(e)) return;
    const pressed = this.actionFrom(e);
    if (pressed) {
      this.pressAction(pressed.view, pressed.button);
      return;
    }
    const filter = this.filterRow.cellFrom(e);
    if (filter?.conditionPart?.motif.isEventFrom(e)) {
      this.openConditions(filter.field);
      return;
    }
    const group = this.body.groupRowFrom(e);
    if (group?.node && group.index >= 0) {
      if (!this.askClick(e, false, group.cellPart, group.part, group.index, group.node.field, group.node)) return;
      // The arrow opens and closes; with `groupExpandMode: 'rowClick'` the whole row does.
      const { model } = this;
      if (model.canCollapse(group.node) && (group.arrowPart.motif.isEventFrom(e) || model.expandModeOf(group.node) === 'rowClick')) {
        this.toggleGroup(group.node, !model.groups.isExpanded(group.node));
      }
      return;
    }
    const footer = this.body.footerRowFrom(e);
    if (footer?.node && footer.index >= 0) {
      const at = this.footerCellFrom(footer, e);
      this.askClick(e, false, at?.cell ?? footer.part, footer.part, footer.index, at?.field ?? '', footer.node);
      return;
    }
    if (this.clickedTotals(e, false)) return;
    const at = this.cellFrom(e);
    if (!at || at.view.index < 0) return;
    const { view, field } = at;
    if (!this.askClick(e, false, at.cell, view.part, view.index, field, null)) return;
    // A tree's arrow opens and closes the rows below its row, and leaves the selection as it is.
    if (view.toggle?.motif.isEventFrom(e)) {
      const node = this.model.treeNodeAt(view.index);
      if (node) this.toggleTreeNode(node, !this.model.tree!.isOpen(node.id));
      return;
    }
    // The expand cell opens and closes the row's details, and leaves the selection as it is; so does the "…" cell with the adaptive detail.
    if (field === EXPAND_FIELD) {
      if (this.model.details.enabled) this.toggleDetail(view.index, !this.model.isDetailOpen(view.index));
      return;
    }
    if (field === ADAPTIVE_FIELD) {
      this.toggleAdaptive(view.index, !this.model.adaptive.isOpen(view.rowId));
      return;
    }
    // The check box of a yes/no cell changes its value, and leaves the selection as it is.
    if (view.valueCheck(field)?.motif.isEventFrom(e) && this.toggleCell(view.index, field)) return;
    // With cell ranges, clicks on the cells draw them; rows are selected from the check box column.
    if (this.cellMode() && field !== SELECT_FIELD) this.clickCells(e, view.index, field);
    else this.clickSelect(e, view, field);
    const { model } = this;
    if (!model.columns.isInternal(field) && this.columnSetting(field, 'startEditAction') === 'click' && view.index === model.state.activeRow && field === model.state.activeField) this.startEdit();
  }

  /** Opens or closes a group, telling it before (it can be canceled) and after. */
  private toggleGroup(node: GroupNode, open: boolean): boolean {
    const { model } = this;
    if (model.groups.isExpanded(node) === open) return false;
    const ev = model.events;
    const e: GridRowExpandingEventArgs = { kind: 'group', key: [...node.path], cancel: false };
    (open ? ev.rowExpanding : ev.rowCollapsing).fire(e);
    if (e.cancel || !model.setGroupExpanded(node, open)) return false;
    (open ? ev.rowExpanded : ev.rowCollapsed).fire({ kind: 'group', key: [...node.path] });
    return true;
  }

  /** Opens or closes the details of grid row `i`, telling it before (it can be canceled) and after. */
  private toggleDetail(i: number, open: boolean): boolean {
    const { model } = this;
    const id = model.detailId(i);
    const row = model.rowAt(i);
    if (id === undefined || row === undefined || model.isDetailOpen(i) === open) return false;
    const key = model.data.source.adapter.keyOf(row);
    const ev = model.events;
    const e: GridRowExpandingEventArgs = { kind: 'detail', key, row, cancel: false };
    (open ? ev.rowExpanding : ev.rowCollapsing).fire(e);
    if (e.cancel) return false;
    // Focus in the details goes back to their row before they close.
    const detail = this.body.detailAt(i);
    if (!open && detail && holdsFocus(detail.part)) this.backToRow(i);
    model.details.setOpen(id, key, open);
    this.body.relayout(true);
    (open ? ev.rowExpanded : ev.rowCollapsed).fire({ kind: 'detail', key, row });
    return true;
  }

  /**
   * Keys on the expand cell: `toggleKeys` open and close the details; with `arrowKeys` Right opens
   * closed ones and Left closes open ones (otherwise they move, as on any cell).
   */
  private onExpandKey(e: KeyboardEvent, row: number): boolean {
    const { model } = this;
    if (e.ctrlKey || e.metaKey || e.altKey || !model.details.enabled || model.detailId(row) === undefined) return false;
    const options = model.details.options;
    const open = model.isDetailOpen(row);
    if (options.get('toggleKeys').includes(e.key)) {
      e.preventDefault();
      this.toggleDetail(row, !open);
      return true;
    }
    if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !e.shiftKey && options.get('arrowKeys')) {
      const forward = (e.key === 'ArrowRight') !== isRtl(this);
      if (forward === open) return false;
      e.preventDefault();
      this.toggleDetail(row, forward);
      return true;
    }
    return false;
  }

  /** Focus went into a row's details: that row becomes the active one, as if focus were on it. */
  private enterDetail(detail: DetailRow<T>) {
    const { model } = this;
    const i = detail.index;
    this.tip.hide();
    if (i < 0) return;
    if (this.editor && !this.commitEditor()) this.closeEditor();
    if (model.state.session && model.state.session !== model.rowIdAt(i)) this.leave();
    if (i !== model.state.activeRow && this.canMoveTo(i, model.state.activeField)) this.setActive(i, model.state.activeField);
    this.syncTabStop();
  }

  /**
   * Keys in a row's details belong to their content. What it leaves: Escape, and Shift+Tab on its
   * first stop, go back to the row; Tab on its last stop leaves the grid; on the details' own cell
   * Tab and Enter go into the content.
   */
  private onDetailKey(e: KeyboardEvent, detail: DetailRow<T>) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const cell = detail.cellPart;
    const onCell = isFocused(cell);
    if (e.key === 'Escape') {
      e.preventDefault();
      this.backToRow(detail.index);
    } else if (e.key === 'Tab') {
      // The grid moves focus among the content's stops itself, so it knows when one of the ends is passed.
      e.preventDefault();
      if (e.shiftKey) {
        if (onCell || !focusStopIn(cell, 'previous')) this.backToRow(detail.index);
      } else if (!focusStopIn(cell, 'next')) this.tabOnFrom(detail);
    } else if (e.key === 'Enter' && onCell && (focusStopIn(cell, 'first') || focusFirstIn(cell))) {
      e.preventDefault();
    }
  }

  /** Focus into a row's details: their first stop, else their cell. */
  private focusDetail(detail: DetailRow<T>) {
    if (!focusStopIn(detail.cellPart, 'first')) focusOn(detail.cellPart);
  }

  /**
   * Tab on the last stop of a row's adaptive detail or details: into the row's details after it;
   * from an adaptive detail whose row is being edited, on to the next row's cells, as Tab goes in
   * edit mode; else out of the grid.
   */
  private tabOnFrom(detail: DetailRow<T>) {
    const { model } = this;
    const under = this.body.detailsUnder(detail.index);
    const next = under[under.indexOf(detail) + 1];
    if (next) {
      this.focusDetail(next);
      return;
    }
    const i = detail.index;
    if (detail.kind === 'adaptive' && i >= 0 && model.state.session === model.rowIdAt(i)) {
      const fields = this.editableFields(i);
      this.setActive(i, fields[fields.length - 1] ?? model.state.activeField);
      this.moveWithTab(1, true);
      return;
    }
    this.moveFocusOut(true);
  }

  /** Focus back on grid row `i` (the active cell's column), from its details. */
  private backToRow(i: number) {
    const st = this.model.state;
    if (i >= 0 && i !== st.activeRow) {
      if (!this.canMoveTo(i, st.activeField)) return;
      this.setActive(i, st.activeField);
    }
    this.focusActive(true);
  }

  /** Tab with details in the body: into the details of the row it is on, else out of the grid (never into another row's details). */
  private tabFromRow(e: KeyboardEvent, row: number) {
    e.preventDefault();
    const detail = row >= 0 && !e.shiftKey ? this.body.detailsUnder(row)[0] : undefined;
    if (detail) this.focusDetail(detail);
    else this.moveFocusOut(!e.shiftKey);
  }

  /** Focus in a row's details goes back to the row (before every detail closes). */
  private leaveDetails() {
    const detail = this.body.focusedDetail();
    if (detail?.kind === 'detail') this.backToRow(detail.index);
  }

  /** Focus in the adaptive detail goes back to its row (before it closes). */
  private leaveAdaptive() {
    const detail = this.body.focusedDetail();
    if (detail?.kind === 'adaptive') this.backToRow(detail.index >= 0 ? detail.index : this.model.adaptiveIndex());
  }

  /**
   * Opens or closes the adaptive detail of grid row `i` (a data or new row, while columns are
   * hidden), telling it before (it can be canceled) and after. Another row's open one closes first.
   */
  private toggleAdaptive(i: number, open: boolean): boolean {
    const { model } = this;
    const a = model.adaptive;
    const rowId = model.rowIdAt(i);
    const row = model.rowAt(i);
    if (rowId === undefined || row === undefined || model.groupAt(i) || model.footerAt(i) || a.isOpen(rowId) === open) return false;
    if (open && (!model.columns.state.adaptive.length || !this.closeAdaptive())) return false;
    const key = this.getKeyByRowIndex(i);
    const ev = model.events;
    if (!ev.ask(open ? ev.adaptiveDetailRowExpanding : ev.adaptiveDetailRowCollapsing, () => ({ row, key, rowIndex: i, cancel: false }))) return false;
    const detail = this.body.adaptiveAt(i);
    if (!open && detail && holdsFocus(detail.part)) this.backToRow(i);
    if (open) a.open(rowId, key);
    else a.close();
    this.body.relayout(true);
    ev.tell(open ? ev.adaptiveDetailRowExpanded : ev.adaptiveDetailRowCollapsed, () => ({ row, key, rowIndex: i }));
    return true;
  }

  /** Closes the adaptive detail that is open (as the user would, when its row is there). */
  private closeAdaptive(): boolean {
    const { model } = this;
    const id = model.adaptive.state.rowId;
    if (id === null) return true;
    const i = model.adaptiveIndex();
    if (i >= 0) return this.toggleAdaptive(i, false);
    model.adaptive.close();
    this.body.relayout(true);
    return true;
  }

  /** Keys on the "…" cell: `toggleKeys` open and close the adaptive detail. */
  private onAdaptiveKey(e: KeyboardEvent, row: number): boolean {
    const { model } = this;
    if (e.ctrlKey || e.metaKey || e.altKey || !model.adaptive.options.get('toggleKeys').includes(e.key)) return false;
    e.preventDefault();
    this.toggleAdaptive(row, !model.adaptive.isOpen(model.rowIdAt(row)));
    return true;
  }

  /** Editing a row whose hidden columns it can fill opens its adaptive detail (`expandOnEdit`, the `'row'` edit mode); leaving the row closes it. */
  private openAdaptiveForEdit(i: number) {
    const { model } = this;
    const a = model.adaptive;
    const rowId = model.rowIdAt(i);
    const row = model.rowAt(i);
    if (!rowId || row === undefined || a.isOpen(rowId) || model.editMode !== 'row' || !a.options.get('expandOnEdit') || !a.options.get('editors')) return;
    const isNew = model.isNew(rowId);
    if (!model.columns.state.adaptive.some((f) => model.columns.canFill(f, row, isNew))) return;
    if (this.toggleAdaptive(i, true)) a.state.auto = true;
    this.model.notices.tell('adaptive');
  }

  /** The adaptive detail's form under grid row `i`, while it is drawn. */
  private adaptiveFormAt(i: number): AdaptiveForm<T> | null {
    const content = this.body.adaptiveAt(i)?.component;
    return content instanceof AdaptiveForm ? content : null;
  }

  /** What a row's adaptive detail holds: the hidden columns' values, editors where the row can be edited in its cells. */
  private adaptiveForm(rowId: string, row: T): AdaptiveForm<T> {
    const { model } = this;
    return new AdaptiveForm<T>(model, rowId, row, {
      save: () => undefined,
      cancel: () => {
        const i = model.adaptiveIndex();
        if (i >= 0) this.backToRow(i);
      },
      prepare: (field, r, c, isNew, options) => this.editorPreparing(field, r, c, isNew, options),
      prepared: (field, r, c, isNew, editor) => this.editorPrepared(field, r, c, isNew, editor, 'adaptive'),
      // Its editors edit the row as its cells do: the row becomes the one being edited.
      begin: () => {
        const st = model.state;
        if (st.session === rowId || st.busy) return;
        if (this.editor && !this.commitEditor()) this.closeEditor();
        if (st.session) this.leave();
        model.setSession(rowId, row);
      },
      kept: () => {
        if (this.savesEachCell(rowId) && model.state.session === rowId) this.leaveRowThen(() => undefined);
      },
    });
  }

  /**
   * Keys on a group row: `groupToggleKeys` (Enter and Space) open or close it; with `groupArrowKeys`
   * Right opens it, or goes to its first row when it is open, and Left closes it, or goes to the
   * group it is in. Keys that edit do nothing there.
   */
  private onGroupKey(e: KeyboardEvent, row: number, node: GroupNode): boolean {
    const { model } = this;
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    const open = model.groups.isExpanded(node);
    const can = model.canCollapse(node);
    if (model.settings.get('groupToggleKeys').includes(e.key)) {
      e.preventDefault();
      if (can) this.toggleGroup(node, !open);
      return true;
    }
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowLeft': {
        if (e.shiftKey || !model.settings.get('groupArrowKeys')) return false;
        e.preventDefault();
        const forward = (e.key === 'ArrowRight') !== isRtl(this);
        if (forward && !open && can) this.toggleGroup(node, true);
        else if (forward && open) this.navigate(model.stepRow(row, 1), model.state.activeField);
        else if (!forward && open && can) this.toggleGroup(node, false);
        else if (!forward && node.level > 0) {
          for (let i = row - 1; i >= 0; i--) {
            const above = model.groupAt(i);
            if (above && above.level === node.level - 1) {
              this.navigate(i, model.state.activeField);
              break;
            }
          }
        }
        return true;
      }
      case 'F2':
      case 'Delete':
      case 'Backspace':
        e.preventDefault();
        return true;
      default:
        return e.key.length === 1;
    }
  }

  private hasMenu(field: string): boolean {
    const cols = this.model.columns;
    return (cols.defs.has(field) || cols.isBand(field)) && cols.can(field, 'menu') && this.menu.hasEntries(field);
  }

  private openMenu(field: string, anchor: ComponentBase) {
    this.setActive(HEADER_ROW, field);
    this.syncTabStop();
    this.menu.open(field, anchor, this.headerAnchor(field), (items) => this.prepareMenu('header', field, HEADER_ROW, undefined, items));
  }

  /** A column's or a band's header, where a menu opens and where focus goes back to. */
  private headerAnchor(field: string): ComponentBase {
    return this.headerCellOf(field) ?? this;
  }

  /**
   * Keys on a band's header: Left and Right (Home, End) go along the bands of its row, Up to the band
   * it is in, Down to the first column or band under it; Alt+Down and the context menu key open its
   * menu.
   */
  private onBandKey(e: KeyboardEvent, id: string) {
    const cols = this.model.columns;
    const visible = cols.visible();
    const row = cols
      .shownBands(visible)
      .filter((b) => b.depth === cols.depthOf(id))
      .sort((a, b) => a.first - b.first)
      .map((b) => b.id);
    const at = row.indexOf(id);
    let to: string | null | undefined;
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowLeft':
        to = row[at + ((e.key === 'ArrowRight') !== isRtl(this) ? 1 : -1)];
        break;
      case 'Home':
        to = row[0];
        break;
      case 'End':
        to = row[row.length - 1];
        break;
      case 'ArrowUp':
        to = cols.bandOf(id);
        break;
      case 'ArrowDown': {
        if (e.altKey) {
          e.preventDefault();
          if (this.hasMenu(id)) this.openMenu(id, this.headerAnchor(id));
          return;
        }
        const first = cols.leavesIn(id, visible)[0];
        to = first === undefined ? undefined : cols.childOf(first, id);
        break;
      }
      case 'ContextMenu':
      case 'F10':
        if (e.key === 'F10' && !e.shiftKey) return;
        e.preventDefault();
        if (this.hasMenu(id)) this.openMenu(id, this.headerAnchor(id));
        return;
      case 'Enter':
      case ' ':
        e.preventDefault();
        return;
      default:
        return;
    }
    e.preventDefault();
    if (to) this.navigate(HEADER_ROW, to);
  }

  /** Every visible, resizable column fitted to its content; `told`: the user asked, so the layout change is told once they are. */
  private fitAll(told: boolean) {
    const cols = this.model.columns;
    // Virtual columns: every column gets its cells while they are measured.
    this.model.columnWindow.everything = true;
    this.updateColumns();
    this.fitColumns(cols.visible().filter((field) => cols.can(field, 'resizable')), true, told, true);
  }

  /**
   * Fits columns to their header and the rows shown now, measured with the window's next reads. In `'nextColumn'`
   * mode the next column gives or takes the difference, unless `alone`. `told`: the layout change is told once the
   * widths are written; `all`: every column got its cells for it (see `fitAll`).
   */
  private fitColumns(fields: readonly string[], alone: boolean, told: boolean, all = false) {
    const fitting = (this.fitting ??= { fields: new Map(), all: false, told: false });
    for (const field of fields) fitting.fields.set(field, alone);
    fitting.all ||= all;
    fitting.told ||= told;
    // The texts of the headers and cells are measured first, in the grid's font; the fit reads the round after.
    const texts = new Set<string>();
    for (const field of fields) {
      const title = this.header.titleText(field);
      if (title) texts.add(title);
      for (const cell of this.body.renderedCells(field)) if (cell.text) texts.add(cell.text);
    }
    const list = [...texts];
    textWidths(this, list, (widths) => {
      list.forEach((value, i) => this.fitWidths.set(value, widths[i]));
      measure(this, this.readFits, this.writeFits);
    });
  }

  /** The widths of the texts the columns being fitted show, by text. */
  private readonly fitWidths = new Map<string, number>();

  private readonly readFits = (): (ColumnFit | null)[] => [...(this.fitting?.fields ?? [])].map(([field, alone]) => this.fitOf(field, alone));

  private readonly writeFits = (fits: (ColumnFit | null)[]) => {
    const fitting = this.fitting;
    this.fitting = null;
    this.fitWidths.clear();
    if (!fitting) return;
    const cols = this.model.columns;
    for (const fit of fits) {
      if (fit?.next) cols.resizeWithNext(fit.field, fit.next, fit.total, fit.width);
      else if (fit) cols.resize(fit.field, fit.width);
    }
    if (fitting.all) {
      this.model.columnWindow.everything = false;
      this.updateColumns();
    }
    if (fitting.told) this.model.layoutChanged();
    else if (fitting.all) this.model.keepLayout();
  };

  /** The width a column's content takes, and the next column that gives or takes the difference (unless `alone`); reads only. */
  private fitOf(field: string, alone: boolean): ColumnFit | null {
    const header = this.header.cellPart(field);
    if (!header) return null;
    const title = this.header.titlePart(field);
    const beside = this.header.besideTitle(field);
    const widthOf = (text: string | undefined, part: ComponentBase) => (text === undefined ? contentWidth(part) : (this.fitWidths.get(text) ?? 0));
    // The title whole, with what stands beside it: also while the buttons show.
    let width = title && beside !== null ? beside + widthOf(this.header.titleText(field), title) : boxOf(header).offsetWidth;
    for (const cell of this.body.renderedCells(field)) {
      const style = styleOf(cell.part, ['padding-left', 'padding-right']);
      const pad = parseFloat(style['padding-left']) + parseFloat(style['padding-right']) || 0;
      width = Math.max(width, widthOf(cell.text, cell.part) + pad);
    }
    const next = alone ? undefined : this.model.columns.partnerOf(field);
    return { field, width: Math.ceil(width) + 2, next, total: next ? this.header.shownWidth(field) + this.header.shownWidth(next) : 0 };
  }

  /** A chip dropped on the headers at place `index` (the panel asked `groupDropping`): the column is ungrouped and, when it can move, put there. */
  private dropOnHeaders(field: string, index: number) {
    const { model } = this;
    const cols = model.columns;
    model.ungroup(field, true);
    if (index >= 0 && cols.can(field, 'movable') && cols.move(field, index)) model.layoutChanged();
  }

  /** Keyboard move or resize, from the column menu. */
  private startAdjust(kind: 'move' | 'resize', field: string) {
    const { model } = this;
    const cols = model.columns;
    model.state.adjust = { kind, field, original: kind === 'move' ? [...cols.state.order] : { width: { ...cols.state.width }, flex: { ...cols.state.flex } } };
    this.model.stateChanged('adjust');
    if (kind === 'resize') {
      // Steps start from the widths on screen: a flexing column is wider than its setting.
      const shown = this.header.shownWidth(field);
      const next = cols.partnerOf(field);
      if (next) cols.resizeWithNext(field, next, shown + this.header.shownWidth(next), shown);
      else cols.resize(field, shown);
    }
    this.setActive(HEADER_ROW, field);
    this.focusActive(true);
    model.announce(model.text(kind === 'move' ? 'gridMovingHint' : 'gridResizingHint', { title: cols.title(field) }));
  }

  private endAdjust(keep: boolean) {
    const adjust = this.model.state.adjust;
    if (!adjust) return;
    this.model.state.adjust = null;
    this.model.stateChanged('adjust');
    const cols = this.model.columns;
    if (!keep) {
      if (adjust.kind === 'move') cols.state.order = adjust.original as string[];
      else {
        const { width, flex } = adjust.original as { width: Record<string, number>; flex: Record<string, number> };
        cols.state.width = width;
        cols.state.flex = flex;
      }
      this.model.notices.tell('columns');
      return;
    }
    this.model.layoutChanged();
  }

  private onAdjustKey(e: KeyboardEvent): boolean {
    const { model } = this;
    const adjust = model.state.adjust!;
    const cols = model.columns;
    const title = cols.title(adjust.field);
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const forward = (e.key === 'ArrowRight') !== isRtl(this);
      if (adjust.kind === 'move') {
        cols.moveBy(adjust.field, forward ? 1 : -1);
        const beside = cols.siblings(adjust.field);
        model.announce(model.text('gridMovedTo', { title, position: beside.indexOf(adjust.field) + 1, count: beside.length }));
      } else {
        const step = model.settings.get(e.shiftKey ? 'resizeFineStep' : 'resizeStep');
        // The arrow moves the edge the handle is on: the start edge of a column pinned to the end.
        const grow = forward !== (cols.sideOf(adjust.field) === 'end');
        const px = cols.width(adjust.field) + (grow ? step : -step);
        const next = cols.partnerOf(adjust.field);
        const w = next ? cols.resizeWithNext(adjust.field, next, cols.width(adjust.field) + cols.width(next), px) : cols.resize(adjust.field, px);
        model.announce(model.text('gridWidthIs', { title, width: w }));
      }
      this.focusActive(true);
      return true;
    }
    if (e.key === 'Enter') {
      this.endAdjust(true);
      return true;
    }
    if (e.key === 'Escape') {
      this.endAdjust(false);
      return true;
    }
    if (e.key === 'Tab') this.endAdjust(true);
    return false;
  }

  /**
   * Up and Down in a text, number, date or check box editor keep the value and move to the row
   * above or below; taken before the editor sees them (a number box would step its value).
   */
  private onEditorCapture(e: KeyboardEvent) {
    // Keys in a row's details are their content's.
    if (this.body.detailFrom(e)) return;
    // Every key in the rows comes here first: the app may take it.
    if (!this.askKey(e)) {
      this.skippedKey = e;
      return;
    }
    const ed = this.editor;
    // Escape on a lookup's or a list's closed list ends the edit (the list would empty a field that has a clear button);
    // text typed in a list goes first.
    if ((ed?.kind === 'lookup' || ed?.kind === 'tags') && e.key === 'Escape' && this.toEditorInput(ed, e) && !ed.listOpen && !ed.typing) {
      e.preventDefault();
      e.stopPropagation();
      this.cancelEdit();
      return;
    }
    if (!ed || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (ed.kind === 'list' || ed.kind === 'lookup' || ed.kind === 'tags' || ed.kind === 'custom' || !this.toEditorInput(ed, e)) return;
    e.preventDefault();
    e.stopPropagation();
    if (this.model.state.busy) return;
    const st = this.model.state;
    const next = this.model.stepRow(st.activeRow, e.key === 'ArrowUp' ? -1 : 1);
    if (next !== st.activeRow) this.navigate(next, st.activeField);
    else this.commitEditor();
  }

  /** Keys inside an open editor; the editor has had them first. */
  private onEditorKey(e: KeyboardEvent) {
    const ed = this.editor!;
    if (e.key === 'Tab') {
      e.preventDefault();
      this.moveWithTab(e.shiftKey ? -1 : 1);
      return;
    }
    // Keys the editor used, and keys in its own popup, are its own.
    if (e.defaultPrevented || ed.ownsKey(e) || (ed.kind !== 'custom' && !this.toEditorInput(ed, e))) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.cancelEdit();
    } else if (e.key === 'Enter' && !e.altKey) {
      e.preventDefault();
      this.finishEdit(this.model.settings.get('enterMoves'));
    }
  }

  private onKey(e: KeyboardEvent) {
    if (this.skippedKey === e) {
      this.skippedKey = null;
      return;
    }
    const detail = this.body.detailFrom(e);
    if (detail) {
      this.onDetailKey(e, detail);
      return;
    }
    const { model } = this;
    const st = model.state;
    if (st.busy) {
      if (e.key !== 'Tab') e.preventDefault();
      return;
    }
    if (this.fromEditor(e)) {
      this.onEditorKey(e);
      return;
    }
    const filter = this.filterRow.cellFrom(e);
    if (filter && !cameTo(filter.part, e) && this.onFilterEditorKey(e, filter)) return;
    const pressed = this.actionFrom(e);
    if (pressed && this.onActionKey(e, pressed.view, pressed.button)) return;
    // Keys on what a part holds (a field of the app's in a cell) are not the grid's.
    if (!pressed && !this.toOwnPart(e)) return;
    if (st.adjust) {
      if (this.onAdjustKey(e)) e.preventDefault();
      return;
    }
    if (st.activeRow === HEADER_ROW && model.columns.isBand(st.activeField)) {
      this.onBandKey(e, st.activeField);
      return;
    }
    const visible = model.columns.visible();
    if (!visible.length) return;
    const first = model.firstRow();
    const last = model.lastRow();
    const hasRows = first >= 0;
    let row = st.activeRow;
    let col = Math.max(0, visible.indexOf(st.activeField));
    const rtl = isRtl(this);
    const ctrl = e.ctrlKey || e.metaKey;
    const onRow = row >= 0;
    const filters = model.showsFilterRow();
    const mode = model.settings.get('selection');
    const field = st.activeField;

    const group = onRow ? model.groupAt(row) : null;
    if (group && this.onGroupKey(e, row, group)) return;
    if (onRow && !group && this.rowDrag.onKey(e, row)) return;
    if (onRow && !group && model.tree && this.onTreeKey(e, row, field)) return;
    if (onRow && !group && field === EXPAND_FIELD && this.onExpandKey(e, row)) return;
    if (onRow && !group && field === ADAPTIVE_FIELD && this.onAdaptiveKey(e, row)) return;
    // With details in the body, Tab goes into the row's own details or out of the grid, not into another row's.
    if (e.key === 'Tab' && !ctrl && !e.altKey && this.body.drawnDetails().length) {
      this.tabFromRow(e, row);
      return;
    }
    // A group footer is read, not edited: keys that edit or select do nothing there.
    if (onRow && !group && model.footerAt(row) && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key.length === 1 || model.settings.get('editKeys').includes(e.key) || model.settings.get('clearKeys').includes(e.key) || e.key === 'Backspace')) {
      e.preventDefault();
      return;
    }

    const cellMode = this.cellMode();
    const ranges = model.cellRanges;
    if (cellMode && onRow && isChord(model.settings.get('selectAllCellsKeys'), e)) {
      e.preventDefault();
      this.selectAllCells();
      return;
    }
    if (cellMode && !ranges.empty && isChord(model.settings.get('clearCellSelectionKeys'), e)) {
      e.preventDefault();
      ranges.clear();
      model.announce(model.text('gridCellSelectionCleared'));
      return;
    }
    if (ctrl && !e.altKey && e.key.toLowerCase() === 'a' && mode === 'multiple' && model.settings.get('selectAll')) {
      e.preventDefault();
      if (this.pageScope) this.selectScope(true);
      else this.selectAll();
      return;
    }
    if (ctrl && !e.altKey && !e.shiftKey && (e.key.toLowerCase() === 'c' || e.code === 'KeyC')) {
      if (this.copy()) e.preventDefault();
      return;
    }
    if (ctrl && !e.altKey && !e.shiftKey && (e.key.toLowerCase() === 'v' || e.code === 'KeyV')) {
      if (onRow && model.settings.get('paste')) this.armPaste();
      return;
    }
    if ((onRow || row === FILTER_ROW) && model.settings.get('clearKeys').includes(e.key)) {
      if (row === FILTER_ROW) {
        e.preventDefault();
        model.filters.clear(field, 'row');
      } else if (cellMode && !ranges.empty) {
        e.preventDefault();
        this.clearRangeCells();
      } else if (this.writeActiveCell(() => null)) e.preventDefault();
      return;
    }
    if (onRow && model.settings.get('editKeys').includes(e.key)) {
      e.preventDefault();
      this.startEdit();
      return;
    }
    // The keys that extend the cell range (`extendCellsKeys`) move its far corner; a plain move starts over.
    if (cellMode && onRow && this.extendCellsByKey(e)) return;
    if (cellMode && MOVE_KEYS.has(e.key) && !e.altKey && !e.shiftKey && !ranges.empty) ranges.clear();
    // Multiple selection: a row in or out, or the rows from the anchor as the active row moves.
    if (onRow && mode !== 'none' && isChord(model.settings.get('toggleRowSelectionKeys'), e)) {
      e.preventDefault();
      this.toggleSelected(row);
      return;
    }
    // While cells are selected, the rows are extended from the columns whose cells are not.
    if (onRow && mode === 'multiple' && !(cellMode && ranges.axis().includes(field)) && this.extendRowsByKey(e, row)) return;

    switch (e.key) {
      case 'ArrowRight':
        col = rtl ? col - 1 : col + 1;
        break;
      case 'ArrowLeft':
        col = rtl ? col + 1 : col - 1;
        break;
      case 'ArrowDown':
        if (e.altKey && row === HEADER_ROW) {
          e.preventDefault();
          if (this.hasMenu(field)) this.openMenu(field, this.headerAnchor(field));
          else if (model.hasHeaderFilter(field)) this.openHeaderFilter(field, this.headerAnchor(field));
          return;
        }
        if (e.altKey && row === FILTER_ROW) {
          e.preventDefault();
          this.openConditions(field);
          return;
        }
        if (row === HEADER_ROW && filters) {
          row = FILTER_ROW;
          break;
        }
        if (!hasRows) break;
        row = row < 0 ? first : model.stepRow(row, 1);
        break;
      case 'ArrowUp':
        // From a column's header up to its band's.
        if (row === HEADER_ROW && model.columns.bandOf(field) && model.columns.bandShown(model.columns.bandOf(field)!)) {
          e.preventDefault();
          this.navigate(HEADER_ROW, model.columns.bandOf(field)!);
          return;
        }
        if (row === FILTER_ROW || row === HEADER_ROW) row = HEADER_ROW;
        else if (row === first) row = filters ? FILTER_ROW : HEADER_ROW;
        else row = model.stepRow(row, -1);
        break;
      case 'Home':
        // The first data column; the row status cell is one ArrowLeft further.
        col = Math.max(0, visible.findIndex((f) => !model.columns.isInternal(f)));
        if (ctrl && hasRows) row = first;
        break;
      case 'End':
        col = visible.length - 1;
        if (ctrl && hasRows) row = last;
        // Infinite: the last row shown, and the next part.
        if (ctrl && hasRows) model.loadMore();
        break;
      case 'PageDown':
      case 'PageUp': {
        const down = e.key === 'PageDown';
        // Paged, the keys turn the page (`pageKeys`); on the last or first page they move a screen of rows.
        const turn = model.mode === 'paged' && model.settings.get('pageKeys') === 'page' && (down ? st.page < model.pageCount() - 1 : st.page > 0);
        if (turn && row >= 0) {
          e.preventDefault();
          this.page = st.page + (down ? 1 : -1);
          this.focusActive(true);
          return;
        }
        if (down ? !hasRows : row < 0) break;
        row = down ? (row < 0 ? first : model.stepRow(row, this.body.pageRows(row, true))) : model.stepRow(row, -this.body.pageRows(row, false));
        break;
      }
      case 'Enter':
      case 'F2':
        if (row === HEADER_ROW) {
          e.preventDefault();
          if (e.key === 'Enter' && field === SELECT_FIELD) {
            if (model.settings.get('selectAll')) this.toggleAll();
          } else if (e.key === 'Enter') model.toggleSort(field, e.shiftKey);
        } else if (row === FILTER_ROW) {
          e.preventDefault();
          this.filterCell(field)?.focus();
        }
        return;
      case 'Escape':
        // An editor that could not take focus (disabled by onEditorPreparing) closes first.
        if (this.editor) {
          e.preventDefault();
          this.cancelEdit();
        } else if (onRow && this.cancelRowEdits()) e.preventDefault();
        return;
      case 'Backspace':
        e.preventDefault();
        if (row === FILTER_ROW) model.filters.clear(field, 'row');
        else if (onRow && !(this.columnSetting(field, 'editOnKeyPress') && this.startEdit(''))) this.writeActiveCell(() => null);
        return;
      case 'ContextMenu':
      case 'F10':
        if (e.key === 'F10' && !e.shiftKey) return;
        if (row === HEADER_ROW && this.hasMenu(st.activeField)) {
          this.openMenu(st.activeField, this.headerAnchor(st.activeField));
          e.preventDefault();
        } else if (onRow) {
          const cell = this.cellPartAt(row, field);
          if (cell && this.openRowMenu(row, field, cell)) e.preventDefault();
        }
        return;
      case ' ':
        e.preventDefault();
        if (row === HEADER_ROW && field === SELECT_FIELD && model.settings.get('selectAll')) this.toggleAll();
        else if (row === HEADER_ROW && model.columns.showsHeaderCheck(field)) this.toggleColumn(field);
        if (row === FILTER_ROW) this.filterCell(field)?.focus();
        if (!onRow) return;
        if (mode !== 'none' && !e.shiftKey && (field === SELECT_FIELD || (!this.canFillActive() && !this.canToggleAt(row, field)))) this.toggleSelected(row);
        else if (model.columns.get(field).type === 'boolean') {
          if (!this.toggleCell(row, field)) this.writeActiveCell((v) => !v);
        }
        else if (this.columnSetting(field, 'editOnKeyPress')) this.startEdit(' ');
        return;
      default:
        if (row === FILTER_ROW && e.key.length === 1 && !ctrl && !e.altKey) {
          if (this.filterCell(field)?.focus(e.key)) e.preventDefault();
          return;
        }
        if (onRow && e.key.length === 1 && !ctrl && !e.altKey && this.columnSetting(field, 'editOnKeyPress') && this.startEdit(e.key)) e.preventDefault();
        return;
    }
    e.preventDefault();
    col = Math.max(0, Math.min(visible.length - 1, col));
    const to = visible[col];
    if (to === ACTIONS_FIELD && to !== field) this.actionIndex = e.key === 'ArrowLeft' !== rtl ? Number.MAX_SAFE_INTEGER : 0;
    this.navigate(row, to);
  }

  // Selection.

  /** The selection id and key of grid row `i`; `null` for a new row or one still loading. */
  private selectionEntry(i: number): [string, unknown] | null {
    const { model } = this;
    const row = model.rowAt(i);
    const id = model.selectId(row);
    if (row === undefined || id === undefined || model.isNew(model.rowIdAt(i))) return null;
    return [id, model.data.source.adapter.keyOf(row)];
  }

  private selectOnly(i: number) {
    const entry = this.selectionEntry(i);
    if (entry) this.model.selection.only(entry[0], entry[1], i);
  }

  private toggleSelected(i: number) {
    const sel = this.model.selection;
    if (this.model.settings.get('selection') === 'single') {
      const entry = this.selectionEntry(i);
      if (entry && sel.isSelected(entry[0])) sel.clear();
      else this.selectOnly(i);
      return;
    }
    const entry = this.selectionEntry(i);
    if (!entry) return;
    sel.toggle(entry[0], entry[1]);
    sel.setAnchor(i);
  }

  /** Shift with the arrows or a click: the rows from the anchor to `to` join the selection made before the anchor. */
  private extendSelection(from: number, to: number) {
    const sel = this.model.selection;
    if (sel.anchor < 0) sel.setAnchor(from);
    const a = Math.min(sel.anchor, to);
    const b = Math.max(sel.anchor, to);
    const rows: [string, unknown][] = [];
    for (let i = a; i <= b; i++) {
      const entry = this.model.hasRow(i) ? this.selectionEntry(i) : null;
      if (entry) rows.push(entry);
    }
    sel.extend(rows);
  }

  /** The header check box: every row of the filter, or none; with `selectAllScope: 'page'`, the rows of the scope only. */
  private toggleAll() {
    if (this.model.settings.get('selection') !== 'multiple') return;
    const all = this.allState() === true;
    if (this.pageScope) this.selectScope(!all);
    else if (all) this.clearSelection();
    else this.selectAll();
  }

  /** Whether "select all" is for the page (or the loaded rows) rather than every row of the filter. */
  private get pageScope(): boolean {
    return this.model.settings.get('selectAllScope') === 'page';
  }

  /** The rows "select all" is for with `selectAllScope: 'page'`: those of the page, or infinite those shown so far; scrolling, those loaded. */
  private scopeRows(): T[] {
    const { model } = this;
    const out: T[] = [];
    const add = (i: number) => {
      const row = model.rowAt(i);
      if (row !== undefined && !model.isNew(model.rowIdAt(i))) out.push(row);
    };
    if (model.mode !== 'virtual' && model.pageSize > 0) {
      for (const [first, end] of model.runs()) for (let i = first; i < end; i++) add(i);
      return out;
    }
    // Not place by place: a server may have a million places and a few hundred rows here.
    for (let k = 0; k < model.state.added; k++) add(model.viewOfAdded(k));
    model.data.forEachLoaded((row) => out.push(row));
    return out;
  }

  /** Selects the rows of the scope one by one, or takes them out; rows elsewhere stay as they are. */
  private selectScope(on: boolean) {
    const { model } = this;
    const { adapter } = model.data.source;
    const entries: [string, unknown][] = [];
    for (const row of this.scopeRows()) {
      const id = model.selectId(row);
      if (id !== undefined) entries.push([id, adapter.keyOf(row)]);
    }
    model.selection.setRows(entries, on);
  }

  /** What the header check box selects, as its name. */
  private allText(): string {
    const { model } = this;
    if (!this.pageScope) return model.text('gridSelectAll');
    if (model.mode === 'paged') return model.text('gridSelectPage');
    return model.text(model.mode === 'virtual' && model.data.source.loadMode === 'all' ? 'gridSelectAll' : 'gridSelectLoaded');
  }

  /** The header check box state: all, none or some. Rows in memory are counted; elsewhere rows picked one by one are "some". */
  private allState(): boolean | 'mixed' {
    const { model } = this;
    const sel = model.selection;
    if (this.pageScope) {
      if (sel.empty) return false;
      let rows = 0;
      let on = 0;
      for (const row of this.scopeRows()) {
        const id = model.selectId(row);
        if (id === undefined) continue;
        rows++;
        if (sel.isSelected(id)) on++;
      }
      return on > 0 && (on === rows || 'mixed');
    }
    const total = model.dataTotal;
    if (sel.all) return sel.size ? 'mixed' : total > 0;
    if (sel.empty) return false;
    if (model.data.source.loadMode !== 'all') return 'mixed';
    let n = 0;
    for (const row of model.data.source.rows) if (sel.isSelected(model.selectId(row))) n++;
    return n > 0 && n === model.data.source.rows.length ? true : 'mixed';
  }

  /** Rows loaded now: every row in memory, the page, or the blocks loaded. */
  private loadedRows(): T[] {
    const rows: T[] = [];
    this.model.data.forEachLoaded((row) => rows.push(row));
    return rows;
  }

  /** Whether a click or Space changes the yes/no cell of grid row `i` now. */
  private canToggleAt(i: number, field: string): boolean {
    const { model } = this;
    const row = i >= 0 ? model.rowAt(i) : undefined;
    const rowId = i >= 0 ? model.rowIdAt(i) : undefined;
    if (row === undefined || rowId === undefined || model.isPinned(rowId) || model.editsInForm) return false;
    const rec = model.edit(rowId);
    if (rec?.saving || rec?.removed) return false;
    return model.columns.canToggle(field, row, model.isNew(rowId));
  }

  /**
   * A click or Space on a yes/no cell: its value goes to the next one (unchecked, checked, and with `threeState`
   * indeterminate), on every selected row with `applyToSelected`. `onCellToggling` may keep it. The row being edited
   * is left first. One row is then edited as by its editor; with `saveOnToggle`, or for several rows, they are sent
   * together at once, except in batch mode, where they wait for `saveChanges()`. `false` when the cell cannot change.
   */
  private toggleCell(i: number, field: string): boolean {
    const { model } = this;
    const st = model.state;
    if (st.busy || !this.canToggleAt(i, field)) return false;
    const row = model.rowAt(i)!;
    const rowId = model.rowIdAt(i)!;
    if ((st.session && st.session !== rowId) || this.editTarget) {
      // Leaving the row being edited may block or wait: the click is then on a row of its own.
      this.leaveRowThen(() => {
        const at = model.indexOfKey(rowId);
        if (at >= 0) this.toggleCell(at, field);
      });
      return true;
    }
    const col = model.columns.get(field);
    const toBool = (v: unknown): boolean | null => (v === null || v === undefined ? null : !!v);
    const previous = toBool(model.value(rowId, row, col));
    const three = model.columns.isThreeState(field);
    const value = three ? (previous === false ? true : previous === true ? null : false) : !previous;
    const targets = this.toggleTargets(i, rowId, row, field);
    const before = this.applyToggle(field, row, targets, value, previous);
    // Batch mode keeps the changes for saveChanges(), with no row to leave.
    if (!before || model.saveMode === 'batch') return true;
    if (targets.length > 1 || model.columns.toggleSetting(field, 'saveOnToggle')) void this.sendToggled(field, targets, before);
    else {
      // One row is edited as by its editor: sent when it is left.
      model.setSession(rowId);
      this.saveCell();
    }
    return true;
  }

  /**
   * Gives `value` to the rows of a toggle, asking `onCellToggling` first and telling `onCellToggled` after. Returns the
   * values they had, to take back if their save fails; `null` when the toggle was canceled.
   */
  private applyToggle(field: string, row: T | null, targets: readonly { rowId: string; obj: T; index: number }[], value: boolean | null, previous: boolean | null): unknown[] | null {
    const { model } = this;
    const col = model.columns.get(field);
    const rows = targets.map((t) => t.obj);
    const ev = model.events;
    if (!ev.ask(ev.cellToggling, () => ({ field, row, rows, value, previous, cancel: false }))) return null;
    const before = targets.map((t) => model.value(t.rowId, t.obj, col));
    for (const t of targets) model.writeCell(t.rowId, t.obj, field, value, t.index >= 0 ? model.dataIndex(t.index) : -1);
    ev.tell(ev.cellToggled, () => ({ field, row, rows, value, previous }));
    model.announce(model.text(value === null ? 'gridValueMixed' : value ? 'gridValueChecked' : 'gridValueUnchecked'));
    return before;
  }

  /** The rows the header box of a yes/no column reads: those of the page, or infinite those shown so far; scrolling, those loaded. */
  private columnRows(): { rowId: string; obj: T; index: number }[] {
    const { model } = this;
    const out: { rowId: string; obj: T; index: number }[] = [];
    for (const row of this.scopeRows()) {
      const t = this.locate(row);
      if (t && !model.isPinned(t.rowId) && !model.edit(t.rowId)?.removed) out.push(t);
    }
    return out;
  }

  /** The state of the header box of a yes/no column: checked while all its rows are, unchecked while none is; `null` without one. */
  private columnCheck(field: string): boolean | 'mixed' | null {
    const { model } = this;
    if (!model.columns.showsHeaderCheck(field)) return null;
    void model.state.edits;
    void model.state.version;
    const col = model.columns.get(field);
    let on = 0;
    const rows = this.columnRows();
    for (const t of rows) if (model.value(t.rowId, t.obj, col)) on++;
    return on === 0 ? false : on === rows.length ? true : 'mixed';
  }

  /**
   * The header box of a yes/no column: every row it reads that can change is checked, or unchecked when they all are,
   * and they are sent together (batch mode keeps them). The row being edited is left first.
   */
  private toggleColumn(field: string) {
    const { model } = this;
    const st = model.state;
    if (st.busy || model.editsInForm || !model.columns.showsHeaderCheck(field)) return;
    if (st.session || this.editTarget) {
      this.leaveRowThen(() => this.toggleColumn(field));
      return;
    }
    const all = this.columnCheck(field) === true;
    const targets = this.columnRows().filter((t) => {
      const rec = model.edit(t.rowId);
      return !rec?.saving && model.columns.canToggle(field, t.obj, model.isNew(t.rowId));
    });
    if (!targets.length) return;
    const before = this.applyToggle(field, null, targets, !all, all);
    if (before && model.saveMode !== 'batch') void this.sendToggled(field, targets, before);
  }

  /**
   * Sends the rows a toggle changed, together. A row whose save fails takes its former value back: the toggle alone is
   * undone (the row's other changes stay, with the message), `onDataErrorOccurred` tells it and the message is read out.
   */
  private async sendToggled(field: string, targets: readonly { rowId: string; obj: T }[], before: readonly unknown[]) {
    const { model } = this;
    const result = await model.saveRows(targets.map((t) => t.rowId));
    if (!result.failed || this.isDisposed) return;
    let message = '';
    targets.forEach((t, k) => {
      const rec = model.edit(t.rowId);
      if (!rec?.failed) return;
      message ||= rec.errors[''] ?? '';
      const fields = Object.keys(rec.draft);
      if (fields.length === 1 && fields[0] === field) model.discard(t.rowId);
      else model.writeCell(t.rowId, rec.row, field, before[k]);
    });
    if (message) model.announce(message);
  }

  /** The rows a toggle on row `i` changes: with `applyToSelected` on a selected row, every loaded selected row that can change, else that row. */
  private toggleTargets(i: number, rowId: string, row: T, field: string): { rowId: string; obj: T; index: number }[] {
    const { model } = this;
    const own = [{ rowId, obj: row, index: i }];
    if (!model.columns.toggleSetting(field, 'applyToSelected') || model.isNew(rowId) || !model.selection.isSelected(model.selectId(row))) return own;
    const out: { rowId: string; obj: T; index: number }[] = [];
    for (const selected of this.selectedRows) {
      const t = this.locate(selected);
      if (!t || model.isPinned(t.rowId)) continue;
      const rec = model.edit(t.rowId);
      if (rec?.saving || rec?.removed || !model.columns.canToggle(field, t.obj, model.isNew(t.rowId))) continue;
      out.push(t);
    }
    return out.some((t) => t.rowId === rowId) ? out : own;
  }

  /** Whether the active cell can take a value (so Space edits it rather than selecting). */
  private canFillActive(): boolean {
    const { model } = this;
    const st = model.state;
    const row = model.rowAt(st.activeRow);
    if (row === undefined || model.columns.isInternal(st.activeField)) return false;
    return model.columns.canFill(st.activeField, row, model.isNew(model.rowIdAt(st.activeRow)));
  }

  /** A click on a row: a check box toggles it; Ctrl adds or takes out, Shift selects the range from the anchor, else only that row. */
  private clickSelect(e: MouseEvent, view: GridRow<T>, field: string) {
    const mode = this.model.settings.get('selection');
    if (mode === 'none') return;
    const i = view.index;
    if (field === SELECT_FIELD) this.toggleSelected(i);
    else if (mode === 'multiple' && e.shiftKey && this.model.selection.anchor >= 0) this.extendSelection(this.model.selection.anchor, i);
    else if (mode === 'multiple' && (e.ctrlKey || e.metaKey)) this.toggleSelected(i);
    else this.selectOnly(i);
  }

  // Selecting by dragging, cell ranges.

  /** Cells can be selected in ranges. Reactive. */
  private cellMode(): boolean {
    return this.model.settings.get('cellSelection') !== 'none';
  }

  /** There are cell ranges, and cells can be selected. */
  private hasRanges(): boolean {
    return this.cellMode() && !this.model.cellRanges.empty;
  }

  /** A drag over the rows starts at grid row `index`: the run replaces the selection, joins it, goes from the anchor, or paints the check boxes. */
  private beginRowDrag(index: number, how: 'replace' | 'add' | 'extend' | 'paint'): boolean {
    const sel = this.model.selection;
    this.tip.hide();
    this.rowDragBefore = sel.save();
    const entry = this.selectionEntry(index);
    // Over the check boxes the rows passed take the state the first one takes.
    this.rowDragOn = how !== 'paint' || !(entry && sel.isSelected(entry[0]));
    if (how !== 'extend' || sel.anchor < 0) {
      sel.setAnchor(index);
      sel.startRun(how !== 'replace');
    }
    this.reachRows(index);
    return true;
  }

  /** The pointer is over grid row `index`: the rows from the anchor to it are the run. */
  private reachRows(index: number) {
    const { model } = this;
    const sel = model.selection;
    const top = Math.min(sel.anchor, index);
    const bottom = Math.max(sel.anchor, index);
    const rows: [string, unknown][] = [];
    for (let i = top; i <= bottom; i++) {
      const entry = model.hasRow(i) ? this.selectionEntry(i) : null;
      if (entry) rows.push(entry);
    }
    sel.byDrag = true;
    try {
      sel.extend(rows, this.rowDragOn);
    } finally {
      sel.byDrag = false;
    }
    const run = sel.state.run;
    if (run?.top !== top || run.bottom !== bottom) sel.state.run = { top, bottom };
    this.model.notices.tell('selection');
  }

  private finishRowDrag(kept: boolean) {
    const { model } = this;
    const sel = model.selection;
    sel.state.run = null;
    this.model.notices.tell('selection');
    if (!kept && this.rowDragBefore) {
      sel.byDrag = true;
      sel.restore(this.rowDragBefore);
      sel.byDrag = false;
    }
    this.rowDragBefore = null;
    model.announce(kept ? model.text('gridRowsSelected', { count: this.selectedCount }) : model.text('gridDragSelectCanceled'));
  }

  /** A drag over the cells starts at a cell: a range from it, alone or after the others, or the last range extended to it. */
  private beginCellDrag(index: number, field: string, how: 'replace' | 'add' | 'extend' | 'paint'): boolean {
    const r = this.model.cellRanges;
    this.tip.hide();
    r.byDrag = true;
    try {
      if (how === 'extend') return this.extendCellsTo(index, field);
      return r.begin(r.corner(index, field), how === 'add');
    } finally {
      r.byDrag = false;
    }
  }

  private reachCells(index: number, field: string) {
    const r = this.model.cellRanges;
    r.byDrag = true;
    try {
      r.extendTo(r.corner(index, field));
    } finally {
      r.byDrag = false;
    }
  }

  private finishCellDrag(kept: boolean) {
    const r = this.model.cellRanges;
    if (!kept) {
      r.byDrag = true;
      r.dropLast();
      r.byDrag = false;
      this.model.announce(this.model.text('gridDragSelectCanceled'));
      return;
    }
    this.announceCells();
  }

  /** The last range (or one from the cell active before the press) extended to a cell. Returns whether a range shows. */
  private extendCellsTo(index: number, field: string): boolean {
    const r = this.model.cellRanges;
    if (r.empty) {
      const from = this.pressFrom;
      const start = from && from.row >= 0 && r.axis().includes(from.field) ? from : { row: index, field };
      if (!r.begin(r.corner(start.row, start.field), false)) return false;
    }
    r.extendTo(r.corner(index, field));
    return true;
  }

  /** A click on a cell while cells can be selected: Shift extends the last range, Ctrl/⌘ adds the cell as a range, else the ranges go. */
  private clickCells(e: MouseEvent, index: number, field: string) {
    const { model } = this;
    const r = model.cellRanges;
    const selectable = r.axis().includes(field);
    if (selectable && e.shiftKey) {
      this.extendCellsTo(index, field);
      this.announceCells();
    } else if (selectable && (e.ctrlKey || e.metaKey) && model.settings.get('cellSelection') === 'multiple') {
      if (r.begin(r.corner(index, field), true)) this.announceCells();
    } else r.clear();
  }

  /** A key of `extendCellsKeys`: the last range's far corner (or a range from the active cell) moves, and focus with it. Returns whether the key was taken. */
  private extendCellsByKey(e: KeyboardEvent): boolean {
    const { model } = this;
    const st = model.state;
    const r = model.cellRanges;
    const keys = model.settings.get('extendCellsKeys');
    const move = (Object.keys(keys) as (keyof GridCellExtendKeys)[]).find((name) => isChord(keys[name] ?? [], e));
    const axis = r.axis();
    if (!move || !axis.includes(st.activeField) || model.groupAt(st.activeRow) || model.footerAt(st.activeRow)) return false;
    const last = r.last;
    let row = last ? r.find(last.extent) : st.activeRow;
    let col = Math.max(0, axis.indexOf(last ? last.extent.field : st.activeField));
    // Left and right are the screen's: right to left, right goes back.
    const rtl = isRtl(this);
    const end = axis.length - 1;
    switch (move) {
      case 'down':
        row = model.stepRow(row, 1);
        break;
      case 'up':
        row = model.stepRow(row, -1);
        break;
      case 'bottom':
        row = model.lastRow();
        model.loadMore();
        break;
      case 'top':
        row = model.firstRow();
        break;
      case 'left':
      case 'right':
        col += (move === 'right') !== rtl ? 1 : -1;
        break;
      case 'leftmost':
      case 'rightmost':
        col = (move === 'rightmost') !== rtl ? end : 0;
        break;
      case 'home':
        col = 0;
        break;
      case 'end':
        col = end;
        break;
      case 'first':
        col = 0;
        row = model.firstRow();
        break;
      case 'last':
        col = end;
        row = model.lastRow();
        model.loadMore();
        break;
      case 'pageDown':
        row = model.stepRow(row, this.body.pageRows(row, true));
        break;
      case 'pageUp':
        row = model.stepRow(row, -this.body.pageRows(row, false));
        break;
    }
    e.preventDefault();
    if (row < 0) return true;
    const field = axis[Math.max(0, Math.min(axis.length - 1, col))];
    if (!last && !r.begin(r.corner(st.activeRow, st.activeField), false)) return true;
    r.extendTo(r.corner(row, field));
    this.navigate(row, field);
    this.announceCells();
    return true;
  }

  /** A key of `extendRowSelectionKeys` on grid row `row`: the active row moves and the rows from the anchor to it join the selection. Returns whether the key was taken. */
  private extendRowsByKey(e: KeyboardEvent, row: number): boolean {
    const { model } = this;
    const keys = model.settings.get('extendRowSelectionKeys');
    const move = (Object.keys(keys) as (keyof GridRowExtendKeys)[]).find((name) => isChord(keys[name] ?? [], e));
    if (!move) return false;
    e.preventDefault();
    const page = move === 'pageDown' || move === 'pageUp' ? this.body.pageRows(row, move === 'pageDown') : 1;
    const to = model.stepRow(row, move === 'down' ? 1 : move === 'up' ? -1 : move === 'pageDown' ? page : -page);
    if (to < 0) return true;
    this.extendSelection(row, to);
    this.navigate(to, model.state.activeField);
    return true;
  }

  /** Every cell of the rows the user can reach, in every selectable column. */
  private selectAllCells() {
    const { model } = this;
    const r = model.cellRanges;
    const axis = r.axis();
    const first = model.firstRow();
    const last = model.lastRow();
    if (!axis.length || first < 0) return;
    const entry = { anchor: r.corner(first, axis[0]), extent: r.corner(last, axis[axis.length - 1]), fields: axis };
    if (r.set([entry])) this.announceCells();
  }

  /** Delete on cell ranges: every cell of them the user can fill is emptied, as typing would, and the rows are saved according to the save mode. */
  private clearRangeCells() {
    const { model } = this;
    const st = model.state;
    if (st.busy || model.editsInForm || !this.commitEditor()) return;
    const activeId = st.activeRow >= 0 ? model.rowIdAt(st.activeRow) : undefined;
    if (st.session && st.session !== activeId) return;
    const result: PasteResult = { rowIds: [], cells: 0, failed: 0 };
    model.cellRanges.forEachRow((index, fields) => {
      const row = model.rowAt(index);
      const rowId = model.rowIdAt(index);
      // The empty pinned row has nothing to clear.
      if (row === undefined || rowId === undefined || model.isPinned(rowId)) return;
      const rec = model.edit(rowId);
      if (rec?.saving || rec?.removed) return;
      const fillable = fields.filter((f) => model.columns.canFill(f, row, !!rec?.isNew));
      if (!fillable.length) return;
      result.rowIds.push(rowId);
      for (const f of fillable) model.writeCell(rowId, row, f, null, model.dataIndex(index));
      result.cells += fillable.length;
    });
    this.saveWritten(result, activeId);
    model.announce(model.text('gridCellsCleared', { count: result.cells }));
  }

  /** After cells were written (paste, Delete): rows other than the active one are saved according to the save mode, the active one stays in edit. */
  private saveWritten(result: PasteResult, activeId: string | undefined) {
    const { model } = this;
    const save = (rowId: string) => {
      if (model.isUntouched(rowId)) model.discard(rowId);
      else if (model.saveMode !== 'batch' && model.hasPending(rowId) && model.validate(rowId) === null) void model.commit(rowId);
    };
    for (const rowId of result.rowIds) {
      if (rowId === activeId) continue;
      // A pasted lookup text the source is asked about is written once it is a key.
      const wait = model.whenSettled([rowId]);
      if (wait) void wait.then(() => !this.isDisposed && model.state.session !== rowId && save(rowId));
      else save(rowId);
    }
    if (activeId !== undefined && (model.hasPending(activeId) || model.edit(activeId)?.isNew)) model.setSession(activeId);
  }

  /** Says politely what the cell ranges hold: "3 × 5 cells selected", or the cells of several ranges. */
  private announceCells() {
    const { model } = this;
    const r = model.cellRanges;
    const n = r.entries.length;
    const count = (v: number) => model.formatter.count(v);
    if (!n) model.announce(model.text('gridCellSelectionCleared'));
    else if (n === 1) {
      const { rows, columns } = r.size();
      model.announce(model.text('gridCellsSelected', { rows, columns }));
    } else model.announce(model.text('gridCellRangesSelected', { count: r.count(), ranges: n }));
  }

  /** The summary of the selected cells, calculated once per change, and the column all its numbers come from (for their format). */
  private summarizeCells(): { summary: GridCellSummary; column: string | null } {
    const { model } = this;
    const st = model.state;
    const key = `${model.cellRanges.state.version}|${st.version}|${st.edits}|${st.added}`;
    if (this.cellSummaryCache?.key === key) return this.cellSummaryCache.value;
    const summary: GridCellSummary = { cells: 0, count: 0, numbers: 0, sum: 0, average: null, min: null, max: null };
    let column: string | null | undefined;
    untracked(() =>
      model.cellRanges.forEachRow((index, fields) => {
        summary.cells += fields.length;
        const row = model.rowAt(index);
        const rowId = model.rowIdAt(index);
        if (row === undefined || rowId === undefined) return;
        for (const field of fields) {
          const v = model.value(rowId, row, model.columns.get(field));
          if (data.isEmpty(v)) continue;
          summary.count++;
          if (typeof v !== 'number' || !Number.isFinite(v)) continue;
          summary.numbers++;
          summary.sum += v;
          summary.min = summary.min === null ? v : Math.min(summary.min, v);
          summary.max = summary.max === null ? v : Math.max(summary.max, v);
          column = column === undefined || column === field ? field : null;
        }
      }),
    );
    if (summary.numbers) summary.average = summary.sum / summary.numbers;
    const value = { summary, column: column ?? null };
    this.cellSummaryCache = { key, value };
    return value;
  }

  /** The summary in the bottom bar ("Avg: 12 · Count: 4 · Sum: 48"), `''` while it does not show. Reactive. */
  private cellSummaryText(): string {
    const { model } = this;
    const settings = model.settings;
    if (!this.cellMode() || !settings.get('cellSummary')) return '';
    const items = settings.get('cellSummaryItems');
    if (!items.length) return '';
    const { summary, column } = this.summarizeCells();
    if (summary.cells < 2) return '';
    const col = column ? model.columns.get(column) : null;
    // Numbers of one column keep its format (a currency); else plain numbers.
    const number = (v: number | null) => (v === null ? '' : col && col.type === 'number' && typeof col.format !== 'function' ? model.formatter.text(col, {} as T, v) : model.formatter.count(v));
    const parts: string[] = [];
    for (const item of items) {
      if (item === 'count') parts.push(model.text('gridSummaryCount', { 0: model.formatter.count(summary.count) }));
      else if (!summary.numbers) continue;
      else if (item === 'sum') parts.push(model.text('gridSummarySum', { 0: number(summary.sum) }));
      else if (item === 'average') parts.push(model.text('gridSummaryAvg', { 0: number(summary.average) }));
      else if (item === 'min') parts.push(model.text('gridSummaryMin', { 0: number(summary.min) }));
      else if (item === 'max') parts.push(model.text('gridSummaryMax', { 0: number(summary.max) }));
    }
    return parts.join(model.text('gridSummarySeparator'));
  }

  // Actions.

  /** The ready actions: edit, delete, take a deletion back, save and drop a row's edits. */
  protected createActions(): GridBuiltInActions<T> {
    const t = (key: Parameters<GridModel<T>['text']>[0]) => () => this.model.text(key);
    const open = (s: { isEditing: boolean; isDirty: boolean; isNew: boolean; isRemoved: boolean; isSaving: boolean }) =>
      (s.isEditing || s.isDirty || s.isNew) && !s.isRemoved && !s.isSaving;
    return {
      edit: {
        id: 'edit',
        text: t('gridEdit'),
        multiple: false,
        icon: () => pencilMark(),
        visible: (row, s) => !s.isRemoved && !s.isEditing && this.model.columns.visibleData().some((f) => this.model.columns.canFill(f, row, s.isNew)),
        disabled: (_row, s) => s.isSaving,
        onclick: (row) => this.beginEdit(row),
      },
      remove: {
        id: 'remove',
        text: t('gridDelete'),
        icon: () => trashMark(),
        tone: 'danger',
        visible: (_row, s) => !s.isRemoved,
        disabled: (_row, s) => s.isSaving,
        onclick: (row) => void this.deleteRow(row),
        onclickMany: (rows) => this.deleteRows(rows),
      },
      restore: {
        id: 'restore',
        text: t('gridRestore'),
        icon: () => undoMark(),
        visible: (_row, s) => s.isRemoved && this.model.saveMode === 'batch',
        disabled: (_row, s) => s.isSaving,
        onclick: (row) => this.restoreRow(row),
      },
      save: {
        id: 'save',
        text: t('gridSave'),
        icon: () => checkMark(),
        tone: 'accent',
        visible: (_row, s) => open(s),
        onclick: (row) => this.saveRow(row),
      },
      cancel: {
        id: 'cancel',
        text: t('gridCancelEdit'),
        icon: () => dismissMark(),
        visible: (_row, s) => open(s),
        onclick: (row) => this.cancelRow(row),
      },
    };
  }

  /** Opens the editor of a row's first cell the user can fill. */
  private beginEdit(row: T) {
    const target = this.locate(row);
    if (!target || target.index < 0) return;
    const field = this.editableFields(target.index)[0];
    if (field) this.navigate(target.index, field, { edit: true });
  }

  /**
   * Sends a row's edits now: the row being edited is left (checked, then saved as the mode says). In
   * batch mode only this row is sent; the other rows keep their changes until `saveChanges()`.
   */
  private saveRow(row: T) {
    const { model } = this;
    const target = this.locate(row);
    if (!target) return;
    const { rowId } = target;
    const send = () => {
      if (model.saveMode === 'batch' && !this.isDisposed) void model.saveRow(rowId);
    };
    if (this.formEdit?.rowId === rowId) {
      void this.saveForm(true);
      return;
    }
    if (model.state.session === rowId) {
      this.leaveRowThen(() => {
        this.focusActive(false);
        send();
      });
      return;
    }
    if (!model.hasPending(rowId)) return;
    const bad = model.validate(rowId);
    if (bad !== null) {
      this.focusError(rowId, bad);
      return;
    }
    if (model.saveMode === 'batch') send();
    else void model.commit(rowId);
  }

  /** Drops a row's edits; a new row goes away. */
  private cancelRow(row: T) {
    const { model } = this;
    const target = this.locate(row);
    if (!target) return;
    if (this.formEdit?.rowId === target.rowId) {
      this.cancelForm(true);
      return;
    }
    const rows = [target.obj];
    if (!this.canDrop(rows)) return;
    if (this.editTarget?.rowId === target.rowId) this.closeEditor();
    if (model.isNew(target.rowId)) {
      this.removeNewRow(target.rowId);
      this.dropped(rows);
      return;
    }
    model.discard(target.rowId);
    if (model.state.session === target.rowId) model.setSession(null);
    if (this.pendingInvalid === target.rowId) this.pendingInvalid = null;
    this.focusActive(false);
    this.dropped(rows);
  }

  /** A click on an action button: the action runs, the "more" button opens its menu. */
  private pressAction(view: GridRow<T>, button: ComponentBase) {
    const hit = view.actions?.actionOfPart(button);
    const st = this.model.state;
    if (!hit || st.busy) return;
    if (hit === 'more') {
      this.openMore(view, button);
      return;
    }
    // A row with messages could not be left for this one.
    if (hit.disabled || (st.session && st.session !== view.rowId)) return;
    void this.run(this.entryOf(hit), 'row');
  }

  private openMore(view: GridRow<T>, button: ComponentBase) {
    const st = this.model.state;
    const items: MenuItem[] = (view.actions?.overflow ?? []).map((a) => ({
      text: a.text,
      icon: a.hasIcon ? a.action.icon : undefined,
      hint: a.action.hint,
      tone: a.action.tone,
      enabled: !a.disabled,
      beginGroup: a.action.beginGroup,
      data: a.action.id,
      click: () => {
        if (!st.busy && !(st.session && st.session !== view.rowId)) void this.run(this.entryOf(a), 'row');
      },
    }));
    this.moreMenu.open(items, button, this.model.text('gridMoreActions'));
  }

  /** Runs an action; the ready `remove` asks once for all its rows first (`confirmDelete`). */
  private async run(entry: ActionEntry<T>, location: GridActionRun['location']): Promise<GridActionRanEventArgs<T> | null> {
    if (entry.action.onclick !== this.builtIns.remove.onclick) return this.runner.run(entry, location);
    const saved = entry.items.filter((it) => !this.model.isNew(this.model.rowIdOf(it.row)));
    if (saved.length && !(await this.askDelete(saved.length))) return null;
    this.deleteConfirmed = true;
    try {
      return await this.runner.run(entry, location);
    } finally {
      this.deleteConfirmed = false;
    }
  }

  /** Asks before rows are deleted, unless `confirmDelete` is off or the deletion is only marked (batch). */
  private askDelete(count: number): Promise<boolean> {
    const { model } = this;
    if (this.deleteConfirmed || !model.settings.get('confirmDelete') || model.saveMode === 'batch') return Promise.resolve(true);
    const text = count > 1 ? model.text('gridConfirmDeleteRows', { count }) : model.text('gridConfirmDelete');
    return confirm(text, { title: model.text('gridConfirmDeleteTitle'), buttons: ['yes', 'no'], host: this });
  }

  /** One row's action as an entry to run. */
  private entryOf(a: ResolvedAction<T>): ActionEntry<T> {
    return { action: a.action, text: a.text, count: 1, disabled: a.disabled, items: [{ row: a.row, state: a.state, action: a.action }], selection: null, fromSelection: false };
  }

  /**
   * Runs an action of a bar, a row's menu or code. The row being edited is left first (saved as the
   * mode says) unless the action is for that row alone.
   */
  private startEntry(entry: ActionEntry<T>, location: GridActionRun['location']): Promise<GridActionRanEventArgs<T> | null> {
    const { model } = this;
    const st = model.state;
    if (st.busy) return Promise.resolve(null);
    const own = entry.items.length === 1 && model.rowIdOf(entry.items[0].row) === st.session;
    if (!st.session || own) return this.run(entry, location);
    return new Promise((resolve) => {
      this.leaveRowThen(
        () => resolve(this.run(entry, location)),
        () => resolve(null),
      );
    });
  }

  /**
   * A row's actions for its context menu: the common ones of the selection when the row is one of
   * several selected rows, else the row's own; wherever they show.
   */
  private actionMenuItems(row: T): MenuItem[] {
    const { model } = this;
    const sets = model.actionSets;
    const sel = model.selection;
    const inSelection = model.settings.get('selection') === 'multiple' && sel.isSelected(model.selectId(row)) && sel.count(model.dataTotal) > 1;
    const target: ActionTarget<T> = inSelection ? sets.selectionTarget() : { kind: 'rows', rows: [row], from: 'focused' };
    return sets.entries(target, (a) => sets.inContextMenu(a)).map((e) => ({
      text: sets.label(e),
      icon: e.action.icon,
      hint: e.action.hint,
      tone: e.action.tone,
      enabled: !e.disabled,
      beginGroup: e.action.beginGroup,
      data: e.action.id,
      click: () => void this.startEntry(e, 'contextMenu'),
    }));
  }

  /** Keys on an action button: Left and Right move between the buttons of the cell; Enter and Space press it. */
  private onActionKey(e: KeyboardEvent, view: GridRow<T>, button: ComponentBase): boolean {
    const buttons = this.actionButtons(view);
    const at = buttons.indexOf(button);
    if (e.key === 'Enter' || e.key === ' ') return true;
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.shiftKey && !e.altKey) {
      const next = at + ((e.key === 'ArrowRight') !== isRtl(this) ? 1 : -1);
      if (next < 0 || next >= buttons.length) return false;
      e.preventDefault();
      this.actionIndex = next;
      this.syncTabStop();
      focusOn(buttons[next], { preventScroll: true });
      return true;
    }
    if (e.key === 'ArrowDown' && e.altKey && view.actions?.actionOfPart(button) === 'more') {
      e.preventDefault();
      this.openMore(view, button);
      return true;
    }
    return false;
  }

  // Copy, paste, export.

  /** Ctrl+V on a cell: the browser raises `paste` next, at the page when no field has focus; take that one event. */
  private armPaste() {
    const take = (e: ClipboardEvent) => {
      stop();
      this.onPaste(e);
    };
    const stop = onDocument(this, 'paste', take, true);
    setTimeout(stop, 0);
  }

  /** A paste while a cell (not a field) has focus: the active cell of a data row, which takes focus once it is on a cell. */
  private onPaste(e: ClipboardEvent) {
    const st = this.model.state;
    const cell = st.activeRow >= 0 ? this.body.rowAt(st.activeRow)?.cellPart(st.activeField) : undefined;
    if (e.defaultPrevented || !this.model.settings.get('paste') || !cell || !isFocused(cell)) return;
    const text = e.clipboardData?.getData('text/plain');
    if (!text) return;
    e.preventDefault();
    this.paste(text);
  }

  /**
   * Collects the rows of an export, after `onExporting` when `ask` (which may change the options or
   * cancel: `null`). The load panel, when asked for, shows the progress and stops the export.
   */
  private async runExport<R extends ExportTable | GridSheet<T>>(
    format: string,
    options: GridExportOptions,
    collect: (options: GridExportOptions, signal: AbortSignal) => Promise<R>,
    ask = true,
  ): Promise<{ result: R; options: GridExportOptions } | null> {
    const { model } = this;
    const ev = model.events;
    if (ask && ev.listened(ev.exporting)) {
      const e: GridExportingEventArgs = { format, component: this, selectedRowsOnly: !!options.selected, options: { ...options }, cancel: false };
      ev.exporting.fire(e);
      if (e.cancel) return null;
      options = e.options;
    }
    const controller = new AbortController();
    const stop = () => controller.abort();
    options.signal?.addEventListener('abort', stop, { once: true });
    if (options.signal?.aborted) stop();
    this.exports.add(controller);
    model.state.exporting = true;
    this.model.stateChanged('exporting');
    model.announce(model.text('gridExporting'));
    const panel = this.openExportPanel(options.loadPanel, stop);
    const told = options.onProgress;
    const tracked: GridExportOptions = panel ? { ...options, onProgress: (loaded, total) => (this.showProgress(loaded, total), told?.(loaded, total)) } : options;
    try {
      const result = await collect(tracked, controller.signal);
      // Rows in memory come at once: a stop asked for meanwhile still stops it.
      controller.signal.throwIfAborted();
      const count = 'fields' in result ? result.rows.length : result.rows.filter((r) => r.rowType === 'data').length;
      model.announce(model.text('gridExported', { count }));
      return { result, options };
    } catch (error) {
      const aborted = controller.signal.aborted;
      model.announce(model.text(aborted ? 'gridExportCanceled' : 'gridExportFailed'));
      // Stopped: the abort's reason (an `AbortError`), whatever the request failed with.
      throw aborted ? controller.signal.reason : error;
    } finally {
      options.signal?.removeEventListener('abort', stop);
      this.exports.delete(controller);
      if (panel && this.stopPanelExport === stop) {
        this.stopPanelExport = null;
        this.exportPanel.shown = false;
        this.drawShell();
      }
      if (!this.isDisposed) model.state.exporting = this.exports.size > 0;
      this.model.stateChanged('exporting');
    }
  }

  /** Shows the load panel for an export that asks for it; whether it shows. */
  private openExportPanel(given: boolean | GridLoadPanel | undefined, stop: () => void): boolean {
    const panel: GridLoadPanel = typeof given === 'object' ? given : { enabled: !!given };
    if (panel.enabled === false) return false;
    const p = this.exportPanel;
    p.text = panel.text ?? '';
    p.progress = panel.showProgress !== false;
    p.cancel = panel.cancelButton !== false;
    p.loaded = 0;
    p.total = 0;
    p.shown = true;
    this.stopPanelExport = stop;
    this.drawShell();
    return true;
  }

  private showProgress(loaded: number, total: number) {
    this.exportPanel.loaded = loaded;
    this.exportPanel.total = total;
    this.drawShell();
  }

  /** The widths the visible columns have on screen, from their header cells; a column without one on screen is left out. */
  private shownWidths(): Map<string, number> {
    const widths = new Map<string, number>();
    for (const field of this.model.columns.visible()) {
      const cell = this.header.cellPart(field);
      const width = cell ? boxOf(cell).offsetWidth : 0;
      if (width > 0) widths.set(field, width);
    }
    return widths;
  }

  /** The commands of the toolbar's export button, from `export`. Reactive. */
  private exportCommands(): ExportCommand[] {
    const sw = this.exportSwitches;
    const model = this.model;
    const texts = sw.get('texts') ?? {};
    const withSelected = !!sw.get('allowExportSelectedData') && model.settings.get('selection') !== 'none';
    const out: ExportCommand[] = [];
    for (const format of sw.get('formats') ?? ['csv']) {
      const name = { format: texts.formats?.[format] ?? this.formatName(format) };
      const run = (selected: boolean) => () => void this.exportTo(format, { selected }).catch(() => undefined);
      out.push({ format, selected: false, enabled: true, text: texts.exportAll ? fillTemplate(texts.exportAll, name) : model.text('gridExportAll', name), run: run(false) });
      if (withSelected) {
        const text = texts.exportSelectedRows ? fillTemplate(texts.exportSelectedRows, name) : model.text('gridExportSelectedRows', name);
        out.push({ format, selected: true, enabled: this.selectedCount > 0, text, run: run(true) });
      }
    }
    return out;
  }

  private formatName(format: string): string {
    const model = this.model;
    if (format === 'xlsx') return model.text('gridFormatXlsx');
    if (format === 'csv') return model.text('gridFormatCsv');
    if (format === 'pdf') return model.text('gridFormatPdf');
    return format.toUpperCase();
  }

  // Filters.

  private filterCell(field: string): FilterCell<T> | undefined {
    return this.filterRow.filterCells.get(field);
  }

  private openHeaderFilter(field: string, anchor: ComponentBase) {
    if (!this.model.hasHeaderFilter(field)) return;
    this.setActive(HEADER_ROW, field);
    this.syncTabStop();
    this.headerFilter.open(field, anchor, this.headerAnchor(field));
  }

  /** The condition menu of a filter cell; a yes/no column opens its list instead. */
  private openConditions(field: string) {
    const { model } = this;
    const cell = this.filterCell(field);
    if (!cell) return;
    const condition = cell.conditionPart;
    if (!condition) {
      const list = cell.editors[0];
      if (list instanceof DropDown) list.open();
      return;
    }
    const items: MenuItem[] = model.filters.operators(field).map((op) => ({
      text: () => model.text(OPERATOR_TEXTS[op]),
      group: 'op',
      checked: () => model.filters.operator(field) === op,
      click: () => {
        model.filters.update(field, { op });
        cell.focus();
      },
    }));
    this.conditionMenu.open(items, condition, model.text('gridFilterCondition', { operator: model.text(OPERATOR_TEXTS[model.filters.operator(field)]), title: model.columns.title(field) }));
    this.conditionMenu.focusChecked();
  }

  /**
   * Keys in a filter cell's condition button or editor. Escape and Enter go back to the cell (Enter
   * applies at once), Tab goes to the next editor of the row, Up and Down in a text box leave the
   * row, Alt+Down opens the conditions. Keys the editor uses are its own.
   */
  private onFilterEditorKey(e: KeyboardEvent, cell: FilterCell<T>): boolean {
    if (cell.conditionPart?.motif.isEventFrom(e)) {
      if (e.key === 'Enter' || e.key === ' ') return true;
      if (e.key === 'ArrowDown' && e.altKey) {
        e.preventDefault();
        this.openConditions(cell.field);
        return true;
      }
      if (e.key === 'Escape') {
        focusOn(cell.part, { preventScroll: true });
        return true;
      }
      return false;
    }
    if (e.defaultPrevented) return true;
    const editor = cell.editors.find((ed) => ed.motif.isEventFrom(e));
    if (!editor || !cell.inputPartOf(editor).motif.isEventFrom(e)) return true;
    const plain = !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey;
    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        e.stopPropagation();
        focusOn(cell.part, { preventScroll: true });
        return true;
      case 'Enter':
        this.model.flushFilter();
        if (editor instanceof DropDown) return true;
        e.preventDefault();
        focusOn(cell.part, { preventScroll: true });
        return true;
      case 'Tab':
        e.preventDefault();
        this.model.flushFilter();
        this.filterTab(cell, editor, e.shiftKey ? -1 : 1);
        return true;
      case 'ArrowDown':
        if (e.altKey && editor instanceof TextBox) {
          e.preventDefault();
          this.openConditions(cell.field);
          return true;
        }
      // falls through
      case 'ArrowUp':
        if (!plain || !(editor instanceof TextBox)) return true;
        e.preventDefault();
        this.model.flushFilter();
        if (e.key === 'ArrowUp') this.navigate(HEADER_ROW, cell.field);
        else if (this.model.firstRow() >= 0) this.navigate(this.model.firstRow(), cell.field);
        return true;
      default:
        return true;
    }
  }

  /** Tab between the editors of the filter row; past its ends focus leaves the grid. */
  private filterTab(cell: FilterCell<T>, editor: FilterCell<T>['editors'][number], dir: 1 | -1) {
    const own = cell.shownEditors();
    const beside = own[own.indexOf(editor) + dir];
    if (beside) {
      beside.focus();
      return;
    }
    const cols = this.model.columns;
    const fields = cols.visible().filter((field) => cols.can(field, 'filterRow'));
    for (let at = fields.indexOf(cell.field) + dir; at >= 0 && at < fields.length; at += dir) {
      // A virtual column out of view gets its cells first, beside those of the column focus is still in.
      this.tabTarget = fields[at];
      this.updateColumns();
      this.tabTarget = null;
      const next = this.filterCell(fields[at])?.shownEditors().at(dir > 0 ? 0 : -1);
      if (!next) continue;
      this.revealColumn(fields[at]);
      next.focus();
      return;
    }
    focusOn(cell.part, { preventScroll: true });
    this.moveFocusOut(dir > 0);
  }

  /** The id, row object and grid index of a row the app gives (default: the active row). */
  private locate(row?: T): { rowId: string; obj: T; index: number } | undefined {
    const { model } = this;
    if (row === undefined) {
      const i = model.state.activeRow;
      const obj = i >= 0 ? model.rowAt(i) : undefined;
      const rowId = i >= 0 ? model.rowIdAt(i) : undefined;
      return obj !== undefined && rowId !== undefined ? { rowId, obj, index: i } : undefined;
    }
    const added = model.addedRows.find((a) => a.row === row);
    if (added) return { rowId: added.rowId, obj: added.row, index: model.indexOfKey(added.rowId) };
    const rowId = model.rowIdOf(row);
    const obj = model.edit(rowId)?.row ?? row;
    const index = model.indexOfKey(rowId, model.state.activeRow);
    return { rowId, obj, index: index >= 0 ? index : model.indexOfRow(row) };
  }
}

/** The width content of a part's own takes (a template's parts), from where the first starts to where the last ends; call it in a read. */
function contentWidth(part: ComponentBase): number {
  let start = Infinity;
  let end = -Infinity;
  for (const child of part.controls.items) {
    const rect = rectOf(child);
    if (!rect.width && !rect.height) continue;
    start = Math.min(start, rect.left);
    end = Math.max(end, rect.right);
  }
  return end > start ? end - start : 0;
}

/** Whether an event came to a part itself, not to one of the parts it holds. */
function cameTo(part: ComponentBase, e: Event): boolean {
  return part.motif.isEventFrom(e) && !part.controls.items.some((c) => c.motif.isEventFrom(e));
}

function sameList(a: readonly unknown[] | undefined, b: readonly unknown[] | undefined): boolean {
  if (!a || !b) return a === b;
  return a.length === b.length && a.every((value, i) => Object.is(value, b[i]));
}
