import { ApiTable, Rich, Section } from '../../shared/doc';

const PROPS = [
  ['data', '`Bind<readonly T[]>`', '—', 'Rows in memory, pivoted in the browser. The array is read as it is on every load: after changing it in place, call `refresh()`.'],
  ['dataSource', '`Bind<DataSource | null>`', '—', 'A `DataSource` of any adapter. The pivot covers its query (filter, search) and loads again when the query changes or the source reloads. An adapter with `capabilities.pivot` computes the pivot (the members open only), one with `capabilities.pivotWindow` the parts the view reaches as it scrolls ([Remote data](/pivotgrid/remote)); any other adapter\'s rows are loaded and pivoted in the browser. Takes precedence over `data`.'],
  ['fields', '`Bind<readonly PivotGridField<T>[]>`', '`[]`', 'The fields and their areas; see Fields below. A new list loads the pivot again and drops what the user arranged.'],
  ['fieldPanel', '`Bind<PivotGridFieldPanel>`', '`{}`', 'The field panel over the table: `visible`, `showFilterFields`, `showDataFields`, `showColumnFields`, `showRowFields` and `allowFieldDragging`. See [Field panel](/pivotgrid/panel#panel).'],
  ['fieldChooser', '`Bind<PivotGridFieldChooser>`', '`{}`', "The field chooser window: `enabled`, `layout` (`'side'` or `'stacked'`), `applyChangesMode` (`'instantly'` or `'onDemand'`), `allowSearch`, `title`, `width` and `height`. See [Field chooser](/pivotgrid/panel#chooser)."],
  ['cellSelection', "`Bind<'none' | 'single' | 'multiple'>`", "`'none'`", 'Whether the user selects data cells: one range, or several with Ctrl. Ctrl+C copies the ranges, and the active cell without them. See [Selecting and copying cells](/pivotgrid/state#selection).'],
  ['state', '`PivotGridState`', '—', 'What the user arranged, as `state` read it before, laid over `fields` at first. Read once.'],
  ['layoutKey', '`string`', '—', 'Keeps the state in the browser\'s `localStorage` under this name; a pivot made again with the same name takes it back, over `state`. Read once. See [Keeping what the user arranged](/pivotgrid/state#state).'],
  ['layoutStorage', '`LayoutStorage`', '`localStorage`', 'Where `layoutKey` keeps the state: `sessionStorage`, or any object with `getItem`, `setItem` and `removeItem`. Read once.'],
  ['partSize', '`{ rows?: number; columns?: number }`', '`{ rows: 100, columns: 40 }`', 'The members a part holds on each axis, where the pivot is read in parts. Read at each load. See [Read in parts as it scrolls](/pivotgrid/remote#parts).'],
  ['rowHeaderLayout', "`Bind<'tree' | 'tabular'>`", "`'tree'`", 'Row headers in one column, each level further in, or a column per row field. See [Row headers and data fields](/pivotgrid/layout#layout).'],
  ['dataFieldArea', "`Bind<'column' | 'row'>`", "`'column'`", 'Where several data fields run: across the columns under each column member, or down the rows.'],
  ['showRowTotals, showColumnTotals', '`Bind<boolean>`', '`true`', 'The totals of open members on each axis. A field\'s `showTotals: false` leaves out those of its own members.'],
  ['showRowGrandTotals, showColumnGrandTotals', '`Bind<boolean>`', '`true`', 'The grand total on each axis. An axis without fields shows it anyway, as its only line.'],
  ['showTotalsPrior', "`Bind<'none' | 'rows' | 'columns' | 'both'>`", "`'none'`", 'Puts totals before their members\' children on these axes.'],
  ['showEmptyRows', '`Bind<boolean>`', '`true`', '`false` leaves out the rows whose data fields are all empty at the grand total column, with what is below them. See [Empty rows and columns](/pivotgrid/layout#empty).'],
  ['showEmptyColumns', '`Bind<boolean>`', '`true`', '`false` leaves out the columns whose data fields are all empty at the grand total row, with what is below them.'],
  ['emptyText', '`Bind<string>`', "`''`", 'The text of a cell no row falls in. It is not read: such a cell is named with `pivotNoValue`.'],
  ['rowHeight', '`Bind<number>`', 'from CSS', 'The height of a row in pixels. By default it follows the design language and the density.'],
  ['cellTemplate', '`(ctx: PivotGridCellContext<T>) => component | string`', '—', 'Content of a data cell in place of its text, made once per cell. The context is written in place, so read it in getters.'],
  ['cellClass', '`(ctx: PivotGridCellContext<T>) => string | undefined`', '—', 'Class names of a data cell, read again whenever its value changes.'],
  ['locale', '`Bind<string>`', 'the kit\'s language', 'The locale of numbers, dates, the names of months and days, and the order of texts.'],
  ['texts', '`Bind<Partial<UiStrings>>`', '—', 'Strings of this pivot over `uiLocale.strings` (the `pivot…` keys and `retry`).'],
  ['label', '`Bind<string>`', '—', 'The accessible name of the table (`aria-label` of its `grid`).'],
  ['export', '`Bind<PivotGridExport | undefined>`', '—', "What the pivot offers to export: `formats` (default `['csv']`), `fileName` and `enabled`. Given, an export button stands at the end of the field panel and “Export” in the table's menu. See [Export](/pivotgrid/export)."],
  ['wrapColumnHeaders', '`Bind<boolean>`', '`false`', "Lets the text of the column headers and of the corner's titles wrap onto more lines, the rows of column headers as tall as it takes; row headers and cells keep one line. The pivot has `data-wrap-headers` then."],
  ['columnResizing', '`Bind<PivotGridColumnResizing>`', '`{}`', 'How the user resizes columns: `enabled` (default `true`), `minWidth` (48), and the arrow keys\' `step` and `fineStep` (10 and 1 pixels). See [Column widths](/pivotgrid/layout#widths).'],
  ['onCellClick, onCellDblClick, onExpanding, onExpanded, onContentReady, onDataErrorOccurred, onFieldsChanged, onContextMenuPreparing, onCellSelectionChanged, onCopying, onExporting, onExported, onColumnResized', '`(e) => void`', '—', 'The events below, by name.'],
  ['enabled / disabled, visible, tabStop', 'see Control', '', 'Properties shared by all controls.'],
];

const FIELD_FIELDS = [
  ['field', 'The key of the value in the row; a dotted path reads a nested value.'],
  ['name', 'The name `fieldOption` finds the field by, before its `field` and its `title`: two fields of one `field` need one.'],
  ['value', '`(row) => unknown`. Reads the value from the row instead of `field`. Such a field is grouped and summed in memory.'],
  ['title', 'The text in headers, the corner and cell names. The default is `field`.'],
  ['type', "`'text' | 'number' | 'date' | 'datetime' | 'boolean'`. Determines the format, the order of members and how a date's parts are read. The default is `'text'`."],
  ['format', '`Intl` options for numbers and dates, or `(value) => string`, for members and values alike.'],
  ['area, areaIndex', "`'row' | 'column' | 'data' | 'filter'`, and the place in the area; fields without one follow in the order of `fields`. A field without an area takes no part."],
  ['visible', 'The default is `true`; a hidden field takes no part.'],
  ['allowDragging, allowSorting, allowFiltering', 'Whether the user can move the field in the field panel or hide it from the menu, turn the order of its members around or sort them by a row or column, and choose the values it keeps in its header filter. The defaults are `true`.'],
  ['allowResizing', 'Whether the user can resize the field\'s columns (`columnResizing`). The default is `true`.'],
  ['allowExpanding', 'Whether the user can open and close the field\'s members: by their headers, Enter and Space, and the menu. The default is `true`; `expanded`, `expandAll`, `collapseAll` and the state open them either way.'],
  ['groupInterval', "A part of a date (`'year'`, `'quarter'`, `'month'`, `'day'`, `'dayOfWeek'`, `'date'`), the width of number ranges, or a list of them, a level per entry, the largest first. See [Dates and number ranges](/pivotgrid/fields#intervals)."],
  ['sortBy, sortOrder', "`'value' | 'text'` (default `'value'`), and `'asc' | 'desc'` (default `'asc'`). See [Order of members](/pivotgrid/sorting#sorting)."],
  ['compare', '`(a, b) => number`. Orders the members by their keys with this function, as `Array.sort` takes one, instead of by their values or texts; members without a value stay last, and the header filter lists them in its order. See [An order of your own](/pivotgrid/sorting#compare).'],
  ['sortBySummaryField', 'Orders the members by a data field\'s grand total: its `name`, its `title`, its `field` or its place among the data fields.'],
  ['sortBySummaryPath', 'With `sortBySummaryField`, orders the members by their values in one member of the other axis instead: its keys from the top level down (`[\'Tea\']`). See [Order of members](/pivotgrid/sorting#sorting).'],
  ['filterValues, filterType', "The values kept (`'include'`, the default) or left out (`'exclude'`); `null` stands for empty values. A field grouped by an interval takes members: a value of its first level, or a list from the first level down (`[2024, 1]`). A filter expression among them counts the rows it passes as one of them. See [Filtering](/pivotgrid/sorting#filtering)."],
  ['headerFilterItems', "`PivotGridHeaderFilterItems<T>`: `{ text, value, count }` entries of the field's header filter in place of its members, a value being a member or a filter expression, or `({ field, signal, values }) => entries` (or a promise of them), `values()` giving the members the list would show. See [Entries of your own](/pivotgrid/sorting#items)."],
  ['expanded', 'Opens every member of the field\'s levels at first.'],
  ['showTotals', 'The totals of the field\'s open members. The default is `true`; the pivot\'s `show…Totals` come first.'],
  ['width', 'In pixels: the field\'s column of row headers in the tabular layout, or a data field\'s cells.'],
  ['summaryType', "How a data field sums up its rows: `'count'` (default), `'countDistinct'`, `'sum'`, `'avg'`, `'min'`, `'max'`, `'custom'`."],
  ['calculateCustomSummary', "`(info: PivotGridCustomSummaryInfo<T>) => void`. The summary of a `custom` data field, in memory: called with `summaryProcess` `'start'`, `'calculate'` per row (`value`, `row`) and `'finalize'`, keeping its value in `totalValue`."],
  ['summaryDisplayMode', "`'value'` (default), `'percentOfRowTotal'`, `'percentOfColumnTotal'`, `'percentOfGrandTotal'`, `'percentOfRowParent'`, `'percentOfColumnParent'`, `'absoluteVariation'`, `'percentVariation'`. What a data field shows of its summary: the value, a share of a total or of its parent member's value, or how far it moved from the member before it. A share shows as a percentage unless the field has a `format`. See [Shares](/pivotgrid/summaries#shares)."],
  ['displayAlong', "`'column' | 'row'`. The axis a variation looks back along; the default is `'column'`."],
  ['runningTotal', "`'column' | 'row'`. Adds up a data field's values along the columns or the rows, among the members of one parent; the display mode works on the sums. See [Changes and running totals](/pivotgrid/summaries#running)."],
  ['calculateSummaryValue', '`(cell: PivotGridSummaryCell<T>) => unknown`. What a data field shows, worked out from the cell and the cells around it (`value()`, `parent()`, `previous()`, `next()`, `total()`, `grandTotal()`); `null` shows nothing. See [A calculation of your own](/pivotgrid/summaries#own).'],
];

const PROPERTIES = [
  ['every prop above', 'read/write', '`pivot.rowHeaderLayout = \'tabular\'`, or a tracked function. Props that change the layout lay the last result out again; `data`, `dataSource` and `fields` load it again.'],
  ['arrangedFields', 'read-only', 'The fields as arranged now: `fields`, with the changes the user or `fieldOption` made since it was given.'],
  ['state', 'read/write', '`PivotGridState`: the fields\' areas, places, order, filters and column widths changed over `fields` (`fields`, by `id`), the members opened or closed on each axis (`expanded.row`, `expanded.column`: `all`, `levels`, `members`), and the widths of the columns of no field (`widths`). Assigned, the pivot starts again from `fields` with it.'],
  ['cellRanges', 'read/write', 'The cell ranges, each `{ from, to }` by its cells\' `rowPath`, `columnPath`, `rowKind`, `columnKind` and `dataField`. Assign to set them; `[]` clears them.'],
  ['selectedCells', 'read-only', 'The cells of the ranges, each once, row by row, as `onCellClick` has a cell.'],
  ['status', 'read-only, reactive', "`'idle' | 'loading' | 'ready' | 'error'`."],
  ['error', 'read-only', 'The `DataError` of the last load, while `status` is `\'error\'`.'],
  ['result', 'read-only', 'The last `PivotLoadResult` of the data layer: the member trees of both axes (`rows`, `columns`) and `values(row, column)`. `null` while the pivot is read in parts: no whole result is read.'],
  ['layout', 'read-only', 'The result as drawn (`PivotLayout`): the lines of both axes (`rows`, `columns`, each a `PivotLine` of `kind` `member`, `total`, `grand` or `header`), their header cells (`rowHeaders`, `columnHeaders`), `rowDepth`, `columnDepth`, and `value(row, column)`. `null` while the pivot is read in parts.'],
  ['viewport, head, body', 'read-only', 'The scrolling area (`role="grid"`), the column headers and the rows.'],
];

const METHODS = [
  ['refresh()', '`void`', 'Loads the pivot again, after the rows changed.'],
  ['expandAll(area, level?)', '`void`', "Opens every member of `'row'` or `'column'`, or of one of its levels (0 is the top level). On a server, the members are loaded."],
  ['collapseAll(area, level?)', '`void`', 'Closes every member of an axis, or of one of its levels.'],
  ['resetState()', '`void`', 'Back to `fields` as given and the members as their fields open them; with `layoutKey`, forgets what was kept.'],
  ['selectCells(from, to?, add?)', '`boolean`', "Selects the cells from `from` to `to` (one cell without it), in place of the ranges or after them (`add`, with `cellSelection: 'multiple'`). Returns whether the table shows the range."],
  ['clearCellSelection()', '`void`', 'Clears the cell ranges.'],
  ['chartData(options?)', '`PivotGridChartData`', "What a `Chart` draws of the pivot, `{ data, xField, series }`: the lines of `argumentAxis` (the rows by default) along its axis, the other axis's lines as series, the cells' values and texts; `data` and `series` follow the pivot. Options: `totals`, `grandTotals`, `dataFields`, `level`, `type`. See [Chart](/pivotgrid/chart)."],
  ['drillDown(cell, options?)', '`Promise<PivotGridDrillDown<T>>`', "The rows a data cell sums up: `filter` (its members on every level, through their intervals, the fields' filters and the members they keep) and `dataSource` (over the pivot's source and query where its backend applies the filter, otherwise over the rows read and filtered here); `options` are the data source's. See [Drill-down](/pivotgrid/drill-down)."],
  ['copy()', '`Promise<string>`', 'Copies as Ctrl+C does and resolves to the text, or `\'\'` when nothing was copied. Read in parts, the pivot reads the cells of the ranges first, up to 100,000 of them.'],
  ['exportCsv(options?)', '`Promise<string>`', "Saves the pivot in a CSV file a spreadsheet opens, after `onExporting`, and resolves to the text (`''` when it was canceled). Options: `values` (`'shown'` or `'raw'`), `fileName`, `download`, `separator`, `bom`, `escapeFormulas`, `headers`, `onProgress`, `signal`, `loadPanel`. See [Export](/pivotgrid/export)."],
  ['exportTo(format, options?)', '`Promise<void>`', "Exports as the export button does: `'csv'` runs `exportCsv`, any other format raises `onExporting`, where the file is written."],
  ['exportSheet(options, write)', '`Promise<R>`', "Gives `write` the pivot as a `PivotGridSheet`: the rows of column headers and the corner, the columns of row headers, the merges, and each cell's value, text and number format with its `pivotCell`; read whole where the pivot is read in parts. Options: `format`, `headers`, `onProgress`, `signal`, `loadPanel`. `exportPivotGrid` of the `excel` and `pdf` entries is written on it."],
  ['cancelExport()', '`void`', 'Stops the export the load panel shows; its promise rejects with an `AbortError`.'],
  ['columnWidth(column)', '`number`', "A column's width in pixels: `{ area: 'row', field }`, `{ area: 'tree' }`, `{ area: 'titles' }` or `{ area: 'data', field? }`. As the user made it, else its field's `width`, else the default."],
  ['resizeColumn(column, width)', '`void`', "Resizes a column as the user does: kept in the `state`, told by `onColumnResized` with `byUser: false`. See [Column widths](/pivotgrid/layout#widths)."],
  ['openFieldChooser() / closeFieldChooser()', '`void`', 'Opens the field chooser, unless `fieldChooser.enabled` is `false`, and closes it; with `onDemand`, closing it so applies nothing.'],
  ['fieldOption(field) / fieldOption(field, name) / fieldOption(field, name, value) / fieldOption(field, options)', '`PivotGridField` / its option / `void`', 'Reads a copy of a field as arranged or one of its options, or changes them the way the user\'s changes are kept. A field is named by its place in `fields`, its `name`, its `field` or its `title`. See [Arranging from code](/pivotgrid/panel#code).'],
];

const EVENTS = [
  ['onCellClick', '`PivotGridCellClickEventArgs`', 'A data cell was clicked: its context (see below) and the `event`.'],
  ['onCellDblClick', '`PivotGridCellDblClickEventArgs`', 'A data cell was double-clicked, or Enter was pressed on it: its context and the `event`. Where drilling down starts.'],
  ['onExpanding', '`{ area, path, expanded, cancel }`', 'Before a member opens (`expanded: true`) or closes, by the pointer or the keys. `cancel = true` keeps it as it is.'],
  ['onExpanded', '`{ area, path, expanded }`', 'After a member opened or closed and the table shows it; on a server, once its children arrived.'],
  ['onContentReady', '`{ result }`', 'A loaded pivot was drawn: after the first load, a reload, or a server\'s answer for an opened member. Read in parts, `result` is `null`.'],
  ['onDataErrorOccurred', '`{ error }`', 'A load failed (`DataError`). The pivot also tells it under the table, with Retry.'],
  ['onFieldsChanged', '`{ fields, byUser }`', 'The fields were arranged anew: by the user in the field panel, a header filter, the field chooser or the menu (`byUser`), or by `fieldOption`. `fields` is `arrangedFields`.'],
  ['onContextMenuPreparing', '`{ area, kind, path, field, cell, items, cancel }`', "Before the menu of a header (`area` `'row'` or `'column'`, `kind` `member`, `total`, `grand` or `dataField`, `path`), a title of the corner (`'corner'`) or a data cell (`'data'`, `cell` as `onCellClick` has it) opens; `field` is the header's or title's field. Change `items`; `cancel = true` or an empty list opens none. See [Context menu](/pivotgrid/layout#menu)."],
  ['onCellSelectionChanged', '`{ ranges, byUser }`', 'The cell ranges changed: by the user (`byUser`), or from code and as a new layout left a range without its corner.'],
  ['onCopying', '`{ text, html, cells, cancel }`', 'Before cells are copied (Ctrl+C, `copy()`): the tab-separated text and the HTML table, which it can change, and the cells copied (0 for the active cell alone). `cancel = true` copies nothing.'],
  ['onExporting', '`{ format, component, options, cancel }`', "Before an export starts (`exportCsv`, `exportTo`, the export button, the menu). For `'csv'`, change `options` or set `cancel = true`; another format (`'xlsx'`, `'pdf'`) is written here with `exportPivotGrid`."],
  ['onExported', '`{ format, rows, text? }`', 'After an export was written: its format, the rows of lines written, and for CSV the text.'],
  ['onColumnResized', '`{ column, width, byUser }`', 'After a column was resized: by the user\'s drag or keys (`byUser`), or by `resizeColumn`.'],
];

const CONTEXT = [
  ['rowPath, columnPath', 'The keys from the top level down to the cell\'s member; empty for the grand total.'],
  ['rowKind, columnKind', "`'member' | 'total' | 'grand'`."],
  ['dataField', 'The data field the cell shows; `undefined` without data fields.'],
  ['value, text', "The value the cell shows: the summary, or what its data field's display calculation makes of it (a share as a fraction, `0.25` for 25%; `undefined` when no row falls in both); and the cell's text."],
];

const HOOKS = [
  ['.mx-pivot-grid', 'The pivot.'],
  ['.mx-pivot-grid__viewport, __head, __body', 'The scrolling area with `role="grid"` (`--_columns`: the column widths), the sticky column headers, and the rows.'],
  ['.mx-pivot-grid__head-row', 'A row of column headers, for assistive technology (`display: contents`).'],
  ['.mx-pivot-grid__row', "A row of the body: `data-kind` `member`, `total`, `grand`, `header` (a tree's line over an open member's children), or `loading` (a member not read yet, read in parts)."],
  ['.mx-pivot-grid__corner', 'The corner over the row headers, with the row fields\' titles.'],
  ['.mx-pivot-grid__header', "A header: `data-axis` (`row` | `column`), `data-kind` (`member`, `total`, `grand`, `measure`), `data-expandable` and `aria-expanded` for a member that opens, `--_level` (tree depth) and `--_at` (where a row header sticks)."],
  ['.mx-pivot-grid__expand, __expand-icon, __text', 'The arrow and text of a member that opens, the arrow, and a header\'s text.'],
  ['.mx-pivot-grid__cell', 'A data cell, with `data-row-kind` and `data-column-kind` (`total` | `grand`) and the classes of `cellClass`; in a cell range, `data-range` with the edges it draws (`top`, `bottom`, `start`, `end`) and `anchor` where the last range started, and `aria-selected`; `data-loading` while its value is read. The viewport has `data-selecting` while the pointer draws a range.'],
  ['.mx-pivot-grid__note, __note-text', 'The line that tells a failed load, with its Retry button.'],
  ['.mx-pivot-grid__field-panel, __field-area, __field-caption, __field-empty', 'The field panel, an area (`data-area`, `data-drop` while a dragged chip would land in it), its name, and its text while it has no field.'],
  ['.mx-pivot-grid__field-chip, __field-chip-text, __field-chip-sort, __field-chip-filter', 'A field\'s chip (`data-area`, `data-sort`, `data-sortable`, `data-filterable`, `data-filtered`, `data-locked`, `data-dragging`), its text, its arrow and its funnel.'],
  ['.mx-pivot-grid__field-drop, __ghost, __menu', 'Where a dragged chip lands, the copy next to the pointer, and a chip\'s menu.'],
  ['.mx-pivot-grid__values, __values-list, __values-tree, __values-all, __values-bar, __apply, __dismiss, __value-text, __value-count', 'The header filter window: its list or tree, “Select all”, its buttons, and a value\'s text and rows.'],
  ['.mx-pivot-grid__chooser-window, __chooser, __chooser-list, __chooser-areas, __chooser-bar, __chooser-button', 'The field chooser: its window, its content (`data-layout`), the list of every field, the areas, OK and Cancel, and the field panel\'s button that opens it.'],
  ['.mx-pivot-grid__export-button', "The field panel's export button, beside the field chooser's."],
  ['.mx-pivot-grid__resize', 'The place at the end of a column header or a title of the corner where its column is resized; the header or title has `data-resizing` while it is.'],
  ['.mx-pivot-grid > .mx-context-menu', 'The menu of the headers and cells: the kit\'s `ContextMenu`, with its look and tokens.'],
];

const TOKENS = [
  ['pivotgrid.grid, head, corner, header, row, cell, expand, expand-icon, note', 'Units: the pivot, the column headers, the corner, a header (`expandable`, `hover`, `focus`, `column`, `row`, `total`, `grand`, `measure`), a row (`total`, `grand`), a cell (`total`, `grand`, `focus`), the arrow and text of a member that opens, the arrow, and the error line.'],
  ['pivotgrid.record-height, row-space, cell-inset, indent, line-width, icon-size', 'Sizes used by the layout: a row\'s content and the room it adds, a cell\'s inset, the step of a tree\'s level, the lines, the arrow.'],
  ['pivotgrid.expand-rotate-open', 'How far the arrow turns while its member is open.'],
  ['pivotgrid.range-fill, range-fill-opacity, range-border-color, range-border-width, range-anchor-fill', 'The cell ranges, as `DataGrid` has them: the fill over their cells and how much of it shows, their frame, and the fill of the cell the last range started on.'],
  ['pivotgrid.field-panel, field-area, field-caption, field-empty, field-chip, field-chip-sort, field-chip-filter, field-drop, ghost', 'Units of the field panel: the panel, an area (`next`, `drop`), its name and empty text, a chip (`hover`, `focus`, `dragging`), its arrow, its funnel (`active`), the drop mark and the dragged copy (`target`).'],
  ['pivotgrid.chip-spacing, chip-height', 'The room between areas and chips, and a chip\'s height.'],
  ['pivotgrid.values, values-list, values-note, values-bar, value-count, values-window-width, values-row-height', 'The header filter window, as `DataGrid` has it; its buttons, popup and list are the places `values-apply`, `values-dismiss`, `values-popup` and `header-filter-list`.'],
  ['pivotgrid.chooser, chooser-panel, chooser-area, chooser-bar, chooser-width', 'The field chooser: the room in it, its areas without the panel\'s frame, an area as a box, its buttons\' bar and its width; its OK, Cancel and the panel\'s button are the places `chooser-apply`, `chooser-dismiss` and `chooser-button`.'],
  ['pivotgrid.export-button', "The field panel's export button: a place of the kit's `Button` (`variant`, `size`)."],
  ['pivotgrid.resize, resize-hit-width', "The line at a header's end where its column is resized (`active` under the pointer and while it is), and how wide the place to press there is."],
];

export default function PivotGridApiPage() {
  return (
    <>
      <Section anchor="api" title="Props">
        <ApiTable head={['Prop', 'Type', 'Default', 'Description']} rows={PROPS} />
      </Section>

      <Section anchor="fields" title="Fields">
        <p>
          <Rich text="`PivotGridField<T>`: a value of the rows placed in an area. See [Fields and areas](/pivotgrid/fields)." />
        </p>
        <ApiTable head={['Field', 'Description']} rows={FIELD_FIELDS} />
      </Section>

      <Section anchor="properties" title="Properties and methods">
        <ApiTable head={['Property', 'Access', 'Description']} rows={PROPERTIES} />
        <h3>
          <Rich text="Methods" />
        </h3>
        <ApiTable head={['Method', 'Returns', 'Description']} rows={METHODS} />
      </Section>

      <Section anchor="events" title="Events">
        <p>
          <Rich text="Each is a prop (`onExpanded={…}`) and an event of the pivot: `pivot.onExpanded((e) => …)` returns a handle whose `dispose()` ends the subscription." />
        </p>
        <ApiTable head={['Event', 'Arguments', 'Description']} rows={EVENTS} />
        <h3>
          <Rich text="Cell context" />
        </h3>
        <p>
          <Rich text="`PivotGridCellContext<T>`: what `cellTemplate`, `cellClass` and `onCellClick` receive." />
        </p>
        <ApiTable head={['Field', 'Description']} rows={CONTEXT} />
      </Section>

      <Section anchor="styling" title="Styling">
        <ApiTable head={['Hook', 'Description']} rows={HOOKS} />
        <h3>
          <Rich text="Component tokens" />
        </h3>
        <ApiTable head={['Token', 'Description']} rows={TOKENS} />
      </Section>
    </>
  );
}
