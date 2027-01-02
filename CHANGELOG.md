# Changelog

All notable changes to this package are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the package uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Icons: `print`, `zoom-in`, `hand`, `bookmark` and `pages`, each with a helper in `core/glyphs` (`printMark`,
  `zoomInMark`, `handMark`, `bookmarkMark`, `pagesMark`), and `zoomOutMark` for the `zoom-out` that was there.

### Changed

- Drags start faster on a full page, in every component that has them: no style is written on the page's root as one
  starts and ends (`data-mx-text-hold` on `<html>` is gone), which had the browser work out every element again. Text is
  still not selected on the way.
- `Scheduler`: while an appointment is dragged only the rows or the day columns it is, was or belongs in are laid out
  and drawn, not the whole view; a timeline scrolled along writes only the cells that come in.
- `DataGrid`, `TreeList`: with virtual columns, scrolling sideways costs less: a cell and a filter editor of a column that
  goes out of view goes to one that comes in, so a grid makes as many as it shows. Cells of a column's own (`cell`,
  `filterEditor`, `lookup`), and the cells of a grid with `onCellPrepared` or `onRowPrepared`, stay with their column. The
  second editor of a number or date filter is made with the "between" condition.
- `DataGrid`, `TreeList`: a grid of many columns scrolls faster, sideways and down: while no column flexes, a row is given
  its width instead of the browser working it out from every column in every row.
- `DataGrid`, `TreeList`: with virtual columns, a slow sideways scroll costs less: up to two columns that went out of view
  keep their cells until the next one comes in. `onCellPrepared` does not occur again for a column that kept them.
- `DataGrid`, `TreeList`: each row is drawn once as it comes, and a grid that changes size does not draw its cells again.
  Rows were drawn two or three times on the way.
- `DataGrid`, `TreeList`: a quick scroll shows fewer empty strips on screens at 150 % scale and above, phones among them:
  twice the `extraRows` are drawn on the side the rows scroll to.
- `Badge`: whatever takes elements in and out of the page (a grid that scrolls, a list) costs less style work: a rule tried
  on every element of the page is gone. An inline badge marks the element it stands in with `mx-badge-line` instead; markup
  of your own with the class `mx-badge` adds `mx-badge-line` to the parent, or the badge no longer stands on the line of
  the text.
- `Scheduler`: opens faster, a timeline most of all: each cell and appointment is made once. A timeline's rows come once
  its sizes are measured, a frame after the bar.
- `Scheduler`: `onContentReady` no longer occurs as a drag starts and ends, with the dragged appointment missing from
  `appointments`: it is shown all along.

### Fixed

- `DataGrid`: with virtual columns, Tab in the filter row goes to the next column's editor also when it is out of view. It
  skipped to a column in view.
- `DataGrid`, `TreeList`: a column given another definition with `columnOption` (`format`, `type`, `cell` …), or taken out
  and added again at once, stays in its place and keeps its filter editor and `aria-colindex`. It went to the end of the
  rows. Keyboard focus in a column given another definition stays there, and typing in its filter goes on; focus left the
  grid.
- `DataGrid`, `TreeList`: `columnOption(field, 'flex', …)` takes effect at once.
- `DataGrid`, `TreeList`: `deleteColumn` while a row is edited in its form, or while cells of the column are selected, no
  longer throws. A cell selection over the column goes with it, and keyboard focus goes to the active cell.
- `TreeList`: after `deleteColumn` of the column with the arrows, the next column has them. It threw, and the rows lost
  their arrows.
- `DataGrid`, `TreeList`: a value entered in a column that was then hidden, grouped or made not editable is checked before
  it is saved, in the cells and in the forms. It was sent unchecked, so a save that went through before may stop now: also
  for a key the source of a hidden `lookup` column does not have. The row tells the message, with the column's title where
  no cell shows it (`gridColumnMessage`), and "Next error" and a save that stops go to the row. An empty value of a new row
  is still no entry in such a column.
- `DataGrid`, `TreeList`: a save waits for the check of a value written while it waits (an async `setCellValue`, another
  edit) and goes by the last value; a rule that looks at other fields (`compare`, `reevaluate`) is asked again when one of
  them changes. A value that does not pass was sent. When the data source changes meanwhile, the save ends and nothing is
  written into the new rows.
- `DataGrid`, `TreeList`: after `deleteColumn`, what was entered in the column and does not pass its rules is taken back,
  and the rest is saved. It was sent unchecked, or kept its row from being saved. What is typed in the column's open
  editor, or in the adaptive detail, counts as entered; it was lost. When the column goes while a row is being sent and the
  server refuses its value, the rest of the row is sent once more (not with `saveMode: 'batch'`).
- `DataGrid`, `TreeList`: other rules for a column (`columnOption(field, 'validationRules', …)`, or the column added again)
  check the values entered in it again at once. What the former rules had found still counted: it kept valid rows from
  being saved and let others through.
- `DataGrid`, `TreeList`: with `editMode: 'popup'`, Cancel, Escape, the close button, `cancelEditData()`,
  `discardChanges()` and whatever else closes the form without saving (a sort, another page) give up what is typed in the
  field that has focus too. It stayed in the row and went with the next save; a new row given up left a change that could
  not be saved, and after a change of the data source it went into the new row with the same key. An async `setCellValue`
  is no longer called for a value given up, in the `'form'` mode either. When `onEditCanceling` keeps the edits and a
  sort, a search, another page or `refresh()` closes the window all the same, the value is sent at once with `saveMode`
  `'wait'` and `'background'`; it stayed unsaved.
- `Badge`: a corner badge moved into another element sits on the corner of that one. It went to a corner further out.
- `Scheduler`: in a week of many groups scrolled along, a dragged appointment goes to the day under the pointer. It went
  to a day of another group, out of view.
- `Scheduler`: in a timeline, a move to another row taken back with Escape, or not allowed there, leaves the appointment
  in its own row. It was gone from the view until the next change.
- `Grid`: a child whose `columnSpan` is more than the columns there are (a grid of one column on a phone) takes the
  whole row. It added columns to the grid, narrow or without any width, and the children after it stood in them. More
  columns are still made as needed without `columns`, with `autoColumns` and with a `flow` by column.
- `FormLayout`: `minColumnWidth` without `columns` lays out as many columns as fit; it stayed at one column.
- `FormLayout`: groups and tabs without `columns` of their own keep to `minColumnWidth` too. In a narrow form of one
  column their fields stood in as many columns as the form may have at most, too narrow to use. The same in the edit form
  of DataGrid and the Scheduler's form.
- `FormLayout`: a group with a `colSpan` and no `columns` has as many columns as it spans, not all of the form's.
- `FormLayout`: an item whose `colSpan` is more than the columns there are (a form of one column on a phone) takes the
  whole row. It added columns to the form, uneven ones, and the fields after it stood in them.
- `FormLayout`: a form in another form's `template` item takes over neither its columns nor their minimum width.
- `ComboBox`, `TagBox`, `DropDown`, `Lookup`: with a data source, Enter no longer takes a row of the search before while
  the text typed is still searched; no row is highlighted until its rows are there.
- `ComboBox`, `TagBox`: the list of a data source keeps its scroll and its highlight while more rows load. Each block
  that came in moved it back.
- `ComboBox`, `TagBox`: the list does not open by itself when the field is left, or Escape pressed, before the search
  has run. `DropDown`: such a search no longer filters the list the next time it opens.
- `ComboBox`, `TagBox`: a data source is not asked for a text shorter than `minSearchLength`.
- `ComboBox`: a value cleared, or typed over, while its item is still asked for stays so; the late answer put its text
  back.
- `ComboBox`, `TagBox`, `DropDown`, `Lookup`: the list closes when code moves the focus elsewhere.
- `ComboBox`, `DropDown`, `Lookup`, `ListBox`, `TagBox`: in-memory items of a group stand together under one header,
  whatever order they are given in, for the keys and the search too. A group's header was repeated for items not sorted
  by it. An item of no group listed after a group is not announced as part of it.
- `ComboBox`, `TagBox`, `DropDown`, `ListBox`: a change of `searchMode` searches the list again at once. `ComboBox`,
  `DropDown`: `enabledField` and `normalizeKey` changed while the list is open show at once.
- `ListBox`, `TagBox`: the highlight stays on its item when the items are given again in another order.
- `TreeView`: a disabled item stays as it is when its parent is checked or with `checkAll()`, and does not count for its
  parent's state. It was checked with them.
- `TreeView`: `childrenField` reads nested items also when they carry a `parentId`; their children were missing.
  `collapse()` on a row that failed to load raises no events.
- `Calendar`, `DateBox`, `DateRangeBox`: week numbers are right where the week does not start on Monday (they were one
  too low from Sunday or Saturday), and a row with no day in it has none.
- `Calendar`: the Today button goes to the month of today from the months and the years too; with `minView` `year` or
  `decade` it selects the first of the month, as a click on a month does. `onFocusedDateChanged` no longer occurs for
  the date the calendar starts with.
- `DateBox`: the day it already has closes the calendar when chosen, and replaces a date not finished yet. An open list
  of times follows `timeStep`.
- `DateBox`, `DateRangeBox`: Enter without a change keeps the seconds, or the time, that the field does not show.
- `DateRangeBox`: the calendars offer only the days `minDays` and `maxDays` allow once the start is picked, and every
  day again for the next start. With `datetime`, picking new days keeps the time of both ends; the end went to midnight.
- `DateBox`, `DateRangeBox`, `ColorBox`, `TextBox`: a floating label stays above a placeholder, a mask shown with
  `showMask="always"`, and a date or color not finished yet; it lay over them. The clear button shows for such a text,
  and `clear()` removes it.
- Masked fields: a click in the selected text puts the caret at the first open place.
- `Rating`: the preview goes at once when `preview` is turned off or the rating becomes read-only or disabled.
- `Scheduler`: an appointment dragged by the line between two time rows keeps its place under the pointer; it jumped.
  Let go where it was, it is not saved, and letting go after Escape is not a click.
- `Scheduler`: `showCurrentTime`, `scrollHour` and `texts` changed after it is shown take effect, and so do `phoneView`
  and `tabletView` in their presentation, unless the user chose another view.
- `Scheduler`: `minDuration` holds when resizing by days with the mouse. With the keys, a move that goes on as a resize
  raises `onResizeStart` and keeps its new group. `to` of `onTimeZoomChanging` stays between 0.5 and 4.
- `Scheduler`: in the appointment form the recurrence takes the scheduler's `texts`, and `readOnly` and `editorProps`
  (such as `frequencies`) of its form item.
- `RecurrenceEditor`: a rule of a frequency not in `frequencies` shows its name in the page's language.
- `TabDocumentManager`: a dock area leaves every group of the documents its `minGroupWidth` and `minGroupHeight`, also
  when they change. It left room for one group, and the others went under the area.
- `TabDocumentManager`: `menuPresentation` holds on a phone too, for the title and the rows of the document list. They
  always opened an action sheet.
- `TabDocumentManager`: a floating window opened smaller than it can be (a small `floatingWindowSize`, a narrow dock
  area) has its real size in `rect` and stays inside the viewport.
- `TabDocumentManager`: a pinned tab dragged among the others asks `onUnpinning` once when it is canceled, not twice
  (`onPinning` the same way). A smaller `historySize` or `closedHistorySize` counts at once.
- `TabDocumentManager`: the dock guides stand around the middle of the group and take the pointer on their whole size
  while a document is dragged over its own group too. Their size was read from the middle guide, which does not show
  there.
- `TabDocumentManager`: floating windows, drop marks and dock guides are placed right inside a box with a transform, a
  filter or `contain: layout` (a page that slides in, a drawer), and a maximized window fills the page there. They were
  off by that box's place.
- `Splitter`: `maxSize` holds a pane sized in percent or without a size, also when it changes. A pane follows a change
  of its `size`, and has its size when first shown later (it got 8px).
- `Splitter`: with `x-model`, hidden and collapsed panes keep their size, the sizes go to the right panes, and the panes
  go on filling the splitter after a drag. A drag the browser takes away is told as one that ends.
- `Resizable`: `keepAspectRatio` stays inside `area` and the limits; without `area` the start and top edges may go past
  the parent; `onResizing` and `onResized` carry the event of the move, not of the press.
- `BottomSheet`: a `topGap` in percent is a share of the page or the container (25% gave 20%). It stays at its height
  when another height comes out as tall (`half` and `full` with a large `topGap`); it fell to its lowest.
- `ContextMenu`: in a `BottomSheet`, a `Drawer` or another moved box it opens at the pointer; it opened off by that
  box's position.
- `Popover`: it is shown when `onOpened` comes, so a handler can put focus in it.
- `MenuBar`: `hideWhenMerged` may change while merged, and a bar leaves its main bar when its `mergeScope` is disposed.
- `AppBar`: the names of its actions and of the navigation button follow a change of the language.
- `Draggable`: `onDragEnding` is raised only when the pointer is released, not on Escape or a cancelled pointer.
- `ScrollView`: a load that failed or brought nothing is not asked for again by itself; it repeated without end. A load
  that is over at once leaves the view where it is; it went to the new end and loaded on.
- `ScrollView`: without `stickToEnd`, `isAtEnd` and `onAtEndChanged` are right from the start and when the content, the
  view or `endOffset` changes.
- `FileUploader`: upload progress is that of the file; the bytes of the form around it counted too, so small chunks
  showed 100% from the first one. Set read-only later, it takes the remove buttons of its files away.
- `FileUploader`: `onFileRemoved` occurs for the files `clear()` takes too, and for the one replaced with `multiple`
  off.
- `Wizard`: a vertical wizard with `showStepper` off gives its pages the whole width. `Stepper`, `Wizard`: icon
  components stay with their steps when a step is added or removed or `clickable` changes.
- `MultiView`, `Gallery`: with `swipeEnabled` off, a sideways finger scrolls what is around them. `Gallery`:
  `pauseOnHover` takes effect at once when it changes while the pointer is over the gallery.
- `Pagination`: the adaptive look is full again when a shorter text, fewer pages or fewer options fit the same room.
- `Chart`: a load that failed is said on a line of its own above the values from before, and above the table. It was
  written across the lines, and not at all in the table.
- `BarGauge`: `colors`, `colorField` and `nameField` changed after the gauge is shown are drawn. The bars and the legend
  kept the colors and names they had first.
- `Diagram`: copies pasted again with the keys land a step farther each time, as with `paste()`; they all lay on the
  first one. When the app gives copies ids of its own in `onPasting`, the connections between them and the group they
  are in follow.
- `Barcode`, `QRCode`: `onEncodeFailed` occurs once for a value that does not fit. It came once for each property when
  the code was made.
- `ChipGroup`: with `wrap` off, the focus ring of a chip is drawn whole; the scrolling line cut it.

## [0.1.0-beta.36] - 2026-12-29

### Added

- Scheduler: `fields.recurrenceRule: null` (or `''`) says that the data has no series. Remote filtering then does not
  ask for a rule, which a table without that column refused, leaving the scheduler empty; the form has no recurrence, and
  nothing of a series is saved. `rangeFilter` takes it too (#20).
- `MxForm`: with `closeOnOutside`, a click outside a modal form closes it as its close button does (`onClosing` with the
  reason `'user'`, which can keep it open, and the result `'cancel'`). A press that begins inside the form, or that
  closes a list or a popover open in it, does not close it (#19).

### Changed

- Needs `@motifx-community/design-system` 0.1.0-beta.6 (`color.stroke.shape`).
- Lilac and Material: the wash behind the Scheduler's hours outside work and the days of other months, and Lilac's
  striped rows in DataGrid, are as light as in the other design languages.

### Fixed

- `MxForm`: a form without a width or a height, opened over a form that has them, took that form's size; it is as large
  as its content again. In the same way a `Drawer` or a `BottomSheet` took the size of the one it was opened from, a
  `Skeleton` the height of the tabs or the accordion it stood in, the items of a `FormLayout` group with a `colSpan`
  that span, a `Chat` in a sheet the room for the on-screen keyboard twice, and `Tabs`, `TabDocs`, `Lookup` and
  `GridLookup` a setting of the one around them.
- High contrast: filled chips, avatars, subtle badges, the chosen button of a `ButtonGroup`, a `ProgressBar` without a
  value and, in Lilac, Lounge and Tactile, the Scheduler's appointments have an outline. Their soft fills are the
  page's own black there, so only their text showed.
- Lilac, Lounge and Tactile: the title of a form, a window or a message box stands over its content.
- `ActionSheet`: the title stands over the message and the actions, and in Fluent the separators are as wide as the
  actions.
- `Drawer`: a list takes the drawer's whole width.
- `Popover`: the browser's own padding (3.5 to 3.75 px) no longer surrounds the content.
- `Toast`: the close and action buttons stand on the middle of a single line of text, and no longer make the toast
  higher than its text.
- `Timeline`: a dot stands beside the first line of its card; in the horizontal timeline the line runs under the dots,
  not over them.
- `Chart`: the buttons stand on the middle of the title.
- `BarGauge`: values that end close to each other stand side by side along the arc. They moved out of the gauge, over
  what stood beside it, and their lines ran through one another's text.
- `Toaster`: focus that went from one toaster's toasts into another's goes back to the page, not to a toast that goes
  away.
- `TileView`: a finger reorders the tiles after a long press. The page scrolled instead, and a drag sideways could take
  the browser to the page before.
- A finger held long enough drags on a busy or slow device too: tabs of `TabDocumentManager`, `Sortable`, `Draggable`,
  `TileView`, the Scheduler's appointments and DataGrid's cell and row selection. Its first move came before the late
  timer there and was taken for a scroll.
- Scheduler: an all-day appointment a finger drags into the hours follows it to the end. It was drawn anew there, the
  page scrolled instead and the drag was lost.

## [0.1.0-beta.35] - 2026-12-28

### Added

- `TreeList`: a `DataGrid` whose rows make a tree. Flat rows name their parent (`parentField`, `rootValue`), nested
  rows hold their own (`childrenField`). A `dataSource` with `loadMode: 'all'` is read whole; any other is read on
  demand, the roots first and the rows below a row when it opens (`loadChildren`, `hasChildrenField`), the row busy
  meanwhile, and marked to try again when the load fails. The tree column (`treeColumn`, the first visible one by
  default) shows the indent and the arrow; `autoExpandAll`, `expandedKeys`, `expandAll()` and `collapseAll()` open
  and close rows, `getNode()` says where a row stands (`TreeListNode`), `reloadRows()` reads the rows again. Only the
  rows on screen are drawn: 111,000 rows build, open and close in well under a second and hold as many elements as
  11,100.
- `TreeList` sorting, filters, the header filter and the search keep the tree: rows sort among the rows beside them,
  and a match shows with the rows above it (`filterMode: 'withAncestors'`, the default), also with every row below it
  (`'fullBranch'`), or alone as a flat list (`'matchOnly'`).
- `TreeList` selection: with `recursiveSelection`, selecting a row selects every row below it, and a row with some of
  them selected shows a mixed check box (`aria-checked="mixed"`); `getSelectedRowKeys('all' | 'leavesOnly' |
  'excludeRecursive')`.
- `TreeList` editing: `addChildRow()` and the `addChild` row action add a row below a row, a new parent key moves a
  row, and `deleteMode` deletes the rows below too (`cascade`) or keeps a row that has any (`restrict`).
- `TreeList` moving rows: with `rowDragging`, a row is dragged between rows (`allowReordering`) or onto a row
  (`allowDropInsideItem`), Ctrl+Shift+Up and Down move it among the rows beside it and Alt+Shift+Right and Left move it
  in and out, and `moveNode()` moves it from code. The list moves the row in the data; `onRowReordering` can keep it
  and `onRowReordered` follows. A key move is announced, or why it cannot be made.
- `TreeList` summaries of branches: `nodeSummary` shows in a column of each row with rows below it their sum, count,
  minimum, maximum, average or a `custom` value, read only (`TreeListNodeSummaryItem`: `leavesOnly`, `valueField`,
  `displayFormat`, `customizeText`).
- `TreeList` export and saved layout: Excel and PDF take the rows in tree order, the tree column indented by level
  (Excel with outline levels that fold), and with `collapsedRows` the rows below closed rows too; `layoutKey` keeps
  the open rows and the selection with the rest of the layout.
- `TreeList` keys and accessibility: an ARIA `treegrid` with one Tab stop; in the tree column Right and Left open and
  close rows and move between a row and its parent, `*` opens the rows beside it, right to left mirrored; each row
  says its `aria-level`, `aria-setsize`, `aria-posinset` and `aria-expanded`. The kit strings `gridAddChildRow`,
  `gridDeleteHasChildren`, `gridTreeRowMoved`, `gridTreeRowNoIndent` and `gridTreeRowNoOutdent`, and the
  `datagrid` tokens `tree-indent` and `tree-gap` with the values of the five design languages.
- DataGrid and TreeList: `rowCountMode` says what the row count in the bottom bar counts: `'all'` (the default, as
  before) every row the grid holds once filtered, those in closed groups and below closed tree rows too, or `'shown'`
  only the rows that show, so the count follows the groups and rows as they open and close.
- Docs: TreeList has its own group, with the pages "Overview" (`/treelist`), "Keyboard and accessibility"
  (`/treelist/keyboard`, with a right-to-left example) and "API reference" (`/treelist/api`).
- `--mx-text-select` lets the text of the parts that are clicked or dragged be selected: buttons, tabs, menu items,
  tree rows, list items, chips, tags, avatars, badges, calendar days, grid and pivot headers, form bars, toolbox tools
  and appointments. `none` by default, as before; `text` on `:root` makes their text selectable everywhere, on any
  other element only inside it. When a drag starts (a column, a tab, a row, a tile, a pane's edge, a window), the text
  its press selected is dropped and nothing is selected until it ends, `data-mx-text-hold` on `<html>` meanwhile.
  Drawing surfaces (diagrams, the signature pad, sliders, the gallery) and parts while dragged keep `none`; inputs and
  editors keep their own selection.
- DataGrid, TreeList and GridLookup: the wheel scrolls rows that scroll sideways but not up and down sideways, down
  toward the end of the rows and up toward their start, right to left too. Shift, Ctrl, a sideways wheel or
  touchpad and rows that scroll up and down are left to the browser, as before.

### Fixed

- DataGrid: the line where a dragged row would land did not show in the Lilac, Lounge, Material and Tactile design
  languages (its height was the selection indicator's, which only Fluent draws); it is two pixels high there now. The
  frame of a row to drop onto was drawn under the row's cells, so no language showed it; it is drawn over them.
- DataGrid: over rows that scroll only sideways, the wheel went nowhere: the rows kept it and the page did not scroll.
  The rows now keep an up and down scroll at their edge only while they scroll that way (`data-scrolls` names the
  ways they scroll: `x`, `y` or `x y`), so at their sideways end the wheel goes on to the page.
- DataGrid: a drag that selects rows scrolls sideways too when the pointer is near or past the side edge, as
  `dragSelectionAutoScroll` says; it scrolled only up and down.
- DataGrid: a plain press on a row leaves its text to the browser until a drag selection starts, so a double-click
  selects a word in a grid with multiple selection too. Presses that draw cells, extend, add or check rows still keep
  the text unselected.
- TabDocumentManager: in a compact bar, the "…" button with its "+2" count was wider than the other small buttons
  in the Lilac and Tactile design languages (25 or 26 pixels); it is a 24-pixel square again in every language
  (`tabdocs.actions-small-count` sets `icon-only-square` to 0, so the count fills the square).
- ComboBox, DropDown, GridLookup, TagBox, DateBox, DateRangeBox, ColorBox: made read-only or disabled while the popup
  was open, the popup stayed open and what was picked there still changed the value. The popup closes now, and a pick
  made after that changes nothing. A field reads it through `editableChanged`, called when the user can change the
  value or no longer can.
- HtmlEditor: read-only in the source view, the source could still be edited, and the edit changed the value. The
  source is read-only too now.
- ComboBox: `matchWidth` given after the list was first opened did not reach the list, and a `textField` given later
  did not change the text of the value. Both do now; `iconField`, `groupField` and `itemTemplate` given later redraw
  an open list.
- Popover, Tooltip: content that grew or shrank while they were open left them where they were, cut off at the edge of
  the window; they are placed again now, on the side with room. A popover whose content is taller than the room
  scrolls its body, the header staying.
- Popup, Popover, Tooltip: a target that changes size while they are open moves them along, so a TagBox whose tags
  take another row no longer covers its own box with the list.
- Popover, Tooltip: on a side with too little room they kept no space from the window's edge (their gap to the target
  took it); they keep `--mx-popup-offset` from it now.
- Look changes: Chrome tells fonts loaded long before as loaded again whenever a part asks for them, and each time
  every part that measures its look measured again. In a DataGrid whose actions show as a menu only, this never
  stopped: the "more" button of the rows came and went a few times a second, and could not be clicked. A font counts
  as loaded once now.
- DataGrid: the answer of a save or an async rule that came once the user had gone elsewhere took focus back to the
  grid, so keys typed there went to the grid's row. Focus stays where the user put it now; the message shows and the
  row waits as before.
- MxForm: as a dialog was shown the browser put focus on its first button, the title bar's close button, and the form
  moved it to the first field only a frame later. Enter pressed in between closed the form: a Scheduler question
  answered with Enter at once was cancelled. Focus goes to the first field at once now.
- DataGrid: the line under a row belonged to the row, not to its cells. A press on it took no cell: focus left the
  grid for the page, a Shift+drag selected nothing, and about one press in thirty-six at random landed there. The line
  is the cells' now, and looks as before.
- Chart: as it opened, the marks moved to where the measured texts and the first size put them, as if the values had
  changed, while the labels were there at once: for a moment the bars stood beside their labels. The same values laid
  out again (texts of another size, a font that arrived, a size) land at once now; values that change still move.
- Every field: checked again while an async rule was still running, the first check gave the result shown before both.
  A press on Save does that, as it leaves the field: a form could be saved with a value the server refused, or be held
  back with one it accepted. The first check gives the result of the last one now.
- DataGrid: a drag selection ends with the frame after the button is let go. Delete or Ctrl+C pressed before it could
  miss the last cells, and what a screen reader was told then ("3 cells cleared") was replaced by the older "3 × 1 cells
  selected". A key or a press ends it at once now.
- DataGrid, TreeList, PivotGrid, Scheduler, Sortable, TileView, the document tabs and Diagram: near an edge a drag
  scrolled a step at every frame the screen drew, so it ran 2.4 times as fast on a 144 Hz screen as on a 60 Hz one, and
  crawled where frames were missed. It goes by time now: `scrollSpeed` and `dragSelectionScrollSpeed` are pixels per
  frame of a 60 Hz screen, where the speed is as before.
- Scheduler: in a big view, Ctrl+End and the other keys that go far scroll the cell with focus off the page before the
  new one is there. Focus went to an appointment, then to a button of the toolbar on the way, and a key pressed then
  acted on that. It waits on the scroll box now, and keys pressed meanwhile move on over the cells.
- FormLayout, ValidationGroup, `validateFields`, Wizard: an async rule that failed once the user had gone to another
  field took focus to the invalid one, so keys typed there went to it. Focus stays where the user put it now; the
  message shows as before.

## [0.1.0-beta.34] - 2026-12-26

Needs `@motifx/core` 2.0.0, `@motifx-community/data` 0.1.0-beta.6, `@motifx-community/i18n` 0.1.0-beta.1 and
`@motifx-community/design-system` 0.1.0-beta.5.

### Added

- DataGrid: check box columns. `settings.booleanDisplay: 'check'` (or a column's `display`) shows a yes/no column's
  values as check boxes, and a click on a box or Space on the cell checks and unchecks it without an editor, where the
  column can be edited, and with `toggleable` also in a grid that is not. `saveOnToggle` sends the row at once, as the
  save mode says (batch mode still keeps it for "Save changes"), `applyToSelected` gives the value to every loaded
  selected row, saved together, and `threeState` shows an empty value as indeterminate. The header has a check box for
  every row (`toggleAll`, on by default), indeterminate while some rows are checked. If a save sent by a toggle fails,
  the boxes go back to their values before it. A column's `display`, `saveOnToggle`, `applyToSelected`, `toggleAll`
  and `threeState` take precedence over the settings. `onCellToggling` (cancelable) and `onCellToggled` give the
  field, the row, the rows that take the value, the value and the one before it; `uiLocale` has `gridValueChecked`,
  `gridValueUnchecked`, `gridValueMixed` and `gridToggleAll`. The `datagrid.check` unit has a `selected` state, for
  an unchecked box on a selected row. Off by default: yes/no columns still show text.
- DataGrid: `settings.mouseScroll` scrolls the rows by dragging them with the mouse, both ways, as a finger does on a
  touch screen, and let go while moving they glide on and slow down. A press that moves less than
  `dragSelectionThreshold` is still a click, the middle button drags too, and the pointer is a hand over the rows
  (`data-mouse-scroll` on the grid, `data-mouse-scrolling` while it drags). Shift+drag then selects rows or cells by
  dragging, and the mouse moves a row only by its drag icon or `handle`. Touch screens scroll as before. Off by
  default.

### Fixed

- TreeView, DataGrid, PivotGrid, ToolBox, MxForm, ScrollView and the lists of ListBox and the drop-downs: the mouse
  wheel and the trackpad scroll the page around them again in Chrome when they are given no height and grow with their
  content (a tree in a docked panel that scrolls). Their scrolling part keeps a scroll at its edge from passing to the
  page (`overscroll-behavior: contain`) only while its content overflows it, marked `data-scrolls`; with nothing to
  scroll, Chrome stopped the wheel there, and it worked only over the outer scroll bar.

## [0.1.0-beta.33] - 2026-12-26

Needs `@motifx/core` 2.0.0, `@motifx-community/data` 0.1.0-beta.6, `@motifx-community/i18n` 0.1.0-beta.1 and
`@motifx-community/design-system` 0.1.0-beta.5.

### Added

- Toaster: `closeAllButton` shows a "Close all" button at a position once that many toasts are there, on screen and
  waiting together (`true`: from 2, or a number). It stands at the stack's inner end, away from the edge, on a plate of
  its own (the `toast.close-all` unit and the `toast.close-all-button` place), and closes the toasts of its position,
  the waiting ones too. Its text comes from `uiLocale` (`toasterCloseAll`). Off by default.
- Toast: the close reason `all`, for a toast closed by that button.
- Toaster and `toast`: `closeAll(position?)` closes only the toasts at a position when given one.
- Field tokens: the label has `invalid-focus` and `floating-invalid-focus` states (an invalid field with focus; a
  language that leaves them out keeps the focus colour), and the foot a `floating` state, under a box that holds its
  label.
- Docs: a ChatComposer page under AI chat, with the composer on its own, its tools and its whole API, and on the Chat
  page the members of `ChatToolCall`.
- DataGrid: `settings.density: 'compact'` fits more rows on the screen in any design language: the grid is a compact
  density place of its own, so its rows, header, filter row and the controls in them take the language's compact sizes
  (rows of 32px in fluent, 36px in material, 28px in lilac, lounge and tactile), the text keeping its size. With
  `densitySelector` the user chooses it, by "Compact rows" in the column menu and at the end of the column list; the
  choice is part of the layout (`layout.density`, kept by `layoutKey`, taken back by "Reset layout") and comes before
  the setting. `grid.density` reads it, `GridDensity` is its type, the tokens `datagrid.compact-record-height` and
  `datagrid.compact-row-space` size the rows, and `uiLocale` has the string `gridCompactRows`.

### Changed

- Fields: two groups of buttons side by side in the box (the clear button, then the arrow of a drop-down or a date box)
  sit `field.slot.gap` apart, as the buttons of one group do, instead of the box's `field.gap`.
- NumberBox: the fluent language stacks the spin buttons too, as the other languages do (`spinLayout: 'inline'` still
  puts them side by side).
- Close buttons and icon-only buttons take the shape of their design language: square in fluent, round in material, the
  language's own corner in lilac, lounge and tactile (`button.icon-only-square` is on in every language). The close
  buttons of Window, Drawer, Sheet and Toast are the language's medium size in fluent (32px) and material (40px), and
  material's toast close button is a ghost button in the toast's own colours instead of a filled one.
- Corners and row heights follow the design languages: in material, list rows are 56px with small corners, drop-down
  rows are menu rows, tiles and timeline cards have medium corners, and the calendar's title, arrows, ranges and today
  button are round; in fluent, cards have medium corners, a drawer's panel none, list rows are 40px and drop-down rows
  the medium control height.
- Material: a field is as tall as a button of its size, 40px at md and 32px at sm; a floating label still makes the box
  56px, as M3 asks. The glyphs of a field's buttons are 18px (they were 12px), NumberBox's stacked steps sit closer,
  the help text under a box that holds its label starts where the text does, a switch that is off has the smaller
  thumb (16px, 24px on, 28px pressed), the buttons in a grid's header are 28px, and DateRangeBox is 22.5rem wide.
- The info tone has a colour of its own in every language (design system `color.info.*`, with the new `info.fg`):
  Badge (subtle and outline), Chip, Avatar, a Toast at rest and a message box's glyph take it, instead of the page's
  greys or the accent.
- Toggle buttons: a pressed outline or ghost button is filled clearly in fluent, tactile and lounge (Fluent's selected
  grey, 8%, and 11% under the pointer); it was lighter than an unpressed one under the pointer.
- DataGrid: in fluent and material the rows follow the page's density, as the controls do: under a compact page they
  are 36px in fluent (44px otherwise) and 48px in material (56px otherwise).
- DataGrid: a selected row takes the selection colours in material, and a tint of the accent over them in tactile and
  lounge, where the selection fill alone was hardly apart from the row.
- Lounge and tactile fields: the underline look is a line in the strong stroke, without the sunken shadow, and the
  outline look has a strong bottom edge.
- Gallery: the dots of the other pictures are the secondary text colour at 40% in fluent, material, lilac and lounge.
- Lounge: the speed dial's actions have the shadow of their labels.
- The scheduler's today badge is 32px in fluent, lilac, lounge and tactile (two-digit dates filled it), slider tick
  labels have room in lilac, lounge and tactile, fluent's code cells are 8px apart, and the large accordion header is
  56px in fluent (it was smaller than the medium one) and 64px in material.

### Fixed

- ChatComposer: its box is named by the placeholder, or the kit's “Message”, and keeps that name while a reply is
  written; it had no name of its own, and screen readers read its hint, which then says it queues.
- ComboBox, TagBox and the other fields with a drop-down list: opened the first time near the bottom of the window, the
  list opened downward, squeezed into the little room there, and only from the second time on the side with room. The
  popup was measured before its options were drawn; it is now placed again once they are, before the page is painted,
  and whenever its content changes size while it is open (items that load, a picture). A popup that scrolls keeps its
  scroll when it is placed again.
- Submenus (and any popup opened beside its anchor, lined up at an edge): the first row stands level with the item that
  opened it, not the popup's frame; it sat the popup's padding and border lower.
- Toolbar: the "more" menu draws a line between the moved buttons of two groups also when the separator between them
  stays on the bar.
- Pagination: `showInfo: false` is kept in the full look (the info showed there anyway). Given only `pageCount`, the info
  says "Page 2 of 7" instead of counting 0 items (`uiLocale` string `pagerPageOf`).
- ComboBox and the other drop-down lists: a long list opens with the chosen item in view in a design that leaves room
  between the rows (fluent); the room was left out of a row's height.
- Scheduler: the current-time line of the timeline views was drawn 0 pixels wide.
- Right to left: the open group and detail arrows of DataGrid point down (they pointed up), PivotGrid's expand arrows
  are mirrored, and so are the arrows of Gallery, Timeline and the Splitter's fold buttons.
- Stepper: a done step that is disabled shows its check (`stepper.mark` has a `disabled` state) and a disabled label.
- ChatComposer: its text area keeps no room for a floating label it does not have (material).
- FileUploader: the select button is as wide as its content, not stretched over the box.
- Material: an invalid filled field is marked by its bottom line only, as M3 does, instead of a red frame, and its label
  keeps the error colour while it has focus.
- TextArea: under a floating label, its first line stands where a one-line field's text does, resizable or not; it
  sat 16px lower. Empty, its label rests on that line; it stood 11px below it.
- FormLayout: a check box or a switch beside fields whose label floats stands in the middle of their taller box;
  in material it stood 8px high.
- ColorBox: a floating label stands where the hex starts, after the swatch.
- DataGrid: an editor in a cell writes at the cell's size; in material the text grew from 14px to 16px when editing
  started.
- High contrast: lilac's filled fields have a frame, lilac's code cells and signature pad write in the selection's text
  colour, material's pressed toggle buttons too, and a selected grid row under the pointer keeps its fill.
- Lilac: the split button draws its divider on accent and danger.
- Right to left: a field's prefix and suffix keep their own order ("https://" stayed "//:https").
- DateRangeBox: under a floating label, the end date and the separator stand on the start date's line.
- DateRangeBox: the two dates share the box alike, and the clear button stands after the end date; the end date was cut
  short by the separator and the clear button.

## [0.1.0-beta.32] - 2026-12-21

Needs `@motifx/core` 2.0.0, `@motifx-community/data` 0.1.0-beta.6, `@motifx-community/i18n` 0.1.0-beta.1 and
`@motifx-community/design-system` 0.1.0-beta.4.

### Added

- DataGrid: `settings.selectAllScope: 'page'` makes the header check box and Ctrl+A select only the rows of the page (without
  pages, the rows loaded so far), by their keys. The rows selected on other pages stay selected. The default, `'all'`, is
  every row of the filter as before, with pages and with scrolling.

### Fixed

- DataGrid: with `selectAll: false`, Enter on the header of the check box column no longer selects every row.

## [0.1.0-beta.31] - 2026-12-20

Needs `@motifx/core` 2.0.0, `@motifx-community/data` 0.1.0-beta.6, `@motifx-community/i18n` 0.1.0-beta.1 and
`@motifx-community/design-system` 0.1.0-beta.4.

### Added

- `flush` works in every container, as it does in a `Card`: the control sits on the container's edges over its padding
  and gives up its own frame, and what stands beside it keeps the padding. New are `Tabs`, `TabDocumentManager`,
  `Accordion`, `Popover`, `Drawer`, `BottomSheet`, `Stack`, `DockPanel`, the details of a `DataGrid` row, the tiles of a
  `TileView`, the events of a `Timeline` and the panes and pages of `Splitter`, `SplitContainer`, `MultiView`, `Wizard`
  and `ScrollView`. Only a direct child of the container reaches its edges; in a cell of a `Grid`
  or a `FormLayout` a control keeps its place.
- Gradients by token for your own theme: `--mx-button-face-solid-fill-image`, `-accent-` and `-danger-` (each also per
  state, such as `--mx-button-face-accent-hover-fill-image`), `--mx-tabs-tab-…`, `--mx-tabdocs-tab-…`,
  `--mx-window-bar-…`, `--mx-progress-bar-…` and `--mx-progress-runner-…`. The accent and the danger button can have a
  shadow of their own: `--mx-button-face-accent-shadow`, `--mx-button-face-danger-shadow`. The design languages use none
  of them, so nothing looks different.
- Docs: "Your own theme", from a brand color to a whole theme, with a live example.
- `Popup.open(anchor, { at })` opens at a point of the window, such as the pointer's, and keeps that place on the anchor
  as the page scrolls.

### Changed

- A control with `flush` that was already directly in one of these containers kept its place inside the padding; it
  sits on the edges now. To keep it inside, put it in a `Stack`.

### Fixed

- A `Panel` or a `Card` with `flush` gives up its own border, corners and shadow. It kept them.
- DataGrid: `masterDetail.template` without parameters (`template: () => <Orders />`) is the template. It was taken for a
  getter, so the rows had no details and nothing said why.
- DataGrid: a right click opens the row menu at the pointer. It opened under the end of the cell, far from the pointer in a
  wide one. A click on the same cell closes the menu now; the menu key still opens it at the cell.
- `Scheduler`: a template without parameters (`dateCellTemplate: () => <Header />`), on the scheduler or on a view, is the
  template, and so is a `factory` of `TabDocumentManager`. Both failed with "is not a function". A function that gives the
  template or `null` is still followed, and `functionValue` tells them apart in your own controls too.
- README and getting started: the example that changes the accent color no longer overrides the high contrast theme, and
  it has colors for the dark theme.
- `HtmlEditor`: when the theme changes, the text's own colors change with it. They kept the old theme's until the
  background had faded to the new one, so dark text was hard to read on a dark background for that time.

## [0.1.0-beta.30] - 2026-12-19

Needs `@motifx/core` 2.0.0, `@motifx-community/data` 0.1.0-beta.6, `@motifx-community/i18n` 0.1.0-beta.1 and
`@motifx-community/design-system` 0.1.0-beta.4.

### Added

- `GridLookup`: a field that opens a `DataGrid` on a popup to choose one row, for lists one search box cannot narrow
  down. Typing on the field opens it with the text in the first filter box; Tab goes through the filter boxes, Down to
  the rows, Enter chooses and Escape closes. The header filters, sorting and the other grid settings are there through
  `settings`. The grid reads a source of its own over the adapter of `dataSource`, so its filters and sort reach no
  other grid or list. The field works as in `DropDown`: a value on no loaded page, `valueText`, the clear button,
  validation.
- DataGrid: `focusFilter(field?, text?)` sets focus in the filter row and types `text` there; `onceLaidOut(run)` runs
  something once the rows can take focus.
- `Popup.hasOpenPopup`: whether a popup opened from inside this one is open. `DataItems.setDataSource(source, false)`
  takes a source without loading it.

### Changed

- DataGrid: the actions column is as wide as the buttons of its rows. It was 140 pixels wide with one button too. The new
  default of `settings.actionsWidth` is `'auto'`: up to 140 pixels, the buttons that do not fit still go into "more". The
  column grows when a row with more buttons shows and does not shrink again while the rows scroll. A number sets the
  width as before (`actionsWidth: 140` for the old look).
- Types: the `lookup` of a DataGrid column is now `GridColumnLookup` (it was `GridLookup`, the new component's name).
- `styles.css`: a rule that ended in a list (`:where(.a, .b)`, `:is(.a, .b)`) was tried on every element of the page,
  as the browser does not index such a list. The build now writes the list out (`:where(.a), :where(.b)`) wherever
  the specificity stays the same. A change that restyles the whole page, such as a modal that opens, takes about
  10–35% less time; the look is unchanged. The time still grows with the page behind the modal: the browser restyles
  each element there that uses a custom property.

### Fixed

- DataGrid: with `newRow.pinned`, a new row left with an arrow key, a click or by focus going elsewhere was saved but
  stood under the empty row, as if it had not been added; only Tab scrolled to it. The rows now scroll so that it is
  in view. After a click they do so once a double click is over, and a view that is elsewhere in the rows stays there.
- DataGrid: the "more" button of the row actions was measured a few pixels too narrow in some design languages, so it
  could run over the edge of its column.

## [0.1.0-beta.29] - 2026-12-18

Needs `@motifx/core` 2.0.0, `@motifx-community/data` 0.1.0-beta.6, `@motifx-community/i18n` 0.1.0-beta.1 and
`@motifx-community/design-system` 0.1.0-beta.4.

### Added

- DataGrid: `newRow.pinned` keeps an empty row in view at `newRow.position`, under the header (`'top'`) or above the
  totals (`'bottom'`), while the rows scroll. Typing into it (or Space on a check box, a paste, `cellValue()`) makes
  it a new row, which stays there while it is edited; once it is left it joins the new rows and the empty row comes
  back. "New row", `addRow()` and the Tab chain go to it, so rows are entered one after the other in the same place.
  The empty row has no actions, selection or drag handle, does not count as a change, and Delete, a copy of
  cell ranges and one value filled over them leave it as it is.
  It shows while rows can be added (`settings.addRows`), not with `editMode` `'form'` or `'popup'`, and on every
  page in paged mode. Off by default.

## [0.1.0-beta.28] - 2026-12-09

Needs `@motifx/core` 1.2.0-rc.31, `@motifx-community/data` 0.1.0-beta.5 and `@motifx-community/design-system`
0.1.0-beta.4.

### Changed

- Component tokens (`--mx-<component>-*`) are no longer declared on `:root` and on every `data-theme`,
  `data-design-language` and `data-density` element. Every element used to inherit nearly 6,000 of them, and the
  browser carried them through every style change of the page: in a page of 1,700 elements, opening an empty
  `<dialog>` took about 75 ms and a change of one inherited value about 66 ms. Each component now reads its tokens on
  its own root, with its design language's value as the fallback (`slots.css`, `places.css`); where the languages
  differ, the value of the nearest `data-design-language` is taken through a switch it declares
  (`--_mx-language-<language>`). An override on `:root`, or on any element around a component, works as before, and
  now also inside a nested `data-theme`, where the kit used to declare its values again over it. The look in every
  design language, theme and density is unchanged.
- A component token written as `initial` no longer removes a part: the design language's value stands. To remove a
  part, write its neutral value (`0px`, `transparent`, `none`).
- A component token read outside its component (`var(--mx-button-…)` in an app's own CSS, `getComputedStyle`) is
  empty unless the app writes it. The few the kit reads outside their component stay declared (`$global` in the
  schema): `field.gap`, `field.label-gap`, `field.label-width`, `field.label-font-size`, `field.label-font-weight`,
  `layout.space.*`, `layout.breakpoint.*`, `list.item-height`, `popup.offset`, `sheet.top-gap` and
  `sheet.peek-height`. `cssVar()` of a component token falls back to the component's slot
  (`var(--mx-button-variant, var(--_button-variant))`), so it holds the value inside that component.
- `TabDocumentManager`: the button that hides a document which may not close (`closable: false`, `allowHide`) draws
  a line instead of ×, in a dock area's bar and on a phone's bar and list. It looked like close, so a hidden panel
  seemed gone for good. Its name (`Hide {title}`) and what it does are unchanged.

### Fixed

- `DataGrid`: in `saveMode: 'batch'` the built-in `save` row action and the Save of the edit form and popup (Enter
  too) send their row (#16). They closed the row and sent nothing, so a Save looked done while its edits waited for
  `saveChanges()`. They now send that row alone, through the data package's new `ChangeTracker.saveRows`; the other
  rows keep their changes until `saveChanges()`.

## [0.1.0-beta.27] - 2026-12-09

Needs `@motifx/core` 1.2.0-rc.31, `@motifx-community/data` 0.1.0-beta.4 and `@motifx-community/design-system`
0.1.0-beta.4.

### Added

- `Stack`: `align="control"` puts a row of controls on one line, as a form does. The labels above the fields share a
  line, and every box, button, check box and switch sits on the line under it, so a button next to a field with a
  label is on the field's box, not on its label. A field's help text or error stays under its box, a child with
  `grow` takes the free space by its column, and a short row gives way as a row does. With `wrap` the row stays on
  that line while its children fit on one line, and wraps when they do not; the stack measures its room and its
  children for it. A row that wraps onto more lines, or runs from the end with `reverse`, cannot share lines: there the
  children's bottom edges meet. `StackAlign` is the new type of `align`.
- `Toolbox`: a panel of tools in groups, as design surfaces keep beside them. A search box finds a tool by its text,
  whatever its case and marks; groups open and close (`expandedKeys`, `expand`, `collapse`); a pointer row (`pointer`)
  stands first in each. A click, Enter or Space arms a tool (`armed`, two-way with `x-model`, `onArmedChanged`) and
  Escape puts it down; a tool dragged out follows the pointer as an image, and the app decides what a drop does
  (`onDragStart`, `onDragMove`, `onDrop`, `onDragCancel`, `cancelDrag`). It is one Tab stop, a tree for screen
  readers. `compact` shows the glyphs in a grid, their texts as tooltips; `'auto'` turns to the grid while a text is
  cut short. Its tokens are `--mx-toolbox-*`; its texts `toolbox`, `toolboxSearch` and `toolboxNoMatches`.
- `flush` on every control: `true` sets the control on the edges of the container it stands in, over the container's
  padding: on the sides, at the top when it comes first and at the bottom when it comes last. Its own frame and corners
  give way to the container's, so a list or a grid in a card has no second border. A `Card` (its content), a `Panel`, a
  `GroupBox` and the content of an `MxForm` window or dialog lay it out; a panel or a group with a frame keeps it, and
  the control takes the corners inside it. Wherever else it stands, what holds it is its frame and the component that
  holds it places it: a `ListBox` draws no frame, fill or shadow of its own and keeps no room for one, neither in its
  border nor in its padding, so its search box and rows line up with what stands beside it (on a container's edges it
  keeps its padding from the container's frame); a `DataGrid`, `PivotGrid`, `Scheduler`, `Diagram` or `DiagramMap`
  drops its border and corners. The control is marked `data-flush`.
- Glyphs for editing and for laying out objects on a page: `cut` and `paste` (next to `copy`); `bring-to-front`,
  `send-to-back`, `bring-forward` and `send-backward`; `distribute-horizontal` and `distribute-vertical`; `same-width`,
  `same-height` and `same-size`; `align-objects-start`, `align-objects-center`, `align-objects-end`,
  `align-objects-top`, `align-objects-middle` and `align-objects-bottom` (the objects' edges, apart from the text's
  `align-left`, `align-center`, `align-right` and `align-justify`); `grid`, `snap-to-grid` and `ruler`. Each has its
  helper in `core/glyphs` (`cutMark`, `pasteMark`, `bringToFrontMark`, … `alignObjectsStartMark`, … `rulerMark`).
- Glyphs `arrow-up`, `arrow-down`, `sort-ascending`, `sort-descending`, `parameter` (two sliders) and `function` (ƒx),
  with their helpers in `core/glyphs` (`arrowUpMark`, `arrowDownMark`, `sortAscendingMark`, `sortDescendingMark`,
  `parameterMark`, `functionMark`).
- `FormLayout` from a schema: a `writeOnly` field (a password, a key) is edited masked and never shown back. The field
  starts empty whatever the data holds, and left empty it is not written. Needs `@motifx-community/data` 0.1.0-beta.4.

### Changed

- `FormLayout`: the items of a row share lines. Every label of a row sits on one line, at its bottom when one of
  them takes two lines, and every box, check box, switch and button starts on the line under it; a label of two lines
  moved its own box down and a check box, a switch or a button stood level with the labels. A check box or a switch
  sits in the middle of the boxes beside it, also where they are taller than it. A field's help text or error stays
  under its own box.
- Fields: the box and the line under it are held in a new part, `.mx-field__body` (`display: contents`), between the
  field and them: `.mx-field > .mx-field__body > .mx-field__box` and `.mx-field__foot`. CSS that reached the box or
  the foot as a child of the field (`.mx-field > .mx-field__box`) reaches it through the body now. `FileUploader`'s
  list of files is in the body too, under the help text.
- The docs examples that put a field with a label beside a button, a check box, a switch or an output in a row use
  `align="control"`: on one line where the row fits on a phone, with `wrap` where it does not. A button beside the
  text it writes stands in a `Stack` with `align="center"`. The example's stage lines its children up at the bottom,
  so a button met a field at the foot of its help text, and a text stood up to 10 px off a button's middle.
- `DataGrid` headers: the filter and menu buttons no longer take room from the title while they are hidden. They
  stand over the header on the side its text is not (the end, the start in a column aligned to its end), the filter
  at the edge and the menu inside it, and showing them moves nothing. While they show (under the pointer or the keys,
  always with `headerButtons: 'always'` and on touch screens) the room they take is kept beside the text, and a title
  that reaches them is cut with an ellipsis; a column with a filter shows the filter button alone and keeps room for
  that one. The title and the sort mark stand on the column's edge, as its values do: the title of a column aligned
  to its end or its centre stood 16 to 54 px away from its values. Under the pointer a centred title keeps the
  middle, so that nothing moves; where the buttons show all the time, it gives up the middle before it is cut. On
  the docs pages, in every design language and density, titles were cut at rest 520 times in 166 headers; none are
  now. Fitting a column to its content counts the title whole, with the room of its buttons. A header cell carries
  `data-align` (`'center'`, `'end'`), `data-buttons` (how many buttons it has) and `data-filtered`; a band's header
  the first two. CSS that laid the buttons out in the header's row reaches them as parts placed over it now. In a
  header aligned to its end the buttons stand at its start, so a press there opens the menu and starts no drag.
- `DataGrid`: the adaptive pager has two more steps where its compact look does not fit either, as on a phone: it
  drops the first and last page buttons (the page number box reaches those pages), and then puts the page sizes on
  a line of their own, at its end, the steps on the next. At 390 px the compact pager was 9 to 92 px wider than the
  room in the bar, and was cut. A pager whose page sizes stand apart carries `data-sizes-apart`.
- `Wizard`: a vertical wizard stands its stepper beside the pages where the room it is laid out in is as wide as the
  `sm` breakpoint, and above them where it is narrower: at 390 px the stepper's column left the pages 68 px and the
  buttons stood 50 px out of the wizard. `orientation` takes values per breakpoint of that room too
  (`{ xs: 'vertical' }` stands at every width); its type is `Responsive<StepperOrientation>`.
- Lists: a group's header stands in the middle of its row, where it sat at the bottom, near its items.
  `--mx-list-header-padding-bottom` is gone.
- Floating labels: in a field with an icon at its start, the label rests in the box beside the icon while the field
  is empty, where the text starts, and moves up when it is focused or filled, as in a field without one; it stood
  above the icon at all times. In an outlined field with a notch it moves up into the notch at the start.
- Fields: the arrow of a `DropDown` and a `Lookup`, and the steps of a `NumberBox` stacked at the end of its box,
  stand where a field button's glyph does: in the middle of a button's room, a button's inset from the edge. In boxes
  one under another the glyphs at the end now line up. The arrow stood 5 px from the edge and the stacked steps 7 px,
  where a combo box's or a date box's arrow stands 9 to 23 px from it, as the look, the density and the size have it.
  The spinner of a drop-down that waits for its item takes the arrow's place. Stacked steps keep their width
  (`--mx-number-box-step-stacked-min-width`) in the middle of that room; `--mx-number-box-spin-inset` sets only the
  room above and below them now.

### Fixed

- `MxForm`: closing a file picker without choosing a file no longer closes the form (#15). A file input fires a
  `cancel` event then, and it bubbles to the form's dialog, which took it for Escape. The form answers only its own
  `cancel` now.
- `DataGrid`: scrolling no longer styles every cell of a row again each time the row moves. A cell drew its row's
  fill by inheriting the row's background, and in the browser a part that inherits a property that is not inherited
  is styled again with every change of its parent's style: on each frame of a scroll, all the cells of the rows that
  moved, more slowly with every place a row had taken. The cells draw the fill from custom properties the row sets,
  `--_datagrid-row--bg` and `--_datagrid-row--image`. Scrolling a grid of 171 cells at 60 frames a second spends
  about 0.3 ms a frame on styles instead of about 10 ms, and drops no frames where it dropped one in five. The look
  is unchanged. CSS that gives a row a background of its own no longer reaches its cells; the
  `--mx-datagrid-row-bg` token still does.
- `DataGrid`: scrolling sideways with virtual columns does less work on each frame. A row draws only the cells that
  come into view, and no longer goes over the cells it took out before: it went over every cell it had made since the
  grid opened, so a scroll cost more the farther it went. A group's footer row does the same, and draws itself once
  when cells come into it, where it drew itself again for each of them. The row of totals writes a cell only when
  what it shows changed, and the order of the columns shown is worked out again only when something it reads
  changes, where each part of the grid worked it out again on every frame. On the 200 columns of the docs' example,
  the script of a sideways scroll takes 30 to 40 % less time, and the grid scrolls at 59 to 60 of 60 frames a second
  where it dropped 7 to 16 of about 110 frames. `onCellPrepared` runs for the cells that come into view, and
  `onRowPrepared` with them; the cells that stay are not told again.
- `DataGrid`: a group's row is no longer 1.5 px higher than it should be. Its content sat on the line's baseline,
  and its toggle, which has no text, set it low, so the line grew under it and the row with it.
- `RibbonMenu`: the text of a large command with a menu no longer runs over its arrow where the group is short, as in
  the compact density: the icon gives way to the text there (16 px in place of 32 in the default look) and keeps its
  size where both fit. The arrow of a large command stands in the middle of its part, which shows under the pointer;
  it stood 2 px above it. `--mx-ribbon-menu-large-arrow-padding-top` and `-padding-bottom` are 2 px each, in place of
  0 and 4 px, in every design language.
- `RibbonMenu`: a tab shown after the first takes the commands the user hid and moved (`customization`'s `hidden`
  and `order`). Its groups were made before their keys were known, so their commands showed as given until the tabs
  were given again.
- `RibbonMenu`: "Undo all changes" brings back the layout and the display the app gave (`layout`, `display`, a
  value or a function), and tells `onLayoutChanged` and `onDisplayChanged` when they change. The customization
  became empty while the menu kept the layout and the display the user had chosen, so a saved customization opened
  another look on the next visit. A customization given without a layout or a display gives the app's back too.
- `RibbonMenu` right to left: the scroll buttons stand the right way up. The whole button was turned to point its
  arrow the other way, so in the tactile look its thick lower edge and its light were at the top; only the arrow is
  mirrored now.
- `FormLayout`: a check box or a switch whose caption runs to more lines than its line holds stays in the middle of
  the boxes beside it, its caption's first line next to it. Centred against the whole caption, it went down with it:
  4 px for a caption of two lines in the tactile look.
- `ListBox` on a `Drawer`, a `BottomSheet` (and an `ActionSheet`) or a `Popup` draws no fill or shadow of its own, as
  those surfaces' tokens say (`--mx-drawer-list-box-*`, `--mx-sheet-list-box-*`, `--mx-popup-list-box-*`). The list
  box's own tokens (`--mx-listbox-field-*`) outweighed what the surface gave, so in the tactile, lilac and lounge looks
  the list kept its fill and its inset shadow there. Where a surface gives nothing, the list box's own tokens apply as
  before. Such a list also keeps no room for the frame it does not draw (`--mx-drawer-list-box-border-width`,
  `--mx-sheet-list-box-border-width`, `--mx-popup-list-box-border-width`, 0 in every look): its box kept a clear border
  as wide as the frame, so its rows stood 1 px in from where its padding puts them. A list box with `flush` does the
  same.
- `Button` in the tactile look: a disabled accent or danger button is flat, its edge as thin as its other sides
  (`--mx-button-face-accent-disabled-border-bottom-width`, `-danger-disabled-`), so its caption stands in the middle
  of what shows. Its fill reaches under the clear frame, and the thicker edge stood the caption 1 px above it.
- `ExpressionEditor` with `multiline`: a floating label no longer lies over the first line. The label has its own
  band above the lines and rests on the first line, as in a `TextArea`; the lines started at the top of the box,
  under the label. In every design language the first line stands where a single line stands in the box, as in a
  `TextArea`: it stood against the box's top edge.
- `TagBox`: the box is as high as the other fields of its size. Its buttons, taller than a tag, made it 2 px higher in
  the tactile, fluent, lilac and lounge looks, and 18 px in the material look; they stand in the middle of the box
  over the room around the tags. The text stands on the tags' line, where it stood 1 px above them.
- `TagBox` with a floating label: the tags stand under the label, which stood over their top edge. Empty, the box is
  laid out as the other fields are, its text on their text's line; with tags, the box grows to hold them under the
  label, as it does for more rows of tags.
- `TagBox`: the remove button of a tag is no bigger than the inside of the tag. In the compact density the tag is
  shorter than the button, which stood 1 px out of it, and its background under the pointer with it.
- `Toolbar`: a toolbar being disposed no longer reads its items again when the app's commands change. Core disposes
  its buttons before the toolbar itself, and a place disposed with it (a document whose commands its items name) takes
  its commands away in between: the toolbar filled buttons that were gone, and threw from their `unfollow`. It stops
  hearing the commands as soon as its disposal starts, and `items`, `commands`, `customization` and `refresh()` given
  to a disposed toolbar change nothing.
- `Badge` in a line of text stands in the middle of the line and no longer makes it taller. It was set on half the
  height of a small letter (`vertical-align: middle`), up to 2 px under the text's middle, and grew the line by up to
  1.5 px, which moved the text. An empty piece of the text around it, as tall as its line, now gives the badge its
  baseline. A badge taller than the line grows it by as much above as below. A badge on a corner (`position`) is
  unchanged.
- Docs: the status buttons of the DataGrid filtering example stand in the middle of their filter cell, as the other
  editors do. The example put them in a box of their own, which stood them off the middle.
- Docs: the ShortcutEditor's "Programmatic use" example shows its shortcut. The height it gave the editor left its
  list no room: in nine of the ten looks the shortcut was cut or hidden.
- Docs: the TextBox and Slider examples of the three sizes put them on one line with `align="control"`, their
  labels on a line and their boxes on one middle line. Centred as a whole, a small field's label stood lower than a
  large one's; and three fields of the default width did not fit the page's column, so the large one went to a line
  of its own.
- Docs: the Scheduler's big data examples fill the week the scheduler shows, from its own `firstDayOfWeek`. They
  filled the week from Monday, so where the locale starts the week on a Sunday, on a Sunday only its first day had
  appointments. The browser check of the page runs on a Sunday and looks for appointments on every day.
- Docs: the "Show code" button stands on the middle line of the example's title bar. It stood in a line of text,
  which grew around it and set it below the title's middle.
- Docs: the titles of the Choice, Editors and Feedback overviews take their own size and no margins. The page's
  heading rule outweighed them, and the Feedback title stood 8 px below the middle of its buttons.
- Docs: the feedback block at the foot of a page has the same room above and below. The page's heading rule gave
  its title a 40 px margin over the block's padding, and "No open issues" stood 12 px lower in its tab.
- Docs: the panels of the Layout and Resizable examples have the same room on every side. The paragraphs in them
  added their margins inside the panel.
- Docs: the Editors overview pairs fields whose boxes share a line. Side by side, a slider's box stood off a text
  field's in every look.

## [0.1.0-beta.26] - 2026-12-05

Needs `@motifx/core` 1.2.0-rc.31, `@motifx-community/data` 0.1.0-beta.3 and `@motifx-community/design-system`
0.1.0-beta.4.

### Added

- `HtmlEditor` keeps the layout of tables, from wherever the HTML comes: a web page, a document editor, a spreadsheet,
  a word processor, a received mail (#13). A table in a table cell stays a table of its own (sixteen deep), and how a
  table and a cell are drawn is kept and written back as their `style`: width and height, fill, the borders of each
  side, a cell's padding, the space between cells or `border-collapse: collapse`, a table centered or at the right, a
  cell's vertical place. Old attributes read too (`width`, `height`, `bgcolor`, `border`, `cellpadding`,
  `cellspacing`, `align`, `valign`), and a row's fill, height and `valign` reach its cells. In such a layout the caret,
  typing, deleting and Tab work in every cell, and the table commands on the table the caret is in. A table and a
  line can be put in a cell. Eleven samples (five kinds of pasted tables, six of mail) keep every table, cell and
  property through reading and writing (`pasted-tables.test.ts`, `mail-html.test.ts`).
- `HtmlEditor`: `tableAttributes` writes tables and cells with the old attributes too (`width` and `height` in pixels
  or percent, `bgcolor`, `align="center"`, `cellspacing`, `valign`), beside their `style`, for HTML that a mail
  program taking little CSS draws. Off by default.
- `HtmlEditor`: on a dark theme, a color of the text that would not read on the dark background shows lighter, its
  hue kept, and text on a highlight or in a filled table cell shows in a color that reads there. Only the page shows
  them so: the value keeps every color as written. `adaptColors={false}` shows the colors as written.

### Changed

- `HtmlEditor`: a table inside a cell is no longer flattened into its text, and a line (`<hr>`) in a cell is kept.
- `HtmlEditor` docs: the "Colors and fonts" example follows the site's theme; it kept the editor light on a dark one.

## [0.1.0-beta.25] - 2026-12-03

Needs `@motifx/core` 1.2.0-rc.31, `@motifx-community/data` 0.1.0-beta.3 and `@motifx-community/design-system`
0.1.0-beta.4.

### Added

- `Chat`: a reply gives files and charts (#14). `reply.attachment({ name, type?, size?, url?, file? })` puts a file a
  tool made in the flow as a chip, and `reply.chart({ type?, title?, subtitle?, categories, series, horizontal?,
  stacked?, format? })` gives values by category. The chat draws a chart through its door, the `chartRenderer` prop
  (`ChatChartRenderer`): the kit's `chatCharts` draws it with `Chart` (`bar`, `line`, `area`, `pie` or `donut`, a series
  of its own `type` as a line over bars, its table a button away). Without a door the chat carries no chart code and a
  chart shows its values as a table in the kit language. The chart is a part of the message (`ChatChartPart`,
  `kind: 'chart'`), so a turn drawn again shows it; its marks come in only while the reply is written.
- `Chat`: a file's chip saves the file, in a reply and under the user's question: a click, Enter or Space saves it
  from `url` or from `file`, and an address of another site opens where `linkTarget` says. The chip is a button named
  "Download orders.csv" (the `chatDownload` text).

### Fixed

- `Chat`: a file that is not an image no longer takes its `url` for a picture: a chip shows a picture only for an
  image, by its `type` or, without one, by its name's extension.
- `TabDocumentManager`: a group with no documents can be closed. A split from the strip's button, `Ctrl + \` or the
  strip menu opens an empty group when the group's only document cannot be open twice, and nothing closed it: its
  "…" list offered "Close all" over no documents, and the close keys needed a document. The strip menu and the "…"
  list have "Close group" (`closeGroup` in `TabMenuCommand`, the `tabDocsCloseGroup` text), and the close keys
  (`closeTab`, `closeAllTabs`) close a group with no documents, never the last one. "Close all" and "Close saved" in
  the "…" list are disabled when they have nothing to close, as in the strip menu.

## [0.1.0-beta.24] - 2026-12-02

Needs `@motifx/core` 1.2.0-rc.31, `@motifx-community/data` 0.1.0-beta.3 and `@motifx-community/design-system`
0.1.0-beta.4.

### Added

- `onLookChange`, `measure` and `styleOf` from the package entry, for a control that paints with a value of the look
  (a canvas, a part another library draws): it hears a change of the design language, the theme, the density or the
  reading direction, reads the computed values with the other reads of the frame and writes after them.
- `Control.isEnabledChanged(enabled)`, a protected hook called when `isEnabled` changes by the control's own
  `enabled` or by that of a control it stands in, for what the kit cannot disable itself.
- `HtmlEditor` keeps the color, the highlight color, the font and the size of text (#13). They are read from the HTML
  the editor is given (a value, a paste, a received mail): `color`, `font-family`, `font-size` and the `font` shorthand
  on any element around the text, `background-color` on an element that stands in a line, `<font color face size>`
  and `<mark>`; a color in any form CSS has for one. They are written back in one `span` per run of text, each color
  as `#rrggbb`. Every value is rebuilt from what was understood of it, so nothing else of a `style` gets through.
- `HtmlEditor`'s commands `textColor`, `backColor`, `fontFamily` and `fontSize`: `execute(command, value)` gives the
  style, `null` takes it off, and `commandValue(command)` tells what the selection has. The toolbar has a list of
  fonts, a list of sizes and the two color commands, which show the color of the selection; the ribbon has them in
  its Font group, the lists as drop-downs. A color command opens a dialog: a color of the editor's is chosen with one
  press, any other is made in the picker. `fonts`, `fontSizes` and `colors` say what they offer.
- `HtmlEditor`'s `textStyles`: `false` makes it an editor of plain formatted text, which drops colors, fonts and
  sizes from any HTML it is given and has no command for them.
- `HtmlEditor` fills its place: a percentage as `height` (`height="100%"`) is the whole field's, and the text area
  takes what the label, the bar and the message leave.
- `ColorPicker.onPresetSelected`: occurs when a preset color is clicked, also when it is the color already shown.
- Tokens `html-editor.color-mark-size`, `html-editor.color-mark`, `html-editor.font-list-width`,
  `html-editor.size-list-width` and `html-editor.lists`; glyphs `text-color` and `text-background`.

### Changed

- `HtmlEditor`'s toolbar lists its items in the order they are used most (the lists and the links before the marks
  used least), since the items at its end are the ones a narrow bar moves into its "more" menu.
- `HtmlEditor` reads the weight and the slant of a `font` shorthand, and the color and the font a list, a table, a
  part of a table or a row sets for the text inside it.
- A link in `HtmlEditor` keeps its own color where only an element around it sets one.

### Fixed

- `HtmlEditor`'s ribbon: a toggle (Bold, a list, an alignment, the HTML source) shows the state of the selection. It
  showed its own last click: pressed after a click that took the mark off, and unchanged by the keys, by undo or by
  a move of the caret.
- `Toolbar.refresh()` with the same items no longer puts every item back on the bar to measure them all again. An
  editor that calls it with every key had its bar laid out again each time, and a click or a test that read the bar
  in between found the items that belong in its "more" menu.
- `HtmlEditor` writes its toolbar or its ribbon only when something they show changed, instead of drawing every
  icon again with every key and every move of the caret.
- `DataGrid` master-detail: details whose content grows (items added in them, a grid in them loaded, a part made)
  were drawn over the rows below them for a frame or two, until those rows moved; with several details open the page
  flickered at each change. What lies past the height the rows below were placed for is now not drawn until they
  have moved (`clip-path`), so nothing ever lies over them.
- `DataGrid` edit form and rows whose text wraps: the same for them. The form was drawn whole over the rows below
  for two frames when it opened and for one when a message made it taller, and a row whose text was edited longer
  for one frame; now neither is drawn past the room the rows below were placed for until they have moved.
- `DataGrid` details, edit form and rows whose text wraps are measured as soon as what they hold changes (items added
  or taken out, a message shown or gone, a text edited), before the screen is drawn, so the rows below move in the
  same frame. Before, they moved a frame later: a part that got shorter left empty room above them for that frame,
  and one that got taller was cut short for it. The size watch still tells what changes without the content (a
  width, fonts loaded), a frame later, with the clip above for that frame.
- `HtmlEditor` in a design language that floats the labels of its fields (`material`): the text area was as narrow
  as its text and stood at the end of the box, and the label lay over the bar. The label's mode is the editor's own
  now (token `html-editor.field.label-mode`, `top` in every language), and a label asked to float stays above the box.

## [0.1.0-beta.23] - 2026-12-01

Needs `@motifx/core` 1.2.0-rc.31, `@motifx-community/data` 0.1.0-beta.3 and `@motifx-community/design-system`
0.1.0-beta.4.

### Added

- `HtmlEditor`'s `ribbon`: the commands in a ribbon (a `RibbonMenu`) instead of the toolbar, the developer's choice:
  Home (history, font, paragraph, styles), Insert (links, images, tables, blocks), View (the HTML source), and a Table
  tab of its context while the caret is in a table. `ribbonPart` gives it, to add tabs, groups or commands.
- Resizing an image in `HtmlEditor`: a click selects it and shows handles at its corners; dragging one resizes it in
  its proportions, its size shown under it, in one edit undo takes back. The width is written as the image's `width`
  (its `height` goes). Tokens `html-editor.handle-size`, `html-editor.handle`, `html-editor.size`.

### Fixed

- `HtmlEditor`: an image stands in its line between the words around it (the reset made it a block of its own), and
  an image selected alone shows as selected.

## [0.1.0-beta.22] - 2026-11-30

Needs `@motifx/core` 1.2.0-rc.31, `@motifx-community/data` 0.1.0-beta.3 and `@motifx-community/design-system`
0.1.0-beta.4.

### Added

- `HtmlEditor`: a field that edits formatted text and gives HTML as its value. Paragraphs, headings, code blocks;
  bold, italic, underline, strikethrough, code, subscript and superscript; bulleted and numbered lists with indents;
  alignment; links, images and tables through small dialogs; quotes and horizontal lines; clearing the formatting;
  undo and redo; the HTML source to edit as text. A toolbar (`toolbar`) whose items move into its "more" menu when
  they do not fit, the usual keys (Ctrl/Cmd+B, I, U, K, Z, Y and more, Tab in lists and tables, Alt+F10 to the
  toolbar), `execute(command)`, `canExecute`, `insertHtml`, `selectedHtml`, `height`, `minHeight`, `placeholder`,
  `sourceView`, `spellcheck`, `uploadImage` and `dataImages`, and the label, help text and validation of every field.
  What it reads (a value set, a paste, a drop, the source) keeps only what it can show, so no script, style, event
  attribute or `javascript:` address gets in, and its value is always the HTML it writes. The text is kept as a
  document of its own and drawn by the kit, so typing never has the browser rewrite it, and an input method's text is
  read once it is composed. Its blocks look as Markdown's do in every design language (tokens `html-editor.*`); its
  kit strings are `htmlEditor*`; 25 new glyphs for its toolbar. The docs have its page.

## [0.1.0-beta.21] - 2026-11-30

Needs `@motifx/core` 1.2.0-rc.31, `@motifx-community/data` 0.1.0-beta.3 and `@motifx-community/design-system`
0.1.0-beta.4.

### Fixed

- `DataGrid`: rows given while the grid waited to be built (in a part held by `x-wait`, such as `Tabs` waiting for
  their data) show once it is built, instead of "no data" until a sort; the rows the grid read already are not loaded
  twice (#12).

## [0.1.0-beta.20] - 2026-11-30

Needs `@motifx/core` 1.2.0-rc.31, `@motifx-community/data` 0.1.0-beta.3 and `@motifx-community/design-system`
0.1.0-beta.4.

### Added

- `firstMinSize` and `secondMinSize` of `SplitContainer` also take values per breakpoint (`{ xs: 120, md: 320 }`), so a
  split that stacks its panes in a narrow room can ask less of them there (#10).

### Changed

- `SplitContainer`: when the room cannot hold both minimum sizes, the panes share it in their proportion, instead of
  the second pane keeping its minimum and the first going to almost nothing (#10).

### Fixed

- `Card`: a `Toolbar` as the `action` no longer squeezes the title a few letters a line. The title and the toolbar
  share the header evenly until either has all it needs, the title takes what is left, and the toolbar moves the items
  that do not fit into its "more" menu (#11).

## [0.1.0-beta.19] - 2026-11-30

Needs `@motifx/core` 1.2.0-rc.31, `@motifx-community/data` 0.1.0-beta.3 and `@motifx-community/design-system`
0.1.0-beta.4, for its `breakpoint` scale.

### Added

- Responsive layouts. Every layout prop of `Stack`, `Grid`, `DockPanel`, `Panel` and `GroupBox`, the `orientation` of
  `SplitContainer`, the children's `grow`, cells, `dock` and anchors, and `columns`, `minColumnWidth`, `labelMode`, an
  item's `colSpan` and a group's or a tab's `columns` of `FormLayout` also take values per breakpoint:
  `columns={{ xs: 1, md: 2, xl: 4 }}`. A value holds from its breakpoint up to the next one given. The breakpoint is
  that of the room the container is laid out in, its parent's content box, not the window, so a layout in a narrow
  pane, a split or a window changes on a wide screen too. The widths are the design system's `breakpoint` scale (sm 560,
  md 768, lg 1024, xl 1440 px) through the new `layout.breakpoint` tokens, which a theme can change. Only a container
  given a value per breakpoint follows its room, with the size observer, and its first frame is already laid out by
  it; `breakpoint` on each container tells the one it is at, and reactively. `Responsive`, `Breakpoint`,
  `isPerBreakpoint`, `valueAt` and `breakpointOf` are exported.
- `padding` on `Tabs`, `Tab` (inherited from the tabs) and `MxForm`: the space inside a panel's or the content area's
  edges, one to four values as in CSS.

### Changed

- In tabs given a height, the shown panel fills the room under the strip and what is longer scrolls in the panel, with
  the scroll bar at its edge. A panel or a form's content area that holds only a part that scrolls by itself
  (`DataGrid`, `PivotGrid`, `TreeView`, `ScrollView`, `Scheduler`, `Chat`, `Diagram`, `TabDocumentManager`,
  `SplitContainer`, `DockPanel`, `TileView` or a scrolling `Panel`) has no padding around it: the part fills it and its
  scroll bar stands at the edge, no longer 16 or 20 px inside. A `padding` given takes precedence.

### Fixed

- `FormLayout` with `minColumnWidth` keeps `columns` as the most columns, as documented; it laid out as many as fit.
- The boxes to write in of `Chat` take the width of their place: the composer's, the one that edits a question, and
  those of the questions and the choices. They kept the field's default width of 16rem.

## [0.1.0-beta.18] - 2026-11-29

Needs `@motifx/core` 1.2.0-rc.31 and `@motifx-community/data` 0.1.0-beta.3.

### Added

- A `DataGrid` column's `wrap`: the text of its cells wraps onto more lines, a line break in the text starts a new one,
  and a row grows to hold its tallest cell, never shorter than the rows' height. Only the rows on the screen are
  measured, before they are shown, so many rows of notes scroll as rows of one height do. The first row in view stays
  where it is while rows above it are measured, when a column's width changes and when wrapping is turned on or off; a
  row brought into view by the keys stays whole once it is measured, and Page Up and Page Down count the rows that fit
  by their heights. The header, filter, group and summary rows keep one height, and a grid with no such column works as
  before. An Excel export sets the column's data cells to wrap their text, and a PDF export wraps them unless
  `wordWrapEnabled` says otherwise. `wrap` can be a function, or changed with `columnOption`.

### Fixed

- `DataGrid.addRow()` called while the rows load (before the first of them arrive, before the grid is on the page, or
  after the sort changes) waits for them (#9). It placed the new row as if the grid had no rows: the row was added
  (`changes.added`) but never drawn, and no editor opened. It now opens the row once the rows arrive, as it does after
  the load: on the last page in paged mode, with its editor open and the given values filled in. It resolves `false`
  if the grid is disposed first.

## [0.1.0-beta.17] - 2026-11-28

Needs `@motifx/core` 1.2.0-rc.31 and `@motifx-community/data` 0.1.0-beta.3.

### Added

- `Diagram` events for the nodes and connections the user points at, clicks or opens a menu on: `onNodeClick`,
  `onNodeDblClick`, `onNodeContextMenu`, `onNodePointerEnter`, `onNodePointerLeave`, and the same five for connections
  (`onEdgeClick`, `onEdgeDblClick`, `onEdgeContextMenu`, `onEdgePointerEnter`, `onEdgePointerLeave`). Each carries the
  item, the pointer's place (`at`, where the app opens its own menu) and `cancel`. The keys reach them too: the Menu key
  or Shift+F10 on the item under the keys opens its menu, and Alt+Enter is its double click.
- A connection's `status` and `statusText`, as a node's: `setEdgeStatus` marks the connections a run goes along as
  waiting, running (its line moving), done, skipped or failed, in the look's colors, with the text in the line's tip and
  the status said to a screen reader with the connection's two nodes.
- A node's text edited in place (`textEditable`): a double click on the text, F2 or the new `rename` command opens an
  editor over it. Enter or leaving it writes the text as a step of the history (a `text` change), Escape keeps the old
  one, and an empty text is refused. `editText(id)` opens it in code; `onTextEditing`, `onTextChanging` (change or
  refuse the new text) and `onTextChanged`. A kind with content of its own names the part that shows the text with
  `context.textPart`; `cardKind` and the built-in kinds do.

### Fixed

- A `DataGrid` row is as wide as its columns, never as its content (#7). A column with `flex` that got less room than
  its filter-row editor asks for kept the editor's width in the filter row: that row grew wider than the others, its
  cells no longer lined up with the headers, and the grid scrolled sideways. A long text in a cell and a group's title
  widened their own rows in the same way. Each row is a grid sized to its content, so its flexing tracks grew with what
  its cells held; the cells of a row no longer pass their content's width to it (`contain: inline-size`).
- The rows of a `cardKind` node follow the order of its `ports` when they change (#8). A port added among the others got
  its row, and its port beside it, at the bottom of the card, after the ports that came after it. Each row keeps its
  place among the rows of its side, and they are put in order when a place changes; a card whose ports did not change
  does no extra work.

## [0.1.0-beta.16] - 2026-11-27

Needs `@motifx/core` 1.2.0-rc.31 and `@motifx-community/data` 0.1.0-beta.3.

### Added

- The Markdown docs (`docs/`, `llms.txt`, `llms-full.txt`) hold the docs site's new Data layer section: nine pages on
  `@motifx-community/data`, from its data sources and change tracking to REST, OData, SOAP and pivots, each headed
  with that package's name and version.

### Fixed

- A `Toolbar` places its items again when one of them is shown or hidden (#6). An item hidden while in the "more" menu
  stayed in the menu and in `overflowed`, and the "more" button stayed with nothing left behind it; an item hidden in
  the bar left its room empty, and the first item of the menu did not come back. The toolbar heard of a hidden item
  only through its size, which an item in the menu does not have on the bar. A control now tells its parent control
  when it is shown or hidden (`childVisibleChanged`, as `childEnabledChanged` does for `enabled`), and the toolbar
  places its items again, as when one is added or removed.

## [0.1.0-beta.15] - 2026-11-26

Needs `@motifx/core` 1.2.0-rc.31 and `@motifx-community/data` 0.1.0-beta.3.

### Added

- `Diagram`: nodes and the connections between them on a surface the user pans and zooms (`nodes`, `edges`, `viewport`,
  `minZoom`, `maxZoom`, `bounds`, `background`, `gridSize`, `autoFit`; `zoomIn`, `zoomOut`, `zoomTo`, `fit`,
  `centerOn`, `setViewport`, `onViewportChanged`). The diagram is only the surface: the app's toolbars and menus use
  its methods and commands. With more nodes than `detailLimit` (400 by default), only the nodes and lines in and near
  the view stay on the page, so ten thousand nodes pan, zoom and drag as smoothly as a small diagram.
- `Diagram` nodes: `kinds` gives each `kind` of node its content, any control of the kit made with JSX or in code, and
  its ports, classes and size (`DiagramNodeKind`; `DiagramNodeContext` with `dragHandle`, `anchor` and `label`;
  `update` after `refresh()`). The built-in `group`, `lane` and `note` kinds; a node placed in a group by `parent`, and
  a group collapsed by the user or by `setCollapsed` (`onNodeToggled`); resizing by the corners and sides
  (`resizable`, `onNodeResizing`, `onNodeResized`); `cssClass` and `style` on nodes and connections.
- `Diagram` connections, drawn by the user from port to port and moved by either end within the diagram's rules
  (`connectable`, `canConnect`, `connect`, `onConnecting`, `onConnected`, `onReconnecting`, `onReconnected`). The line
  (`edgePath`, or a connection's `path`) is `straight`, `curve`, `step`, or `orthogonal`, which turns at right angles
  around the nodes in its way, the last two also rounded; a line keeps points of its own that the user adds, moves and
  removes (`onEdgeReshaping`, `onEdgeReshaped`). `sourceMarker` and `targetMarker` (marks for flows, class diagrams and
  table diagrams), `label`, `sourceLabel`, `targetLabel`, `dashed` and `animated`.
- Editing a `Diagram`: nodes move with the others selected (`draggable`, `snapToGrid`, alignment `guides`,
  `onNodesMoving`, `onNodesMoved`); selection by click, with Shift or Ctrl and by a rectangle (`selectable`, `select`,
  `selectAll`, `clearSelection`, `onSelectionChanged`); deletion (`deletable`, `deleteSelection`, `onDeleting`,
  `onDeleted`); `readOnly` shows the diagram as it is. Every step is kept to undo and redo (`history`, `undo`, `redo`,
  `clearHistory`, `record` for a change of the app's own, `onHistoryChanged`), with the clipboard (`cut`, `copy`,
  `paste`, `duplicate`, `onPasting`, `onPasted`) and alignment (`align`), also as commands in the app's command
  registry (`commandScope`) that toolbars and menus name by key.
- `Diagram.layout(options)` places the nodes in `layered` (`down`, `right`, `up`, `left`), `tree` or `grid` layouts
  (`autoLayout`, `layoutOptions`). `miniMap` shows a map of the whole diagram, and `DiagramMap` is the same map as a
  component for a place outside it. `save()` and `load(data)` keep a diagram as plain data or JSON (`DiagramData`), and
  `toSVG()`, `toDataURL()` and `toBlob()` give it as an image (`DiagramExportOptions`).
- `Diagram` table and class diagrams: the built-in `table` kind, a row and a port for each column with its type and
  key, and boxes to choose columns (`checkable`, `setColumnChecked`, `onColumnChecked`); the `class` kind, its
  stereotype, attributes and methods with their visibility.
- `Diagram` flows: the built-in `card` kind and `cardKind(options)` for kinds of the app's own, ports with labels, a
  node's `status` and `statusText` (`setNodeStatus`, announced to screen readers), and `edgesOf` and `nodesOf` for an
  app that walks the flow.
- `Diagram` with the keyboard and screen readers: every action has its keys, and a screen reader announces the
  diagram, its nodes and each change the user makes.
- The kit strings of the diagram (`diagramName` … `diagramStatusSaid`) and of its map (`diagramMapName`,
  `diagramMapRole`, `diagramMapHelp`), and the tokens `diagram.*` and `diagram-map.*` in every design language.
- `ExpressionEditor`: a field for an expression of the data layer (`expression` of `motifjs-data`), or for a template
  with expressions in it (`template`, `multiline`, `rows`). The text is colored as it is typed, its problems against
  `schema` and `expect` are underlined where they are, the words that may be written at the caret come in a list
  (`suggest`, `showSuggestions`, `closeSuggestions`), and the call the caret is in shows its parameters. `problems`,
  `tree` and `resultType` follow the text; `functions` adds the application's own; `insertText` writes at the caret.
  `expressionProblemText(problem)` gives a problem's text in the kit's language outside the editor.
- The kit strings `expressionEditorSuggestions`, `expressionProblem…`, `expressionWord…` and `expressionFunction…`, and
  the tokens `expression-editor.*`.
- `FormLayout`: `schemaItems(schema, options)` makes a form's items from a JSON schema of its data object (`jsonSchema`
  of `motifjs-data`): a field for each property with the editor its type, values and format call for, its `title` as
  the label and its `description` as the help text, each field validated with `jsonSchema.validate`. `x-editor` picks
  an editor of `FormLayout.editors` by name, where an application registers its own, and `x-editorProps` gives it
  props; the editors `expression` and `template` are the `ExpressionEditor`.
- `FormLayout`: a group with a `field` edits the object in that field (`address`, its items `city` and `zip`), created
  when one of them changes; `editorOf` and `refreshField` take such a field by its path (`address.city`).
- Docs: `Diagram` has a group of its own (Overview, Connections, Nodes and styles, Custom nodes, Tables and classes,
  Flow nodes, Build your own flow designer, Layout, map and export, Moving and selecting, History and commands,
  Keyboard and accessibility, API reference); pages for `ExpressionEditor`, the expression language and "FormLayout:
  From a schema"; and the FlowStudio showcase, where workflows, table diagrams with their queries, and automations are
  designed and run in one studio.

### Changed

- A `PivotGrid` read in parts places a level open by default with a level below it by counts, where the adapter provides
  them (`capabilities.pivotBlocks` of `motifjs-data`: `loadPivotBlocks`, and `descendants` of the members), where it
  read every member of the level first; an adapter without them has such a level read whole as before. With every one
  of the remote data page's 100,000 customers open ("Customers open", 400,000 lines) the first view takes 19 KB in four
  requests, where it took 11 MB. Docs: "What is read whole" on the "Remote data" page.
- The parts a `PivotGrid` keeps are counted in members, not in parts, and a view never lets go of what it asks for:
  members with few children open in number asked for the same parts over and over (a scroll of 20 steps: 124 requests,
  now 3).
- A `PivotGrid` read in parts reads a level ordered by `compare` or by texts (`sortBy: 'text'`) in parts too, in the
  server's order by its values, where it read every member of each parent first to order them; development is told
  so once per field. A pivot read whole keeps both orders.

### Fixed

- A `PivotGrid` read in parts asks for the crossings it misses in a few rectangles, the rows that miss the same columns
  together: the crossings of the members in view are not read with the one where the grand totals cross, which a
  backend may answer only by reading every row. At the end of the remote data page's 100,000 customers across the cells
  come in about 1 ms and the grand total in 65 ms, where both took 0.5 s before, and a move that follows does not wait
  behind them. Its browser check waits for the view to take a scroll before it looks, and counts headers on their way.
- `FormLayout`: a field the app sets back in code to the value it had before the user changed it shows that value again
  on `refresh()` and `refreshField()`; it kept what the user had typed.
- Shortcuts do not start in a text field with a key the field handles itself: Ctrl (Cmd on Apple platforms) with Z, Y,
  A, C, X or V, or with an arrow key, Home, End, Backspace or Delete, with or without Shift. Undo and the clipboard in a
  text field inside a diagram node belong to the field.
- `RibbonMenu`: an F10 that the page gives to a command runs the command instead of moving focus to the ribbon.
- `Toolbar`: a vertical bar sized by its items takes back the items it moved into its menu when its container grows.
- `FormEditorType` names `tagbox`, which `FormLayout` already provided.

## [0.1.0-beta.14] - 2026-11-22

Needs `@motifx/core` 1.2.0-rc.31 and `@motifx-community/data` 0.1.0-beta.2.

### Added

- `Markdown`: shows markdown given at once or as it arrives from a model (`append`, `end`, or `text` with
  `streaming`). Every character is on screen the moment it is written; a mark not understood yet shows as text at
  the end until it is, then its element is made and the text goes on into it. Nothing drawn is drawn again, and the
  result is the same whatever the pieces the text arrives in. Headings, emphasis, inline and fenced code, nested and
  task lists, quotes, tables with alignment, links and bare addresses, rules, escapes and entities; HTML is shown as
  text, links take only safe addresses, images are off until `images` and `allowImage` allow them. Code blocks show
  their language and a copy button, and any highlighter colours them through `highlighter` (`CodeHighlighter`).
- The kit glyph `copy`, and the kit strings `markdownCopy`, `markdownCopied`, `markdownTaskDone`, `markdownTaskOpen`.
- `Chat`: a conversation with a model, its reply written as it streams through `reply()` (`ChatReply`). A reply is a
  line of parts in the order they came: text drawn as markdown, thinking with a note on what it is about, tool calls
  (`tool()` returns a `ChatToolCall`: `progress`, `start`, `output`, `done`, `fail`; drawn as text, a terminal or a
  diff), a sub-agent's work drawn inside its call, the to-do list (`todo`), notices (`retrying` counts down to the next
  try), and the place the conversation was summed up (`compaction`). The line under the conversation says what the
  reply does, for how long, and how to stop it; a message sent meanwhile waits above the box. `signal` is aborted when
  the user stops the reply or the chat goes, and tool calls still open when a reply ends are closed as failed.
- `Chat` asks the user and waits: `ChatToolCall.permission()` asks whether a tool may run ("Yes", "always", "No" with
  what to do instead), `reply.plan()` asks to approve a plan, and `reply.questions()` asks questions (tabs, one or many
  choices, previews, "Other", free text, "Decide for me"). Each request takes the message box's place until it is
  answered, one at a time, and the flow says which one waits, with "Answer" to go there. Each returns a Promise and is
  answered with the keys too; a reply that ends first answers it as declined. The answers are written into the
  message, and a turn drawn again shows them.
- `Chat` keeps on the page only the turns in and near the view, and makes a turn again from its message when it comes
  back (`WindowList`). The view stays at the end while it is there, written before the frame is drawn; scrolled away,
  it stays put and a button counts the messages that came. `hasOlder` and `onLoadOlder` load older messages near the
  top or from a button, and `prepend` keeps the messages on screen in place; a failed load offers to try again.
- `Chat`: a message of the user can be copied, edited in place and sent again (`resend`), or the conversation taken
  back to before it (`rewind`; `onRewind` can keep it); with `onFork` it opens another conversation from there. A
  reply is copied as markdown, and a failed or stopped last reply is tried again with `onRetry`. With a pointer the
  buttons show on hover or focus.
- `Chat`: Ctrl+F opens a search over every message, the turns off the page too (`openSearch`, `closeSearch`, `find`,
  `findNext`, `findPrevious`). The result nearest the end shows first; going to a result draws its turn and marks the
  block that holds it (`data-found`).
- `Chat` for keyboards and screen readers: the turns are a feed, each an article named by its question with its place
  in the whole conversation and busy while its reply is written; Page Down and Page Up go from turn to turn, Ctrl+End
  to the box. Screen readers hear when a reply ends, stops, fails or waits.
- `Chat` on phones: an on-screen keyboard over the chat's end gives it room there, and it keeps clear of the home
  indicator and the notch. On a touch screen Enter starts a new line in the composer and the button sends.
- `Chat`: `mathRenderer` and `diagramRenderer`, passed to the markdown of its messages.
- `ChatComposer`: the message box and its tools in one field, used by `Chat` (`composer`) or alone. Files are picked,
  pasted or dropped, shown as chips (images as small pictures) and sent with the message (`attachments`, `accept`);
  context chips turn on and off (`contextItems`, `onContextChanged`); `/` opens the commands (`commands`) and `@` the
  suggestions (`onMention`, at once or by a Promise) while the focus stays in the box; menus choose the mode (`modes`,
  Shift+Tab for the next), the model and thinking; a ring shows how much of the context is used (`usage`); ↑ and ↓ go
  through the messages sent (`history`).
- `WindowList` (a part): a list of items of any height in a `ScrollView` that has only the parts in and near the view.
  A part is made from its item when the item comes near and disposed when it goes far: only the item and the part's
  measured height are kept. Heights are estimated until measured, and the part on screen stays where it is while
  estimates turn into measures or items are added above. A part holding focus is not disposed.
- `ScrollView`: `stickToEnd` (with `endOffset`, `isAtEnd`, `onAtEndChanged`, `scrollToEnd()`, `stick()` and
  `stickNow()`), and `holdPosition(part, change)`, which keeps a part where it was on screen while parts are added above
  it.
- `TextArea`: `submitOnEnter`, where Enter raises `onEnter` and Shift+Enter starts a new line; an input method's Enter
  never raises it. `selectionStart`, `selectionEnd` and `setSelectionRange()`.
- `TextArea` and `TextBox`: `enterKeyHint` (`EnterKeyHint`), what the Enter key of an on-screen keyboard says.
- `Markdown`: footnotes. `[^1]` is the note's number, raised, a link to its note (`[^1]: text`, drawn where it is
  written), and the note links back. `mathRenderer` (`MathRenderer`) draws `$…$`, `$$…$$` and `math` blocks, and
  `diagramRenderer` (`DiagramRenderer`) draws fenced blocks in its languages (`mermaid`), at once or by a promise: their
  text shows as it arrives and what the door draws takes its place once it is complete. Without a door, `$` is text.
  `blockAt(index)` gives the block drawn for a character of the text.
- `WindowList.reveal(item, then?, align?)`: brings an item into view, making its part when it has none.
- `Chat`: `onRegenerate` asks for another reply in the place of the last one once it ended, and `onFeedback` puts good
  and bad buttons on a reply (toggles, written in `message.feedback`, `ChatFeedbackEventArgs`).
- `Chat`: `reply.form(message, schema, { source })` asks the user to fill in a form, as an MCP server's elicitation
  does: the `requestedSchema` is drawn as the kit's editors in the message box's place (text, email, address, date
  and time, numbers, a choice of one as round buttons or a drop-down, several as tags, a yes or no), checked as the
  schema says, and the answer is the elicitation's result (`accept` with its content, `decline`, `cancel`). On a tool
  call it is kept inside the call; questions and forms come one at a time.
- `Chat`: `reply.sources(items)` shows the sources a reply names as numbered chips, a link to each safe address, its
  site, and what the reply took from it as its hint.
- `Markdown`: `codeLines` folds a code block longer than that many lines to them, with a button that shows them all
  and folds them again; `Chat` passes its own `codeLines` on. A very long text given at once is drawn a piece a frame
  (`isDrawing`), so the page never stops for it, and a chat whose last message is one shows once it is all there.
- The kit glyphs `thumb-up` and `thumb-down`, and the kit strings `chatRegenerate`, `chatGood`, `chatBad`,
  `chatSources`, `chatForm` … `chatFormCancelled`, `markdownShowLines`, `markdownShowFewer`.
- The kit glyphs `send` and `stop`, the kit strings of the chat (`chatLabel` … `chatSearchNext`) and
  `markdownFootnote`, `markdownFootnoteBack`.
- `Toolbar`: with `customizable`, the user arranges the toolbar from the menu of the right button or Shift+F10:
  hides an item, moves it along the bar, puts a separator before it or takes one away, chooses what a button shows
  (`ToolbarItemDisplay`: icon, text or both), shows the hidden items again and undoes every change. An item says
  otherwise with `customizable: false`; JSX children stay as they are and keep the browser's menu. What the user changed
  is one object (`customization`, `onCustomized`, `ToolbarCustomization`); items are named by their new `key`, else
  their position. The controls of the items are kept: a move, a new name or another display writes only what changed.
  `onCustomMenuOpening` lets the app add commands of its own, also on a toolbar the user cannot change.
- `Toolbar.openCustomizer()` and "Customize…" open the customizer for a flat list: the items with their check boxes,
  separators instead of groups, renaming, what a button shows, the commands to add (`commands`, else the app's commands
  that have a text) and the keyboard page (`customizerKeyboard`). `customizer: false` leaves it out of the menu.
- An item's `display` says what its button shows; the text of a button showing only its icon names it and is its
  tooltip.
- Commands sent to a toolbar from a menu: on a `MenuBar` item that names a command, the menu of the right button offers
  to add it to each customizable toolbar of the page that takes commands (`acceptCommands`), or to take it away where
  it is shown. Adding shows the toolbar's own item of that command again, else adds it as an item of the user's; the
  saved object keeps only the command's key. `MenuBar.toolbarTargets: false` leaves these lines out; they are there
  also on a bar that is not `customizable`.
- `RibbonMenu` and `ContextMenu` send commands to toolbars the same way: a right-click (or the Menu key, Shift+F10) on
  a ribbon command, or on an item of an open context menu or of its submenu, that names a command of the app offers
  the same lines. On the ribbon they follow the command's own lines, alone when the menu is not `customizable`; its
  quick commands stay its own. In a context menu they open as a small menu of their own, and elsewhere in the menu a
  right-click still opens nothing, not even the browser's menu. `toolbarTargets: false` leaves them out on both. The
  three menus build the lines with the same code (`toolbar-targets.ts`).
- `CustomizerSource` says what its owner offers: groups (`groups`, `true` by default), separators (`separators`) and
  what an item shows (`display`); the window shows only those buttons, and a flat list adds a command with "Add" after
  the selected item.
- The kit strings `customizerAdd`, `customizerNewSeparator`, `customizerSeparator`, `customizerDisplay` …
  `customizerDisplayBoth`, `toolbarHide` … `toolbarUnnamed`, `menuBarAddToToolbar`, `menuBarRemoveFromToolbar`.
- `DataGrid` summaries count the different values of a column that are not empty (`summaryType: 'countDistinct'`),
  compared the way filters compare them, in the browser or by an adapter that computes summaries. The value shows as
  a plain number under any column. Needs `@motifx-community/data` with `countDistinct`.
- The kit strings `gridSummaryCountDistinct` and `gridSummaryCountDistinctOtherColumn`, and the summary texts
  `countDistinct` and `countDistinctOtherColumn`.
- `PivotGrid` (its first part): the rows of `data` or a `dataSource` summed up by row fields down the side and column
  fields across the top, a value of every data field where they cross, the totals of open members and the grand
  totals. A field (`PivotGridField`) has an `area` (`row`, `column`, `data`, `filter`), groups dates by their parts and
  numbers by ranges (`groupInterval`; a list makes a hierarchy), orders its members by value, by text or by a data
  field's total, keeps the members of `filterValues` (in every area, by intervals and computed values too), and sums up
  with a summary type or `calculateCustomSummary`. Row headers make a tree or a table (`rowHeaderLayout`), several data
  fields run across or down (`dataFieldArea`), totals come after or before their members (`showTotalsPrior`) and turn
  off per axis or per field. The data layer computes the pivot: in the browser for rows in memory, where a member opens
  without a new load, or on the server where the adapter can, where a member's children load when it opens. Only the
  rows and columns in view are drawn, the headers kept at the top and the start. `cellTemplate`, `cellClass`,
  `onCellClick`, `onExpanding` and `onExpanded`, `onContentReady`, and `onDataErrorOccurred` with a Retry button.
  A header opens its member wherever it is pressed. The table is an ARIA grid once it has rows, `aria-busy` while it
  loads, with one Tab stop: the arrows (over
  cells that span several), Home and End, Ctrl+Home and Ctrl+End, Page Up and Page Down move the active cell, which
  stays drawn and scrolls into view; Enter and Space open a member; a cell is read as its row, its column, its data
  field and its value, and a cell no row falls in as having no value, whatever `emptyText` shows. Right to left, the
  arrows follow the page.
- The kit strings `pivotGrandTotal`, `pivotTotal`, `pivotEmpty`, `pivotQuarter`, `pivotRange`, `pivotCellLabel`,
  `pivotNoValue`, and the `pivotgrid` token schema with the values of the five design languages.
- `PivotGrid` keeps what the user arranges over `fields` (`arrangedFields`; a new `fields` list starts again):
  `fieldOption(field, name?, value?)` reads and writes a field, named by its place, `name`, `field` or `title`, and
  `onFieldsChanged` tells every change, the user's or the code's. Options that only lay the result out do it without
  a load, and an axis keeps its open members on the levels it keeps. The field panel (`fieldPanel`) over the table has
  an area of chips for the filter, data, column and row fields, each named: a chip is dragged to another area or along
  its own, and a row or column field's chip turns the order of its members around. The chips are one Tab stop, the
  arrows go from chip to chip, Shift and an arrow move one, Delete takes it out, and Alt and Down, Shift and F10 or the
  menu key open its menu; moves are announced. `allowFieldDragging`, and a field's `allowDragging` and `allowSorting`.
  The kit strings `pivotFieldPanel` … `pivotFieldRemoved`, and the field panel's units in the five design languages.
- `PivotGrid` header filter: the funnel in a chip, or "Filter values" in its menu, opens the window `DataGrid` has (a
  list with a search box, "Select all" and the rows of each value; a tree for a field grouped in levels) over every
  value of the field in the source, from the data layer: in the browser, or from the server where the adapter computes
  pivots. The choice becomes the field's `filterValues` and `filterType`, and a filtered chip shows it. A field's
  `allowFiltering`; the kit strings `pivotFieldFiltered` and `pivotFilterValues`.
- `PivotGrid` field chooser (`fieldChooser`, `openFieldChooser()`, `closeFieldChooser()`, and a button at the end of
  the field panel): a window with every field in a list that searches, checked while it is in an area, beside the four
  areas or over them (`layout`). A field checked in takes the area it was given, else the data fields when it sums up
  its rows, else the row fields; its chips move and filter as in the panel. Changes apply at once or with OK
  (`applyChangesMode`). The pivot's token scope covers its header filter, menus and chooser wherever they open. The kit
  strings `pivotFieldChooser` and `pivotAllFields`, and the chooser's units and places in the five design languages.
- `PivotGrid` context menu: a right click, a long press, the Menu key or Shift+F10 on a header, a title of the corner
  or a data cell opens the kit's `ContextMenu`. It opens or closes the member, every member of its level, sorts each
  field of the other axis by the header's row or column (a submenu of the data fields where there are several), hides
  the field, and opens the field chooser. `onContextMenuPreparing` changes the items or cancels. A field's
  `sortBySummaryPath` orders its members by their values in one member of the other axis; `sortBySummaryField` also
  finds a data field by its `name`. `expandAll(area, level)` and `collapseAll(area, level)` take one level. The kit
  strings `pivotHeaderMenu`, `pivotCellMenu`, `pivotExpand`, `pivotCollapse`, `pivotExpandAll`, `pivotCollapseAll`,
  `pivotSortByColumn`, `pivotSortByRow` and `pivotHideField`.
- `PivotGrid` state: `state` reads what the user arranged (the fields' areas, places, order and filters changed over
  `fields`, and the members opened or closed one by one, a level whole or all at once) and takes it back, starting
  again from `fields`; the `state` prop gives one at first. `layoutKey` keeps it in `localStorage` (`layoutStorage`:
  another store) on every change and a pivot made again with the name takes it back; dates stay dates, and full or
  blocked storage keeps nothing and fails nothing. `resetState()` goes back to `fields` and forgets what was kept.
- `PivotGrid` cell selection (`cellSelection: 'single' | 'multiple'`): a press, Shift and a press, a drag (the table
  scrolling at its edges), Ctrl and a press for another range, Shift with the arrows, Home, End, Page Up and Page Down,
  Ctrl+A and Escape. Ranges stay on their cells through a new layout. `cellRanges`, `selectCells()`,
  `clearCellSelection()`, `selectedCells` and `onCellSelectionChanged`. Ctrl+C and `copy()` put the ranges on the
  clipboard under their columns' names and beside their rows' as tab-separated text and an HTML table, or the active
  cell's text; `onCopying` changes or cancels it, and each copy is announced. The range tokens in the five design
  languages, as `DataGrid` has them; the kit strings `pivotCopiedCell` and `pivotCopiedCells`. Keys and presses inside a
  cell template's content stay its own. Docs: a "State and selection" page.
- `PivotGrid` sorting and filtering: a field's `compare` orders its members by their keys with a function of the app's
  (in memory and over a server's members; `sortOrder` turns it around, empty members stay last), and its header filter
  lists them in that order. A filter expression among `filterValues` keeps the rows it passes with the values, or
  leaves them out with them, on a field grouped by an interval too (`keep` with a `filter`, from `motifjs-data`).
  `headerFilterItems` gives a field's header filter entries of its own (members or filter expressions, or a function
  that starts from the members). Docs: a "Sorting and filtering" page, which takes the order and filters of members
  from "Fields and areas" and the header filter from "Field panel and chooser", and its own browser check
  (`e2e/checks/123-pivotgrid-sorting.mjs`).
- `PivotGrid` reads a pivot in parts where its source computes them (`capabilities.pivotWindow` of `motifjs-data`):
  only the members and values the view reaches, never the whole result. The first view takes three requests (the
  first part of each axis, which tells how many members it has, then their values; a level open by default adds one).
  Members and values are read a part at a time (`partSize`, 100 rows and 40 columns by default), the next half a part
  before the view reaches it; a long move waits until the scroll stops and lets go of the requests still on their way.
  A member not read yet is an empty line that reads as loading (`data-kind="loading"`, cells with `data-loading`).
  Cell ranges and the active cell keep their members through the parts; Ctrl+C and `copy()`, which resolves to the
  text, read the cells of the ranges first, up to 100,000. `result` and `layout` are `null` then, and `onContentReady`
  gives no result. Columns are drawn as rows are, only those in view, and past ten million pixels the scroll across is
  scaled, so 100,000 columns scroll as a hundred do. Docs: a "Remote data" page with a million orders on a server in a
  worker, and its own browser check (`e2e/checks/124-pivotgrid-remote.mjs`).
- `PivotGrid` display calculations: a data field's `summaryDisplayMode` shows its value as a share of its row's, its
  column's or the grand total, or of its parent member's value on the rows or the columns (`percentOfRowTotal`,
  `percentOfColumnTotal`, `percentOfGrandTotal`, `percentOfRowParent`, `percentOfColumnParent`), or how far it moved
  from the member before it (`absoluteVariation`, `percentVariation`, along `displayAlong`). `runningTotal` adds the
  values up along the columns or the rows among the members of one parent, and the display mode works on the sums.
  `calculateSummaryValue` works out what a cell shows from the cell and the cells around it (`PivotGridSummaryCell`).
  Shares show as percentages unless the field has a format. A cell's text, its name, what Ctrl+C copies and the
  `value` of its context are what it shows. Read in parts, the values a calculation needs are read with those in view,
  and running totals come from the data layer (`running` of `loadPivotCells`). Docs: a "Summaries and display" page,
  which takes the summaries from "Fields and areas", and its own browser check (`e2e/checks/125-pivotgrid-summaries.mjs`).
- `PivotGrid` drill-down: `drillDown(cell, options)` resolves to the rows a data cell sums up, as a filter (its members
  on every level, through their intervals, the fields' filters and the members they keep) and as a data source. Where
  the backend applies the filter the data source reads from the pivot's source and query, a part at a time; a field
  read with `value`, or a condition the backend cannot write, has the rows read and filtered in the browser.
  `onCellDblClick` occurs on a double click on a data cell and on Enter there. Docs: a "Drill-down" page with the rows
  of a cell in a window, and its own browser check (`e2e/checks/126-pivotgrid-drilldown.mjs`).
- `PivotGrid` chart: `chartData(options)` gives the kit's `Chart` its `data`, `xField` and `series` from the pivot: the
  lines of one axis (`argumentAxis`, the rows by default) along the chart's axis, the other axis's lines as series (one
  per data field where there are several), the values and texts the cells show; `totals`, `grandTotals`, `dataFields`,
  `level` (every member of a level, wherever the table stands) and `type`. `data` and `series` are tracked: the chart
  follows the pivot as it loads, opens a member, scrolls or is arranged anew. Read in parts, it draws the lines in view
  and reads a `level` whole. Docs: a "Chart" page, and its own browser check (`e2e/checks/127-pivotgrid-chart.mjs`).
- `PivotGrid` export: the `export` prop (`formats`, `fileName`, `enabled`) puts an export button at the end of the field
  panel and "Export" in the table's menu. The pivot writes CSV itself (`exportCsv`); `exportTo(format)` raises
  `onExporting` for any other format, and `onExported` follows. `exportSheet(options, write)` gives a writer the pivot
  as rows of cells: the rows of column headers and the corner, a row per line with its row headers, every open member's,
  headers merged over the lines and levels they cover, numbers with the format their cells show them with, totals bold.
  A pivot read in parts is read whole first, a run of rows at a time (as many as 20,000 cells across every column, the
  next run read while one is written), with the load panel's progress and stop button (`loadPanel`, `onProgress`,
  `signal`, `cancelExport()`); a member opened meanwhile stops it. The million orders of the Remote data example export
  their 100,017 rows to CSV in about nine seconds, most of them the example's server. `exportPivotGrid` of
  `@motifx-community/ui/excel` writes it to an ExcelJS worksheet, the headers kept in view and, in the tree layout,
  members indented and their rows folding; a table larger than a worksheet goes on in worksheets added after it, the
  headers in each. `exportPivotGrid` of `@motifx-community/ui/pdf` draws it on a jsPDF document; columns that do not
  fit go on to the next pages after the row headers again (`splitColumns`). The strings `pivotExport`, `pivotExportTo`,
  `pivotExporting`, `pivotExported`, `pivotExportFailed`, `pivotExportCanceled`, `pivotExportProgress`,
  `pivotExportCancel`, and the place `pivotgrid.export-button`. Docs: an "Export" page, and its own browser check
  (`e2e/checks/128-pivotgrid-export.mjs`).
- `PivotGrid` column widths: the end of a column header drags its column wider or narrower, and the end of a title of
  the corner a column of row headers; "Width" in a header's menu resizes with the arrow keys (Shift a pixel, Enter or
  Tab keeps it, Escape takes it back, each step announced). A data column takes its data field's width, so every column
  of the data field follows. The widths are kept in the `state` (a field's `width` in its entry, those of the tree's
  column, the data field titles and the data columns of several data fields in `widths`) over the fields' `width`;
  `onColumnResized`, `columnWidth(column)`, `resizeColumn(column, width)`, `columnResizing` (`enabled`, `minWidth`,
  `step`, `fineStep`) and a field's `allowResizing`. The strings `pivotResizeColumn`, `pivotResizingHint`,
  `pivotWidthIs`, the unit `pivotgrid.resize` and the token `pivotgrid.resize-hit-width`. Docs: "Column widths" on the
  "Totals and layout" page, and its own browser check (`e2e/checks/129-pivotgrid-resize.mjs`).
- A `PivotGrid` field's `allowExpanding: false` keeps the user from opening and closing its members: their headers have
  no arrow and no `aria-expanded`, Enter and Space do nothing on them, and the menu has no such items, nor its level's
  on a title of the corner. `expanded`, `expandAll`, `collapseAll` and the state open them all the same. Changing it, or
  `allowResizing`, lays the pivot out again without loading it.
- `PivotGrid` `wrapColumnHeaders`: the text of the column headers and of the corner's titles wraps onto more lines, and
  the rows of column headers grow to hold it (`data-wrap-headers` on the pivot); row headers and cells keep one line.
- `PivotGrid` `showEmptyRows` and `showEmptyColumns`: `false` leaves out the rows and columns whose data fields are all
  empty at the other axis's grand total, with their children and totals; a member whose children are all left out
  stands as one that does not open. Read in parts, the members are asked with `nonEmpty` of `motifjs-data`, so those
  left out are not read. Docs: "Empty rows and columns" on the "Totals and layout" page, and its own browser check
  (`e2e/checks/130-pivotgrid-empty.mjs`).
- A `TableSheet` may keep columns of row headers in view (`headerColumns`) and give a cell number and date formats of
  its own and a bold total (`numberFormat`, `dateFormat`, `strong`); the Excel and PDF writers follow them.

### Fixed

- A `PivotGrid` read in parts lets go of the values it keeps past its limit many at once. One at a time, each one let go
  of went past all those before it, and reading slowed down the longer the pivot was scrolled.
- A `DataGrid` column's `headerFilterItems` with every entry chosen keeps the rows of those entries. The header filter
  took every entry chosen for every value and dropped the filter, though entries of a column's own need not cover every
  row.
- An open `ContextMenu` that follows the element it opened on through a scroll places itself again as a read the
  measure layer allows. It read the layout in the middle of a write, which development reported and which laid the page
  out once more.
- A dragged copy (a `DataGrid` header or chip, a tab, a `Sortable`, `Draggable` or `TileView` item) is as large as what
  it copies, to the fraction of a pixel. Its size was rounded, and a copy rounded down could cut its text short.
- A `Toolbar` given its room back hides its "more" button once every item is in the bar again. When only its room
  changed, the toolbar fitted its items from the sizes it knew, put them all back and left the empty button showing.
- `MenuBar.customization` given `null`, or a saved object, after the user changed the bar forgets or restores the
  changes each time. The bar kept the user's changes inside only, so a value given a second time looked unchanged and
  was not taken.
- The right-click menu of an item in an open `MenuBar` menu stays open while the pointer moves to it. The menu under
  it took focus for the item under the pointer at its first move, and the right-click menu, losing focus, closed. A
  menu list now leaves focus where it is while a popup in front of it that is not one of its own submenus holds it.
- A component put inside one of its kind keeps its own look, as the `DataGrid` does since 0.1.0-beta.13. A rule
  going down from a state of a part that holds content reached the same parts of the component inside it: a
  horizontal `Splitter` in a vertical one took its cursor; a `Timeline` in an event took the orientation of the one
  around it; a `MultiView` in one without animation lost its slide; a vertical `Sortable` in a horizontal one drew its
  drop line two pixels wide and no higher; a `ScrollView` took the pull state of the one around it; a `ListBox` in an
  item of a list box with check boxes showed its checks ticked, and one in a list of several choices lost the bar of
  its chosen item; a `TabDocumentManager` in a document took the wrapping, the row and the size of pinned tabs, the
  splitters, the tablet and phone layout and the window's bar of the one around it. Each rule now goes the component's
  own way down (`>`), or the root declares a value that each root declares again. Each group of a `TabDocumentManager`
  carries `data-pinned-size`, `data-pinned-row` and `data-wrap` as the root does, for its own rules. A component on
  its own looks as it did.
- A button takes the colors of an accent `AppBar` only where it stands on the bar: the bar's own, one in its content
  (in a stack or a button group too) and the buttons of its actions. A button inside another component in the bar (a
  `Signature`'s buttons, a field's, one in a popover, a popup or a dialog) keeps that component's colors; it took the
  bar's light text and could not be read. Likewise a `ListBox` draws no frame of its own only where it stands on a
  `Drawer`, a `Popup` or a `BottomSheet`: inside a card or another component there it is a field again.
- A `ScrollView` stuck to its end stays there when its content grows by much in a frame. The scroll it made to the end
  was heard after the content had grown again, and read as the user leaving the end; a notice of the content's size,
  which comes a frame or two late, took the view back up to an end it had passed. A view at the end that went down now
  stays at the end, and a notice of an end above the view is not followed.
- The button back to the latest message of a `Chat` stands in the middle, on a surface of its own: the button's own
  margins put it at the start, and its outline let the text under it show through.
- A `Form` maximized by a double click on its title bar goes back to its own size on Restore. Each press on the bar
  was taken as the start of a move, and its geometry was measured a frame after the release: by then the double click
  had maximized the form, and the page's size was kept as its `width` and `height`. A press that moves nothing now
  keeps nothing, and the geometry is kept only in the normal state.
- A `Chart` measures each text in the font it is drawn in: the axis labels in theirs, the labels on the marks and of
  the references in their own. The texts were measured in the chart's font, larger than the labels', so in a chart of
  twelve months with room for each name every other month was left out. The probes take the units of the texts
  (`.mx-chart__probe`, `.mx-chart__label-probe`, `.mx-chart__reference-probe`).
- A `Chart` turns with the reading direction when `dir` changes on the page or on a part of it, as the docs' RTL
  switch does. A change of `dir` is a change of the look now, as a theme's is: what was drawn for one direction is
  drawn again.
- `RibbonMenu` key hints take the keys typed before their letters are laid out: Alt and a letter in one go, or the
  letter of a command typed right after the tab's. Those keys were swallowed while the letters waited for the next
  measuring round; they now wait with them and are typed once the letters are drawn.
- A tab chosen right after another stays in sight in a `Tabs` strip that scrolls (Home or End just after a click).
  Each choice asked the strip to show its tab, and both were read in the same round: the first tab, out of sight by
  then, took the strip back to the start. A reveal asked for along the same axis of the same scroller now takes the
  place of one not run yet (`reveal` in the measuring layer), for every component that shows its chosen item.
- A `Draggable` is drawn where the pointer let it go. When the drawing was behind the pointer, the last move landed
  with the release and glided there as a move by the keys does, so `onDragEnded` came while it was still on its way.
  It carries `data-landing` until that place is drawn; a move by the keys or the model still glides.
- A `Chip` that is a button or an option itself holds no button inside. Its remove mark is for the pointer only
  (`aria-hidden`); Delete and Backspace remove it, and the chip names them (`aria-keyshortcuts`). A chip that is only
  removable keeps its remove button.
- What is dragged stays under the pointer when the page, or a scroller around it, scrolls during the drag (a wheel,
  the keys, a smooth scroll), the pointer at rest too: a `Draggable`, a `Resizable`'s edges, the handles of `Splitter`
  and `SplitContainer`, the splitters of `TabDocumentManager` and its strip's thin scrollbar, and a `DataGrid` column's
  edge. Each moved by the pointer's way on the screen from the press, so the scrolled distance came off: a page
  scrolled 60 px in the middle of a drag left the box 60 px from the pointer. The way is counted now from what the
  drag does not move and a scroll does (the place a draggable or a positioned box starts from, the splitter's box,
  the row a column starts in), read in the measuring round of each move and of each scroll.
- A `DataGrid` column dragged alone (`resizeMode: 'widget'`) grows and shrinks at the edge dragged in a grid its columns
  fill. A flexing column before it gave it the room, so it grew toward the start and its edge stayed where it was. From
  the first move the flexing columns before it keep the widths they show and stop flexing, as a column resized itself
  does; the following ones move on, a flexing one among them taking up the difference first.
- A `DataGrid` column pinned to the end is resized at its start edge. Its handle was at its end edge, which the grid's
  end edge holds in place: dragged, the column grew toward the start and the edge dragged stayed where it was. The
  handle and its line are at the start edge now (`data-edge="start"`) and the drag is turned round: toward the start
  the column grows, a flexing column before it taking up the difference; with `resizeMode: 'nextColumn'` it trades
  with the column before it in its zone. The arrow keys of “Width” in the column menu move the same edge.
- `RibbonMenu`: the right-click menu of a command that takes its text from the app's command it names reads “Hide
  “Bold””; it read “Hide “””, from the command's own text. `onCustomMenuOpening` gives one of the app's quick commands
  as `item` (with no `path`); it gave `null`, as if the pointer were on nothing.

### Changed

- `DataGrid`: the columns pinned to the end stand at the grid's end edge also when the columns leave room, the room
  coming before them (a track of its own while no other column flexes). They stood right after the other columns, the
  room after them. Their cells, a band's header and the empty pieces over them, and the group summary items under them
  are placed on grid lines counted from the end.
- The clipboard writing of `DataGrid` is shared (`core/clipboard.ts`): the Clipboard API where the page may use it,
  else the copy command. Its hidden text area is `.mx-copy-area`.
- The parts of `DataGrid` another table will use are shared (`parts/table/`): the cell formatter, the value
  intervals, the scroll geometry of a long body, the header filter window (it asks its component through
  `HeaderFilterHost` and names its parts after it, so the grid's stay `mx-data-grid__values…`) and the export sheet
  (`TableSheet`), which the Excel and PDF writers now take. The grid's types keep their names and fields.
- `LayoutAddedItem.parent` may be left out: an item added to a flat list stands at the top.
- Token schema: a place may be a context (`context`: the component that gives it, `selector`: the part's root), and
  a component names its roots that only lay out their children (`$layout`). `src/generated/places.css` gives a
  context on its component, has the part read it before its own tokens and stops it at every other component's root.
  A unit that turns may turn with its parent only (`turn.where` ending in `>`).
- Docs: `Toolbar` has a group of its own (Overview, Customization, API reference).
- Docs: `PivotGrid` has a group of its own (Overview, Fields and areas, Totals and layout, Keyboard and accessibility,
  API reference), in English and Turkish, with a pivot a server computes among its examples, and a browser check of
  its own (`e2e/checks/118-pivotgrid.mjs`).
- Docs: the `DataGrid` summary table says that `recalculateWhileEditing: true` makes the values follow unsaved edits;
  it said this of `false`.
- Docs: the `Sortable` handle example builds its grip as a component; the `Draggable` page names `data-landing`.
  `e2e/docs-smoke.mjs` reads the docs in English whatever the machine's language and starts each check in the same
  window size, and the browser checks follow the kit's parts that are out of the page while hidden, the clipboard
  written through the Clipboard API, the print mark on the app's root, boxes read in one frame and what a drag draws
  with the next frame. A check scrolls the page into place at once (`behavior: 'instant'`), whatever `scroll-behavior`
  the page has: a smooth one moved what it then pressed.
- Docs: the browser checks switch the theme and the design language with `e2e/theme.mjs` (`useTheme`,
  `coloursSettled`) and read colours, or run axe, once the colour transitions the switch started have ended; a fixed
  wait read them on their way on a busy machine (a tab's title at 2.14:1 in the dark theme). The TextArea check waits
  for the height the measuring round writes, the Tabs check for the scroll buttons that round takes away, the TabDocs
  drag check presses a tab once its strip has stopped scrolling after the fonts came in, and the DataGrid actions check
  says which menu did not open, and what the page held then.
- Docs: the DataGrid check waits for the rows of the virtual list, which a server sends after 300 ms, before it
  measures a cell of them after the page is opened again; a quick run read the first row before it came.

## [0.1.0-beta.13] - 2026-11-17

Needs `@motifx/core` 1.2.0-rc.31.

### Fixed

- A template's cleanup runs with its host whole, when the item is drawn again and when its control goes (#3). The
  cleanup an `itemTemplate` (`ListBox`, `ComboBox`, `DropDown`, `Lookup`, `TagBox`, `TreeView`), a `fieldTemplate`
  (`DropDown`, `Lookup`) or a `tagTemplate` (`TagBox`) returns was kept by the control and called by hand: on a redraw
  with the host alive, and when the control, its owner or the tab holding it went, after the host was already
  disposed, so a cleanup that touched the host threw once per drawn row. Every drawing now has a host of its own, the
  cleanup is given to that host, and it runs as the host goes, the same way in both cases. A template that only adds
  components to its host needs no cleanup: they go with the host.
- `DropDown` and `Lookup` draw the value once as they are built: the field was drawn, then drawn again for the data
  source given (none included), so a `fieldTemplate` ran twice and its cleanup once in between. With a data source,
  the first drawing wrote the key itself before the source was there.
- A `DataGrid` inside another `DataGrid` (in a row's details, in a cell) keeps its own columns and its own look (#4).
  A grid wrote the rules of its columns, and its stylesheet the rules for its states, with descendant selectors, so
  they reached the rows of a grid inside it too. A column the outer grid does not show (its own selection column
  among them) was hidden inside as well, and the cells after it moved into the wrong tracks; a column's alignment,
  its pinning and, with virtual columns, its track went to the same field inside; and the outer grid's `striped`,
  `selection`, `headerButtons: 'always'` and its loading or empty state showed on the rows, the headers and the body
  inside. The column rules now find the rows through the parts that hold them (`data-grid-id` is on the head, the
  body and the foot, no longer on `.mx-data-grid`), and a rule that depends on a state of the grid, a row or a cell
  goes on by child combinators only. A grid that holds no grid looks as it did.
- A `striped` `DataGrid` shows the row under the pointer, the active row and a new row on its odd rows too. The
  stripe's rule outweighed theirs, so every second row kept its stripe under the pointer and as the active row. The
  stripe now comes first and weighs no more than they do; the even rows, a selected row and a grid without stripes
  look as they did.

### Changed

- `OptionParts.text` is a new part each time an option's drawing changes, and `OptionList.bindText` returns nothing:
  the binding goes with the text part it writes.

## [0.1.0-beta.12] - 2026-11-14

Needs `@motifx/core` 1.2.0-rc.30.

### Added

- `normalizeKey` on a `DataGrid` lookup column, `DropDown`, `TagBox`, `ComboBox`, `ListBox` and a `FilterBuilder`
  lookup (the `NormalizeKey` type): keys equal once normalized are one key, such as
  `(k) => (typeof k === 'string' ? k.trimEnd() : k)` for codes a database pads with spaces. It spares the requests a
  source that compares keys its own way needs (below), and it is the rule for in-memory items, where no source decides.
  One function per source keeps one shared cache.

### Fixed

- Lookup keys a data source compares its own way are matched to their items (#2): a database that disregards trailing
  spaces (`char(n)` codes such as `'A  '` against `'A'`), case (an ID written in capitals) or accents, or reads `'007'`
  as `7`. When a batch leaves keys unmatched while the source returned items no key matched exactly, or items that
  differ from a key only in such a way, those keys are asked for one by one, and what the source returns for a key is
  that key's item; a key the source does not have stays missing with no request more. A lookup cell shows the item's
  text instead of the key, its editor shows it and its list marks it, the filter row and the header filter list it
  (only "(All)" was listed when a server grouped by padded keys), and keys matched to one item are one entry there,
  which filters by all of them. `DropDown`, `TagBox`, `ComboBox` and `ListBox` over a data source mark the item of such
  a value, and picking it again in a `TagBox` or a multiple `ListBox` takes the value out instead of adding the item a
  second time. The row's value is never changed: an editor writes another value only when another item is picked.
- `TagBox` and `ListBox` with a `dataSource` ask for a value on no loaded page by their `valueField`, as `DropDown` and
  `ComboBox` do, instead of by the adapter's key.

- `RibbonMenu` key hints: the letter of the button before the tabs (Alt, then F) ends the hints, as a command does,
  instead of going on to the commands of the selected tab over the app menu it opened; Escape then reaches that menu
  and closes it. A quick command's digit ends them too. A command that holds a field and has no text takes its letters
  from the field's label (and its access key), instead of `?1`.

- `DataGrid` keeps focus in the grid when the column of the focused header leaves (a header dropped on the group
  panel, a column hidden): focus goes to the cell that is active then. Before, it fell to the page and the focus guard
  moved it to the next button after the grid, with two forced style recalcs on the way. Moving focus between cells no
  longer changes the tab index of the cell that still has focus, which made the browser work out the page's style.

- `Toolbar` sized by its items takes back the items it put in the "more" menu when what holds it grows (an `AppBar`'s
  actions in a window made narrow, then wide again). The bar keeps asking for the room of all its items, also of the
  ones in the menu, through a hidden part that takes no room on the bar; so it grows with what holds it, and its size
  notice puts the items back. The `AppBar`'s actions keep to the end, with that room before them.

- `DataGrid` and `Toolbar` no longer make the browser lay the page out from script when they first show ("Forced
  reflow" in the console, about 30 to 60 ms on a page with grids). Their first measure waits until the page is drawn,
  and every measure asked for that frame reads in one go before any of them writes. A grid's row action buttons stay out
  of sight in their place until their widths are known, as before.
- A scroll event no longer reads the scrolled element at once (it could lay out a page written since the last frame):
  the element is read once the frame is drawn, and at once only when its place is asked before that.

## [0.1.0-beta.11] - 2026-11-14

### Fixed

- `Toolbar` sized by its items (a `Card`'s `action` beside a title that takes the rest of the header) no longer stays
  narrow after items hide and show again, with the others moved into the "more" menu and fewer each time (0.1.0-beta.10).
  A part that comes, goes or changes size puts every part back and measures them again, as before beta.10; a bar sized
  by its parts is measured again when its size changes too. Only a bar that had room to spare (its size comes from what
  holds it, such as a grid's toolbar) is fitted from the sizes its observers told.

## [0.1.0-beta.10] - 2026-11-14

Needs `@motifx/core` 1.2.0-rc.29 and `@motifx-community/data` 0.1.0-beta.1.

### Added

- `DataGrid` columns with several values: `multiple: true` makes a cell hold a list of values (an array) of the column's
  `type` (`list` choices, `lookup` keys, numbers or texts). The cell shows their texts joined the way the locale writes
  lists and is edited with a `TagBox` that stays open while values are picked; a text or number column takes typed
  texts. A filter condition holds when one of the values passes it (none of them with `<>`), the header filter lists
  the values one by one, the search finds any of them, rows sort and group by the joined texts, copying and exporting
  write them, and pasted text is split at the locale's separator. An empty list is no value, so `required` asks for at
  least one.
- `TagBox.typeText(text)`: puts text in the input as if it were typed, and the list searches it.
- `DataGrid` column type `datetime`: a date with its time. It shows both in the locale (`5.01.2026 14:30`; `format`
  changes it), is edited with a `DateBox` of `type: 'datetime'`, and keeps the kind of value it had (a `Date`, a
  timestamp, a local `yyyy-mm-ddThh:mm:ss` text, an ISO moment for a text with a zone). The filter row compares to the
  minute with a date and time box, the header filter's tree goes down to the hour (a column's `headerFilterInterval`
  deeper still), the search finds a day or, with a time written, a minute, pasted text keeps its time (12-hour times
  too), and the filter builder and the exports take it as a date and time.

### Fixed

- `TagBox` draws its tags again with their texts when in-memory items come later or are given anew (a list of choices
  loaded after the box was made): the tags kept showing the bare values.
- `Toolbar` fits its items into the room again from the sizes the size observers told, when the bar or one of its items
  changes size: nothing is laid out to read them (a grid's toolbar in a document moved to another group, a window or
  back). New items, another look or orientation, and `updateOverflow()` still put every item back and measure them.
- `Toolbar`: adding the "more" button no longer counts it as an item of the bar for a moment, so a separator before the
  items that moved into the menu goes with them.
- `TabDocumentManager`: a document dropped or moved from its menu (float, dock, move to the next group) makes the
  browser work out no styles in the middle of the move. Focus leaves the documents before the page changes and comes
  back to the tab once the page is drawn, so the focused tab taken out of its strip and the focus given again cost no
  layout. The focus guard leaves focus taken out this way where it is (`setFocusAside`), and the measuring layer runs
  work after the next frame is drawn (`afterDrawn`).
- `keepScroll` (the measuring layer) notes the places from what the page told of its scrolls instead of reading every
  component under the part moved: a document moved to another group, a window or back reads nothing to keep its scroll.
  A window that tells no scrolls (a test document) is still read. A scroll the app writes itself (`scrollTop = …`) is
  known from its scroll event in the next frame, so a move in that same moment does not keep it; the layer's
  `scrollTo` notes it at once.
- `TabDocumentManager` lays nothing out when a document moves: a panel tells from its markup whether it holds anything
  to focus, and a drop mark shown again starts where it is without reading the page's styles (`Tabs` too, for its
  panels).
- `DataGrid` no longer makes the browser lay the page out in the middle of its work (Chrome's "Forced reflow"
  violations on the first open, on scrolling and on grouping): the sizes of its viewport, head, totals and rows come from
  the size observers, after the browser laid them out, and how far the rows are scrolled from the viewport's scroll
  events. The adaptive pager learns whether the full pager fits the same way; adaptive, it does not shrink.
- `onLayout(target, 'size', ...)` tells every size from the size observer, the first one too and the one after the
  target is shown again or moved, so the measuring layer lays nothing out to read them; a window with no size observer
  (a test document) reads them as before.
- `Chart` settles in one round where its drawings went on asking for texts to measure: a label cut to its room asks for
  every cut at once, and a time axis settles the number of its ticks and their format in one drawing (a horizontal bar
  chart at a narrow width, a zoomed time axis).

### Changed

- `DataGrid` hides its parts the MotifJS way (`motif.hide`/`motif.show`) instead of the `hidden` attribute: rows waiting
  in the pool, group and footer rows, the filter row and panel, the pager, the total row, drop marks, check boxes,
  row actions, expand arrows and toolbar items. A hidden part is out of the page and core knows it (`isVisible`,
  `x:deactivated`), so a toolbar or a merge reads it from the component tree. Three parts keep the attribute on purpose:
  a details row out of view stays laid out so its content keeps its scroll and frames, and the pager's info and the
  toolbar's target text stay in the page for the screen reader.
- `Scheduler` and `RecurrenceEditor` hide their parts the same way: appointments that do not fit a month cell,
  resize handles, recurrence marks, "more" buttons, the current time line, the all-day panel, the loading and error
  states, the agenda's empty text and the tooltip's rows.
- `TabDocumentManager` hides its parts the same way: the groups and splitters a maximized group hides (what scrolled
  in them comes back on restore), the strip rows, the empty text, the dock guides, the drop marks, auto-hidden
  strips, the stash of hidden documents, the document list's parts and the phone bar's buttons.
- `RibbonMenu` hides its parts the same way: the panels of the tabs not selected, tabs, groups and commands that are
  not shown, dividers, the layout switch, the scroll buttons, the quick bars, the side controls and the key hints.
- `Chart`, `AppMenu`, `Timeline` and `FileUploader` hide their parts the same way: titles, tools, the plot or the table,
  the legend, the message and the tooltip; the app menu's lists, items, icons, views, search and slots; the timeline's
  dates, glyphs, descriptions, contents and arrows; the uploader's drop area, Upload button, list and row buttons.
  The uploader's file input keeps the attribute: the browser opens the picker from it in the page.
- Overlays (`Drawer`, `BottomSheet`, `ActionSheet`, `AppMenu`) are out of the page while closed (core's hide), and so
  are their header, title, footer, handle, message and cancel row. Opening shows the overlay; it opens over the page
  at once where its place is in the page, else when core reports it there (`onMounted`). An overlay no longer waits
  for the page before `onOpening`: the event comes when the open is asked for.
- A part out of the page (hidden, not placed yet) reads its reading direction from the nearest part in the page, so a
  closed `Drawer` names its side for a right-to-left page.
- `Card`, `AppBar`, `MenuBar`, `Popover` and `Gauge` hide their parts the same way, and a merged `MenuBar` hides itself
  so: out of the page while its items are in the main bar. A `Popover` without the browser's popover support is out of
  the page while closed; it is placed by its target only when it has no place of its own in the page.
- Every other component hides its parts the same way (`Avatar`, `BarGauge`, `Barcode`, `BottomNavigation`, `Breadcrumb`,
  `Button`, `Chip`, `ColorPicker`, `Form`, `Gallery`, `GroupBox`, `LoadPanel`, `Lookup`, `OtpInput`, `Pagination`,
  `ProgressBar`, `QRCode`, `RadioGroup`, `Resizable`, `ScrollView`, `ShortcutEditor`, `Signature`, `Slider`, `Sortable`,
  `Sparkline`, `SpeedDial`, `Spinner`, `Splitter`, `Tabs`, `TagBox`, `TileView`, `Toast`, `Tooltip`, `TreeView`,
  `ValidationSummary`, `Wizard`, the fields and popups). `LoadPanel` and `Tooltip` are out of the page while closed
  and go on the page or by their target only when they have no place of their own there. The stylesheets lose the
  `[hidden]` rules of parts; a component's own root keeps its rule, for a page that hides it with the attribute.

## [0.1.0-beta.9] - 2026-11-13

### Fixed

- `TabDocumentManager`: dragging a tab no longer lays the page out again in each move ("A layout read in the write of a
  measure" in development); the drop marks are measured with the rest of the aim. A place `onDragOver` changes gets
  its marks with the next round.
- `DataGrid` group chip dragged back onto the headers no longer forces a reflow on the drop (Chrome's "Forced reflow"
  violation): focus moves to the next chip (or the rows) before the chip goes, as with Delete, and the drop place is the
  one the drag marked. `onGroupDropping` is asked once per drop.
- `DataGrid` with `rows` and no `rowKey` shows its rows: a row is known by itself. It used to throw MJD303 from its
  change tracker and stay empty.
- `DataGrid`: grouping, sorting or changing the data with the rows already at the top no longer writes a scroll to the top, which made the browser lay the page out right after the rows were written (the forced reflow of 40-60 ms Chrome reported on a drop to the group panel or a chip click); the header drag also copies the cell's size before marking the drag.
- `DataGrid`: dragging a column header to the group panel no longer lays the page out again in each move; the panel's
  drop mark is measured with the rest of the aim.
- `RibbonMenu` gallery: built once; a change updates only the tile, the label or the columns it touches, and a
  component icon given as is stays in its grid tile instead of being disposed. `ContextMenu`, the message box, the
  tab browser window title and the grid's edit window name follow their props with a core `bindings.watch`.
- `DropDown` and `Lookup` with a `dataSource`: an empty text as `value` (`''`) is no value, as the data layer counts
  it. The field shows empty and asks the data source for nothing; it used to ask again and again and freeze the page.
- Components the kit places stay where they belong when their own root is shown or hidden (`x-display`, `x-wait`).
  The kit no longer moves a component's element by hand: every part that holds one is a component, and the component
  is added to it. `DataGrid` content from `cell`, `groupCell`, `headerCell`, a band's `headerCell` and the detail
  `template` used to land under the grid body, more of them on every page change, and a root hidden from the start
  showed anyway. The same holds now for the cell editor and the edit form row, `FormLayout` items and tabs, the
  content and footer of `MxForm`, `Drawer`, `BottomSheet` and `ActionSheet`, a `Button`'s JSX children with a menu,
  icons given as components, the search boxes of `ListBox` and `TreeView`, `Sortable` items and the groups of
  `TabDocumentManager`. A place is given as a component (`container`, `minimizeTarget`, `Spinner.cover`); popups,
  toasts and message boxes outside a component tree go to the app's page layer.
- `TabDocumentManager`: the tab strip's keys and the splitters' keys (arrows, Home, End) no longer count as shortcuts
  in each other's way: each works only on its own part. Its keys are registered once.
- `Accordion` and `Tabs`: a section's `content` function is not followed by what builds the section, so reactive
  values it reads or writes do not run it again.
- `AvatarGroup` no longer throws when it is disposed: the avatars going with it redrew a group already taken apart,
  an error nobody caught.
- `DropDown`, `ComboBox`, `TagBox`, `ListBox` and `Lookup`: an empty list from a data source keeps its "No items" text
  when the design language changes.
- `Gauge` and `BarGauge` on a page of another browser window stop their value motion in that window.
- `MenuBar` merging when shown (`mergeWhen: 'shown'`): a bar that merges is no longer drawn in its own place for a
  frame before its items move to the main bar. It waits hidden until its place is read, and is shown there only when
  no main bar takes it.
- `Toolbar`: a bar that does not show (a hidden panel, a closed drawer) moves nothing into its "more" menu; its size
  notice fits it once it shows. It used to fit into less than no room, and a page of such bars laid itself out more
  than 16 times in one run. The "more" button is measured once, and again only after a change of look.
- `TabDocumentManager`: a new width that changes the presentation moves the dock areas and windows back home in a
  measure, their scrolls read in its read; a floating window kept in view takes the room its measure read. Neither
  lays the page out from a size notice or a write any more.
- `Toaster`: toasters on one page with the same `hotkey` share one shortcut, which goes to the newest toast of any of
  them and back. A toaster of the app beside `Toaster.default` used to clash with it on F8 (only the first one ran).

### Changed

- `Tabs` and `TabDocumentManager` hide the panels of the tabs and documents not shown the MotifJS way
  (`motif.hide`): out of the page, in their place, kept whole with their content, scroll and focus. Core knows a hidden
  panel (`isVisible`, `x:deactivated`); only the shown tab writes `aria-controls`, since only its panel is in the page.
- Update in place instead of drawing their parts again: `MenuList` (every menu), the buttons of every field
  (`TextBox`, `DropDown`, ...), the `Lookup` column header. A changed field changes only what shows it; the list keeps
  the parts of the items it keeps. `DropDown` draws its value and its open list again only when they change.
  `OptionList` (the list of `DropDown`, `ComboBox`, `TagBox`, `ListBox`, `DateBox`...) keeps one option per item, in a
  long list over the rows in view too: items given again keep the options of the items they keep, and an option's
  text, selection, highlight and enabled state change in place. Options now appear in the next microtask after
  `setItems`, as other bound lists do. An `itemTemplate` draws each option once, and again only when the template
  itself changes: what it shows changes through its own bindings, not through `refresh()`. `TreeView` keeps the row
  of every key whose look stays when the items are read again or filtered, the rows in open groups too; only a row
  whose template item, icon or parent changed is drawn anew. A `TreeView` row's group is built when it first opens;
  closing it hides the group with its rows (`hidden`), opening it shows the same rows again, kept by key if the
  children changed meanwhile. A search that leaves a long `OptionList` scrolled past its end keeps the options of the
  items that stay instead of making them again. `Breadcrumb` keeps a step per item: a changed text, link or icon
  changes only what shows it, and only a step that turns between link, button and current page gets a new face.
  `BottomNavigation` keeps an item per given item when items are added or removed; only an item that turns between
  button and link is made anew. `MenuBar` keeps a top item's part per key: a changed text, hint, icon, enabled state
  or submenu changes only what shows it, and a merge or an unmerge keeps the parts of the main bar's items it keeps.
  The main bar also keeps, hidden, the parts of a merged bar's items after it leaves and of its own items a merged
  bar takes away (`merge: 'remove'`), and shows the same parts when that bar merges again or leaves; those of a bar
  that is disposed or given other items go with it. `AppMenu` keeps an item's part per key when items are added,
  removed or moved; only an item that moves between the top and the bottom list or turns between button and link
  gets a new part, and a change of one item's text, hint, icon, badge or link changes only that item's part.
  `SpeedDial` keeps an action's button per key (else per action) when the actions change. `Stepper` (and so
  `Wizard`) keeps a step per index when steps are added or removed: a new item at an index changes what that step
  says, a changed value only the steps' states, and `clickable` gives the steps new faces in the same steps. `Gallery`
  keeps a slide per item (its `content` is made once) and a dot per index when items are added, removed or moved, and
  a changed item or value changes only what shows it. Their parts that hide (a step's number, mark, description and
  line; a slide's caption) are kept aside in their place, out of the page, instead of `hidden`, and their steps,
  slides and states now change in the next microtask after the items or the value, as other bound lists do.
  `FormLayout` is no longer made again when its `data` or `items` change: a new data object reaches the editors and
  the templates through their bindings (a template's `context.data` is the form's data now), and new items keep the
  cell, editor and typed text of every item that stays (by field, else by kind and place, in groups and tabs too), so
  only the items added, removed or made another way (another editor, template or editor function) are made or taken
  out. An item that is not shown is kept aside in its place, out of the page, instead of `hidden`.
  `FilterBuilder` keeps a row per condition and group: a changed field, operation, value or group operation changes
  only that item's buttons, an item added or removed leaves the other rows alone, and a new `value` keeps the rows of
  the items in the same places (the tree is updated in place, so `root` stays the same object). Its rows now change in
  the next microtask after a change; `openEditor` on a condition added just now opens the editor once its row is
  there. The `DataGrid` toolbar keeps an item's part when the items are given again as new objects under the same
  names. The titles of a folded dock area (`TabDocumentManager`) keep their buttons, and a changed title or icon
  changes only that title. `Timeline` keeps an event's row while the event stays when events are added, removed or
  changed; only turning the timeline or making it collapsible makes the rows again. `RibbonMenu` keeps a tab's part
  per key when tabs are added, removed or moved, and a command's part when it is changed by path (given anew under
  its key): a changed text, icon, state or menu changes only what shows it, and only a command of another kind is made
  anew. Groups and commands the user hides are kept out of sight and shown again as they were. A text with an access
  key (tabs, labels, menus) keeps its parts when it changes, the key's part kept aside while there is none.
  `TagBox` keeps a tag per value: adding or removing one leaves the other tags (and the "+N" tag) alone, and a tag's
  label is drawn again only when its item or the `tagTemplate` changes; the tags now change in the next microtask
  after the value, as other bound lists do. `DropDown` writes its value into the same text part (now
  `.mx-drop-down__value`); the wait's text and what a template draws (in `.mx-drop-down__drawn`) are kept aside while
  not shown. `Slider` ticks, `OtpInput` boxes and separators, and `ColorPicker` swatches stay in their places when
  their settings or the palette change. The `DataGrid` summary items and row action buttons write a new text into the
  parts they have (an action's text is now in `.mx-button__text`); the phone list and tools of `TabDocumentManager`
  write a changed title, description, icon or state into a row's parts. The chart tooltip writes each point into the
  same title and rows, a pie or funnel keeps a slice per row key, and a radar keeps each series' shape, hidden
  series kept aside.
  `Calendar` builds its grid once per view: another month, year, value or focus changes the cells' texts and marks.
  `Scheduler` keeps the cells of its day, week, month and timeline grids when `dataCellTemplate` (or a view's own)
  changes: the same cells are filled again by the new template, where the grid was made again before.
- Every component draws its parts as MotifJS components and listens through them: no part is made, moved or taken
  out by hand, and no listener is added to an element directly. Listeners go with their component when it is
  disposed, so none stays behind; the window and the document are listened to in one place. A part hidden by a
  component stays its child and is disposed with it.
- Warnings about a setting that cannot work (no exporter for a format, a data source that does not load everything, a
  shortcut that takes keys already taken, an unknown time zone) go through core's `errorHandler`: shown in development,
  seen by the devtools. An error thrown by an action that nobody listens to goes to `errorHandler.report`.
- `TabDocumentManager` moves groups between splits, windows and dock areas through the component tree; what scrolled
  inside a moved group keeps its place, and a frame inside it loads again.
- `TabDocumentManager.focusPart(by)` is now `focusNextPart(by)`.
- Access keys are the kit's own: Alt and a letter reach only a component that declares the key. An element of the app
  with an `aria-keyshortcuts` of its own no longer takes part, and while Alt is held the kit marks the components that
  show the keys (`data-mx-alt`) instead of `<html>`.
- Focus, Tab and the keys stop at the kit's windows: `MxForm` and the panels over the page (`Drawer`, `BottomSheet`,
  `ActionSheet`, `AppMenu`). An app's own `<dialog>` is no window to the kit.
- What depends on the size of a part (room, overflow, scroll position, which rows are seen) is measured once per
  frame for all that ask and drawn on the next frame, instead of at once. Code that reads the result right after a
  change waits a frame; `DataGrid.measure()` still measures at once. Element calls the kit makes through a
  component's `attr` run a microtask later, with the component's other writes.
- `ContextMenu`: a component as `target` covers what is inside it.
- `DataGrid` row drag: the `container` and `boundary` selectors match only components in the page's component tree.
- The kit no longer writes `data-mx-tabindex`; `tabIndex` is read from the controls.
- `CellTip` of `DataGrid`: the tip for cut-off text opens a frame after the pointer comes, and only on cells whose
  text the row draws itself, not on content from `cell`. Its error text is the cell's message as the grid holds it.
- `Gallery` and `MultiView`: motion comes back one frame after a slide without it; a slide asked for meanwhile waits
  its turn instead of jumping.
- `Scheduler`: selecting by dragging over an appointment selects the cell under it.
- `TabDocumentManager`: an element of the app in the tab strip's actions area that belongs to no control counts as
  strip space when the tabs measure their room. The tools of the presentation mode and
  `OverlayPanel`'s `data-open` are set on the next frame; `TreeView` scrolls a microtask after the change that asked.
- Breaking for subclasses of `Control` and `Field`: `focusElement` is now `focusPart`, a component (public, `null` for
  a control that takes no focus). `Field.createControl()` returns a component, and `area(name)` gives one. A `Field`
  whose control is a native field says so with `controlTag` (`'input'`, `'textarea'`, `'button'`); without it the
  label gets no `for` and the control no `readonly`.
- The kit's language (`uiLocale`) starts with the browser's language (`navigator.language`), English without one; the
  page's `<html lang>` is no longer read. The app gives its own with `connectI18n(i18n)` or `uiLocale.use(locale)`.
- `Scheduler.print()` and `LoadPanel` over the page mark the app's root in their window (the `run()` host, an app
  window's host, or the body when no app runs) instead of `<html>` and `<body>`: `data-mx-print-one` while printing
  one scheduler, `aria-busy` while the panel shows. The print styles read the mark there; the rest of the page is
  left off the paper where the browser has `:has()`.
- `DataGrid` drag selection: the rows cancel their own `selectstart` and are not selectable (`data-drag-select`,
  `user-select: none`) from the press until it ends; a text selection made before elsewhere in the page is kept.
- `DataGrid` copy goes through the clipboard API where the window has it (a secure page): text and HTML table where
  the browser takes a `ClipboardItem`, else the text. Elsewhere, or when the API refuses, through the copy command,
  from a hidden text area placed for a moment in the app's layer; focus comes back where it was.
- Media queries (pointer, reduced motion, installed app) and the visual viewport (`BottomSheet` over the on-screen
  keyboard) are asked of the window the component is in; a window without `matchMedia` or `visualViewport` counts
  as no match and as the whole window.
- `DataGrid` column fit (`autoSize`, `autoSizeColumns`, a double click on the resize handle), `Gauge`, `BarGauge`
  and `Chart` measure their texts in hidden probes in their own font, with the window's next reads. A column fit
  settles one round later in the same frame; gauge and chart labels are drawn first at an estimate and settle a frame
  later at the measured widths. Header or cell content of your own is fitted to the parts it holds.
- Fonts that finish loading in any window of the page count as a change of the look: everything that measured with
  the look (sizes, rows, text widths) measures again, not only `Gauge`, `BarGauge` and `Chart`.
- `DataGrid` filter row: a character typed on a filter cell starts the box's text the way typing does
  (`typeText`); a number filter takes only what a number is written with.
- `TabDocumentManager`: a new window takes the token values the manager has where its own differ, set on the
  manager or on a part around it, instead of only the custom properties written on the manager's element.

### Added

- `TextBox.typeText(text)`, `NumberBox.typeText(text)` and `ComboBox.typeText(text)`: put a text in the field as if
  the user typed it. `DataGrid`'s cell editor starts a typed edit with it.
- `addShortcut(keys, handler, { within })`: limits a shortcut to parts of its `scope`, such as the tabs of a strip or
  the splitters: a component, a list of components, or a function that returns them. Shortcuts of different parts may
  share keys and are not reported as conflicts.
- `Control.isWindow`: whether a control is a window of its own (`MxForm`, the panels over the page); focus, Tab and
  the keys stop at it.
- `Control.focusPart`: the part that takes focus, as a component (the main part of a `Button` with a menu).
- Parts as components: `AccordionItem.headerPart` and `regionPart`, `TextBox.inputPart`, `DateBox.inputPart`,
  `AvatarGroup.members`; `ContextMenu.open()` and `ScrollView.scrollToElement()` take components.
- `contentPart` on `Drawer`, `BottomSheet`, `ActionSheet` and `AppMenu`: the content area as a component, for code
  that places components itself.
- More parts as components: `inputPart` on `CheckBox`, `Switch`, `ColorBox`, `ComboBox`, `NumberBox`, `TagBox`,
  `DateRangeBox` (with `endInputPart`) and `OtpInput`; `TextArea.textAreaPart`, `ContextMenu.targetPart`,
  `DataGrid.getRowPart()` and `getCellPart()`, `treePart` on `FilterBuilder` and `TreeView`, `MxForm.contentPart`,
  `panelPart` on the panels over the page, `GroupBox.legendPart`, `SplitContainer.splitterPart`,
  `RadioGroup.listPart` and `Signature.padPart`; `Tab.headerPart` is public.
- `RadioGroup.inputParts` and `Slider.thumbParts`: the radios and the thumbs as components. `Sortable.itemParts()`
  is documented: the components of the items, in order. `ValidationTarget.part`: the component that stands for a
  target (a field is its own).

### Removed

Breaking: the members that took or gave elements are gone; each has a component form.

- `Popup.open(element)` and an element as `PopupOpenOptions.toggle` or `returnFocus`. Give components:
  `open(anchorPart, { toggle, returnFocus })`.
- `ContextMenu.open(element, element)`. Give components: `open(atPart, targetPart)`, or a point.
- `placePopup(popup, element, …)`. `placePopup` now takes the popup and the anchor as components.
- `DragGhost.copyOf(element)` and the element forms of `DragGhost`: an element as the place (`root`, and the
  constructor's fourth argument), as `show` source, as `showAt` content or root, and as `copyPart` source. Give
  components: `copyPart(part)`, `show(part, …)`, `showAt(part, …)`.
- `ResizeWatch`, with no replacement: no component used it. An app that needs it uses a `ResizeObserver` of the
  element's own window.
- `AccordionItem.headerElement` and `regionElement`: use `headerPart` and `regionPart`.
- `TextBox.inputElement` and `DateBox.inputElement`: use `inputPart`.
- `AvatarGroup.avatars`: use `members`, the avatars themselves.
- `ScrollView.scrollToElement(element)`: give the component.
- `inputElement` on `CheckBox`, `Switch`, `ColorBox`, `ComboBox`, `NumberBox`, `TagBox` and `DateRangeBox`, and
  `DateRangeBox.endInputElement`: use `inputPart` and `endInputPart`. `OtpInput.input`: use `inputPart`.
- `TextArea.textAreaElement`: use `textAreaPart`.
- `Tab.headerElement`: use `headerPart`.
- `ContextMenu.targetElement`: use `targetPart`, the component the menu opened on. `ContextMenu.target` (the prop and
  the property) and `attachContextMenu` take a component only, and `target` reads back the component; wrap an
  element of your own once in `new Component(element)`.
- `target` (the element) in `ContextMenu`'s `onOpening` and in the items function of `attachContextMenu`: use `part`,
  the component the menu opens for, the same as `targetPart`.
- `DataGrid.getRowElement()` and `getCellElement()`: use `getRowPart()` and `getCellPart()`.
- `element` in the `DataGrid` events `onCellClick`, `onCellDblClick`, `onRowClick`, `onRowDblClick`, `onCellPrepared`,
  `onRowPrepared` and `onEditorPrepared`, and in `getVisibleRows()`: use `part`. `itemElement` in the row drag
  events and in `dragTemplate`: use `itemPart`.
- `target` in `RibbonMenu`'s `onAppButtonClick` and `onGroupMore`: use `part`.
- `Draggable.handleElement`: use `handlePart` (`null` when the draggable itself is the handle).
- `FilterBuilder.treeElement` and `TreeView.treeElement`: use `treePart`.
- `MxForm.contentElement`, and `panelElement` and `contentElement` on `Drawer`, `BottomSheet`, `ActionSheet` and
  `AppMenu`: use `contentPart` and `panelPart`.
- `GroupBox.legendElement`: use `legendPart`. `SplitContainer.splitterElement`: use `splitterPart`.
- `RadioGroup.listElement`: use `listPart`. `Signature.padElement`: use `padPart`.
- `Resizable.gripElement`: use `grip`. `SpeedDial.mainElement`: use `main`.
- `element` on `TabWindow`, `TabDockArea` and `TabBrowserWindow`: use `part`.
- The element passed to the `changed` and `left` handlers of `ChildSettings`: they get the child only.
- `OverlayPanel.overElement` (protected): use `overPart()`, the container or the root of the app in its window.
- An element as a place or a target: `scrollTarget` of `AppBar` and `BottomNavigation`, `Draggable.boundary`,
  `Resizable.area`, `Drawer.pushTarget`, `MxForm.minimizeTarget`, `MenuBar.mergeScope`, `container` of the panels
  over the page (`OverlayContainer`), `LoadPanel.target` (`LoadPanelTarget`), `target` of `Tooltip` and `Popover`
  and `addTooltip` (`TooltipTarget`), `DataGrid`'s `rowDragging.boundary` and `container`, `Spinner.cover(target)`,
  `Scheduler.showTooltip(appointment, anchor)` and `new InputMask(input)`. Give the component; the property reads it
  back. The `rowDragging` selectors stay, matched in the component tree.
- The element given to item templates: `itemTemplate` of `ListBox`, `TagBox`, `TreeView`, `ComboBox` and `DropDown`,
  `DropDown.fieldTemplate` and `TagBox.tagTemplate` get `(item, host)`, `host` the component the item goes in; put
  content in it with `controls.add`, or its text with `setText`. The third argument of `ItemTemplate` and
  `TreeViewItemTemplate` is gone: it was the same place.
- An element returned as content: from `cell`, `groupCell`, `headerCell`, a band's `headerCell`, the detail `template`
  and a toolbar item's `content` of `DataGrid`, from `rowDragging.dragTemplate`, and from a chart's `tooltip.format`.
  Return a component or a text.
- An element as an icon: `IconSource` is an image address or a component (`icon`, `logo`, `media`, `activeIcon` and
  the icons of menu, toolbar, ribbon, gallery and grid items). Where an icon is shown a second time (the "more" menu
  of `Toolbar` and `RibbonMenu`, a ribbon gallery's row and grid), give a component as a function
  (`icon={() => <svg …/>}`): each copy calls it again. The menus no longer copy an icon's element; a component given
  as is stays where it is, and the copy has none.
- `ValidationTarget.element`: give `part`, a component. `ValidationSummary` names a target with no `label` by its
  part's `aria-label`.
- `RadioGroup.inputs`: use `inputParts`. `Slider.thumbElements`: use `thumbParts`. `Sortable.elements`: use
  `itemParts()`.

## [0.1.0-beta.8] - 2026-11-08

### New components

- `AppMenu`: the main menu of an application. A list of items slides in from the start edge, and each item shows its
  own page beside the list (`page`, made the first time it is shown and kept), runs a command (`click`) or opens a
  link (`href`). Half the window on a wide screen (`app-menu.share`), the whole window on a narrow one, and when the
  panel is too narrow for both, the list and the page take turns, with the back button where the close button stands.
  Items with `group`, `bottom`, `badge`, `dot`, `enabled`, `visible` and access keys; `selected`, `onSelecting` may
  refuse, `onSelectionChanged`, `onItemClick`; `select()`, `openAt()`, `pageOf()`. The app's own content above and
  under the items (`listHeader`, `listFooter`) and a search over them (`searchEnabled`, `searchText`,
  `onSearchTextChanged`). Items change by key (`addItem`, `removeItem`, `moveItem`, `updateItem`, `findItem`,
  `beginUpdate`, `endUpdate`) without changing the list given; `onItemsChanged` reports the new list. Every item,
  page and command comes from the app.
- `RibbonMenu`: the commands of an application in tabs of named groups. Large, medium and small commands of every
  kind: buttons, toggles, split buttons, menus, rows of small commands, galleries and the app's own content. When
  room runs short, groups give way step by step and fold into a button that opens them, then the commands scroll
  (`adaptive`). A classic and a simplified layout (`layout`, `layoutSwitch`), and a compact one with a tab picker on a
  narrow screen. `display` shows the commands always, only the tabs, or hides the menu behind a strip. Key hints
  (`keyHints`) reach every tab and command, also inside a folded group. Quick commands (`quickCommands`, `quickBar`),
  an app button (`appButton`, `onAppButton`) and the app's own content at both ends of the row of tabs (`barStart`,
  `barEnd`). Users hide, move and add commands from the context menu (`customizable`), kept as one object
  (`customization`, `onCustomized`). Tabs, groups and commands change by path (`addTab`, `addGroup`, `addCommand`,
  `remove`, `move`, `update`, `find*`, `beginUpdate`, `endUpdate`), and `onItemsChanged` reports the new tabs.

### Added

- `DataGrid`: a column's `filterEditor` replaces the filter row's editor of its type: a `Field` is bound to the filter
  both ways, any other component writes it through `FilterEditorContext` (`setValue`, `clear`, `onChanged`,
  `operator`).
- `DataGrid`: a list column whose `options` is a function is read everywhere outside a row too: the cell text, the
  filter row, the search panel, the filter builder and pasted text. The function is called once with `row` `null`,
  its answer is kept until `refresh()`, and the filter row's list says it is loading until it arrives.

### Changed

- `GridColumn.options` as a function takes `row: T | null`. TypeScript code that reads a field of the row directly
  must handle `null`, when the function is called outside a row and returns every choice.
- Lookup texts asked in batches (`lookup.resolve: 'batch'`) go `parallelRequests` batches at a time (6 by default)
  instead of one after another: a list of a few hundred keys is ready in about a second instead of several.

### Fixed

- `DataGrid`: the first frame lays out the columns; the cells of a row no longer pile up in the top-left corner and
  then jump into place.
- `DropDown`: a list from a data source says it is loading while its rows arrive, instead of saying there are no
  items. This covers the filter row of `DataGrid` and lookup editors.
- `TabDocumentManager`: a press on text or empty space in a panel makes its group the active one, as a press on its
  tab does.

## [0.1.0-beta.7] - 2026-11-08

### Fixed

- Lookup texts are asked 20 keys at a time instead of 100 (`lookup.batchSize`), so a request that carries the keys in
  its URL stays within common server limits.
- A row of a list that failed to load, and a whole list that failed, say that they could not load and load again when
  pressed or with Enter, instead of staying on Loading or showing an empty list. This covers `DropDown`, `ComboBox`,
  `ListBox`, `TagBox` and the header filter of `DataGrid`.
- `DataGrid`: searching the header filter of a lookup column whose `textFrom` is a field searches that field on the
  server, instead of turning the matching texts into a long list of keys.
- `DataGrid`: a lookup column grouped by its own field (`calculateGroupValue` naming it, with `textFrom`) shows the text
  of the key in its group rows and in an export, not the key.

## [0.1.0-beta.6] - 2026-11-07

### New components

- `AppBar`: the top bar of an application, a `<header>`. A menu or back button (`navigation`, `navigationGlyph`,
  `navigationLabel`, `onNavigationClick`), a `logo`, a `title` with a `subtitle` (`titleAlign`, `headingLevel`), a
  control as JSX children or `content`, and `actions`, the same items as `Toolbar`, so that commands that do not fit
  move into its menu. `tone`, `prominent`; `position`; `scrollBehavior` raises the bar over what scrolls or moves it
  away while scrolling down, and focus brings it back (`scrollTarget`). It keeps clear of the notch of a phone.
- `BottomNavigation`: the destinations of an application at the bottom of the screen, a `<nav>`. One Tab stop with the
  arrow keys, Home and End inside it, and `aria-current` on the selected item. `items` with `glyph`, `activeGlyph`,
  `icon`, `activeIcon`, `href`, `badge` and `dot`; `value` and `x-model`; `onSelecting` may refuse,
  `onSelectionChanged`, `onItemClick`; `labelMode`; `position`, `hideOnScroll`, `scrollTarget`. It keeps clear of the
  home indicator of a phone.
- `OtpInput`: a one-time code in a row of boxes, drawn over one real input, so that typing, pasting a whole code, the
  code a phone offers from a message and screen readers work as in any text box, and it is one Tab stop. `length`,
  `charset` or `pattern`, `uppercase`, `masked` and `maskCharacter`, `placeholder`, `groupSize` and `separator`,
  `autoComplete`; a field, with its label, rules and `x-model`; an incomplete code fails on its own; `onCompleted` occurs
  once for a code, `isComplete`, `clear()`. The boxes run left to right in every page.
- `Signature`: a pad to sign on with a pen, a finger or a mouse. The value is the strokes themselves, in shares of the
  pad, so that a signature can be stored as data and drawn again at any size. A pen that reports pressure sets the width
  of the line, and otherwise it follows the speed (`minWidth`, `maxWidth`, `penColor`). `toDataURL()`, `toBlob()` and
  `toSVG()` give an image in black, whatever the theme. `undo()`, `clear()`, buttons in the corner of the pad (`showUndo`,
  `showClear`), Ctrl+Z and Delete; `showGuide`, `placeholder`, `height`; `onStrokeBegan`, `onStrokeEnded`; a field, with
  its label, rules and `x-model`.
- `QRCode`: a code drawn as vectors, with no dependencies. The smallest of the 40 versions that holds the text is chosen,
  in numeric, alphanumeric or byte mode, for any characters as UTF-8. `level`, `size`, `margin`, `logo` and `logoSize`;
  `toSVG()`, `toDataURL()`; `onEncodeFailed` for a text too long for a code. It stays dark on light in every theme.
- `Barcode`: Code 128, Code 39, EAN-13, EAN-8, UPC-A and Interleaved 2 of 5, drawn as vectors, with no dependencies.
  Check digits are worked out and a wrong one is refused; `moduleWidth`, `height`, `margin`, `showText`, `checkDigit`;
  `toSVG()`, `toDataURL()`; `onEncodeFailed` for a value the format cannot hold. A narrow parent scrolls the code rather
  than squeezing its bars.
- The glyphs `menu` and `arrow-start`, and the kit strings `navigationMenu`, `navigation`, `appBarActions`,
  `otpIncomplete`, `signatureHere`, `signatureUndo`, `signatureName`, `signatureEmpty`, `signatureSigned`, `qrCodeLabel`
  and `barcodeLabel`.
- `Chart`: lines, areas, bars, dots and bubbles on one axis of values, stacked as they are or as shares of a hundred,
  upright or on its side. Time, number, log and category axes, a legend that hides series, a tooltip, a crosshair,
  labels on chosen values, and rows from an array or a `DataSource`. Every value can be reached with the keyboard and
  read as a table, and `toSVG()` and `toDataURL()` give an image. Needs the design system's new `color.chart.*` tokens,
  and `@motifx/core` and `@motifx/compiler` 1.2.0-rc.25, whose compiler keeps JSX props that start with `x`.
  Also `pie`, `donut` and `funnel` for the parts of one whole, `radar`, `heatmap` with seven steps of one hue (two
  hues across zero), `rangeArea`, `rangeBar`, `candlestick`, `ohlc` and `waterfall`. Rising and falling candles differ in
  shape as well as color, and the legend lists the parts of a whole or the steps of a heat map.
  `zoom` lets the reader drag, use Ctrl and the wheel, or + and - to zoom in on positions, with `zoomTo()`, `resetZoom()`
  and `onZoomChanged`; a zoom into 100,000 values draws in about a tenth of a second. `span` on the position axis follows
  live data, and changed values move from where they were. `references` draws lines and bands; `pointSelection`,
  `selectedPoints`, `clearSelection()` and `onSelectionChanged` choose values. The table view is the kit's `DataGrid`, so
  100,000 rows open at once and scroll; live updates reach the same grid, which keeps its scroll. The table view is at
  least eleven rows tall in every design language (`chart.table-min-height`).
- `Sparkline`: a chart the size of a word, for a trend beside a number, in a sentence or a row of a table. `line`, `area`,
  `bar` and `winloss`; `highlight` marks the first, last, lowest or highest value, `referenceLine` draws a line at a
  value or the average; the value under the pointer shows above it, and its name sums the values up.
- `Gauge`: a value against its scale, as an arc, a whole circle, a half or a quarter (`angle`, `rotation`), or a straight
  bar across or upright (`orientation`). `scale` shows the ends or ticks (`tickInterval`, `ticks`, `minorTicks`), and a
  `min` above `max` runs it down. `ranges` with a tone, a color of your own or the next chart color; the fill takes the
  color of the range it is in. The value shows as a fill from `baseValue`, and with `marker`: a needle (`needleShape`), a
  triangle, a circle, a rhombus, a line or a callout. `marks` show targets and limits with names, read with the value. It
  is a meter for assistive technology, and values that come quicker than the motion are drawn at once. Its tones are
  the design system's chart status colors (`color.chart.good`, `warning`, `danger`), clear on light themes too, and
  its track shows on every background.
- `BarGauge`: several values against one scale, as bars bent round one middle. Values at the ends of the bars on lines
  that move apart, a `legend`, a tooltip, `baseValue` for bars both ways, rows read through `valueField`, `nameField` and
  `colorField`, and a changing number of bars, each new one growing from the base value.

### Changed

- `DataGrid` groups on the server with a pager too: over a `DataSource` that loads pages and an adapter that groups, the
  groups come with their counts and each page asks only for the rows it shows (`loadRange`), once. Such a source was
  grouped in the browser from every matching row before. `remoteGrouping` covers pages as well as blocks.

### Fixed

- `ValidationSummary` writes a field's label without its access key marker: `&Name` reads as Name.
- `ValidationSummary` keeps its lines while other fields change, so a line with focus keeps it; when the focused line
  goes, the next one takes focus.
- `Button` with `toggle` and a `pressed` bound one way keeps following its state after a click.

### Documentation

- The README says that design languages are independent interpretations.
- Charts and gauges have their own groups in the sidebar, an overview and a page for each kind and part. The sidebar
  starts with its groups closed, and remembers which are open and how far it was scrolled.
- Every group of components has an overview: what the group is for, a demo that puts its components to work in one
  screen, which component to choose for a job, and what they share.
- More examples on every chart page, and a smart home panel for a tablet in the showcase, built with the kit.
- The DataGrid grouping page has an example of grouping on the server with a pager.

## [0.1.0-beta.5] - 2026-11-06

### Changed

- Breaking: needs `@motifx-community/design-system` 0.1.0-beta.2, where a design language is called that in code too.
  Write `data-design-language` instead of `data-identity` and `setDesignLanguage()` instead of `setIdentity()`; the
  other names are in the changelog of the design system. Components and tokens keep their names and their look.

### Documentation

- The picker in the page head is called Design language, and so is the token group on the Tokens page.
- The tools in the page head scroll sideways in a narrow window, so that they no longer widen the page.

## [0.1.0-beta.4] - 2026-11-06

### Fixed

- Focus on open passes over an iframe in `MxForm`, `Drawer`, `BottomSheet` and `Popover`, and in a `GroupBox` and a
  document tab. Keys pressed inside an iframe never reach the page, so Escape could not close the panel. Tab still
  reaches the iframe.
- When the focused element is disabled, hidden or removed (the focus guard, `enabled`, `Accordion`, `Tabs`), focus moves
  to the next stop that is not an iframe, and to an iframe only when nothing else is left.
- `Button`: an icon written as a condition in JSX now appears, and changes with its condition.
- `Button`: an icon larger than the icon box of the language stays centered in the button; the box grows with it.

### Documentation

- Every page ends with a Feedback section: the open and closed issues of that page, and a link to file a new one.
- The version in the page head comes from the package.
- All pages, API tables and examples rewritten in English, and all texts translated to Turkish from the new English.
- The comments on the public API rewritten, so that editors show the same wording as the documentation.
- Names of other products removed from the source, the documentation and this changelog.

## [0.1.0-beta.3] - 2026-11-06

### New components

- `Gallery`: panes side by side, one in view or several (`itemsPerPage`), moved by the buttons over the sides, the dots
  under them, a swipe, a drag with the mouse or the arrow keys (Home and End too); `loop` goes around the ends without
  running back across the panes between; a slideshow with `slideInterval`, which waits under the pointer, while focus
  is inside, out of sight and under reduced motion, and a button that pauses it; a pane is an image with a caption
  (`image`, `alt`, `text`, `description`) or any `content`; `stretchImages`, `height`; `value` and `x-model`;
  `onSlideChanging` may refuse, `onSlideChanged`, `onItemClick`. A `region` with `aria-roledescription="carousel"`,
  the panes out of view hidden from readers and keys. Units in the five languages: the frame, a pane, its caption
  and texts, the side buttons and their arrows, the bar, the dots, the slideshow button and its glyph.
- `MultiView` and `View`: pages side by side, one in sight, brought by a swipe or a drag, programmatically (`next()`,
  `previous()`, `goTo()`, `add()`, `insert()`, `remove()`) or by a `Tabs`, a `Stepper` or buttons bound to the same
  `value`; `loop`, `animated`, `lazy` and `keepAlive` as in `Tabs` (the same panel content part); hidden and disabled
  views are skipped; `onSelecting` may refuse, `onSelectionChanged`.
- The slide part under both: a finger or a pointer drags the panes, a drag far or fast enough lands on the next one,
  and around the ends the far pane is set next to the one leaving for the move.
- `Splitter` and `SplitPane`: panes side by side or one under the other, as many as needed, a handle between each
  two that the pointer drags and the keys move (arrows by `step`, Home, End), resizing the two panes beside it; a
  pane is a `Panel` with `size` (pixels, a share, or an equal share of what is left), `minSize`, `maxSize`,
  `resizable`, and may be hidden from its handle (`collapsible`: a button on the handle, Enter, a double press);
  `sizes` and `x-model` keep and restore a layout in pixels; panes added, inserted and removed programmatically, one may
  hold another splitter; `onResizing`, `onResized`, `onCollapsing` may refuse, `onCollapsed`. The handle looks as
  the `SplitContainer`’s does in every language.
- `TileView`: tiles of `widthRatio` × `heightRatio` base cells (`baseItemWidth`, `baseItemHeight`) packed densely
  down the columns (the view scrolls sideways) or along the rows; a tile is a text or any `content`; `selectionMode`
  none, single or multiple with `value` and `x-model` (a press, Ctrl and a press, Space, Enter); the arrow keys walk
  the grid by where the tiles lie; `allowReorder` drags a tile to its new place (a long press on a touch screen) or
  moves it with Ctrl and an arrow, `onReordering` may refuse, `onReordered` tells the indexes; `onItemClick`.
- Kit texts `splitterCollapse`, `splitterExpand`, `tiles` in English and Turkish.
- `Resizable`: a box resized from its sides and corners with the pointer (the window's frame and box parts), or with
  the arrow keys on the grip in its end corner; `handles` (all, edges, corners or a list), `minWidth`/`minHeight`,
  `maxWidth`/`maxHeight`, `area` (its parent or an element), `keepAspectRatio`, `step`; a positioned box also moves
  when a start or top side is dragged; `size` and `x-model` in pixels; `onResizeStarting` may refuse, `onResizing`,
  `onResized`; the new size is read out.
- `Draggable` and `DropTarget`: anything moved with the pointer, a finger (a long press) or the arrow keys, along an
  `axis`, inside a `boundary`, by a `handle` only, or as a `clone` that follows the pointer while the draggable
  stays; `position` and `x-model`; Escape brings it back; `onDragStarting` may refuse, `onDragging`, `onDragEnding`
  may bring it back, `onDragEnded`. A target of the same `group` is marked while a drag is under way and while the
  draggable is over it, may refuse in `onDragEntering`, and is told in `onDropped` with the draggable's `data`.
- Kit texts `move`, `sizeNow`, `positionNow` in English and Turkish.
- `SpeedDial`: a round button that opens its actions, each a round button with a glyph of the kit's set or an icon of
  your own. `layout` lays them in a line, with a label beside each, or on a circle, a half or a quarter of one around
  the button, as far out as `radius` says or as keeping them apart takes; they come out from under the button.
  `position` is a corner, the middle of an edge, the centre or inline, in the viewport or in the parent
  (`relativeTo`); `direction` is one of eight ways, by default into the page. `tooltip` gives the actions the kit's
  `Tooltip`, on by itself while the labels are off, with options for all and a text, options or `false` per action.
  `open` and `x-model`; `extended` shows the text; with one action shown the main button does it itself; a menu for
  the keys (the arrows, Home, End, Enter, Escape, a press outside closes); `onOpened`, `onClosed`, `onActionClick`.
  Units in the five languages: Material's FAB and small FABs, round buttons elsewhere.
- `ValidationSummary`: the failed fields of a `ValidationGroup`, one line each with the field's label and its
  message under a header, a live region; a press on a line focuses the field; it follows the group's members and
  each field's validity, so a check, a pass or a reset draws it again; `header`, `showHeader`, `focusOnClick`,
  `onItemClick`, `failed`, `count`.
- Kit texts `actions`, `validationSummary` in English and Turkish.
- `Timeline`: events in time order (`items`: `date`, `title`, `description`, `glyph` or `icon`, `tone`, any `content`),
  down the page as cards beside a line with a dot each, on either side in turn (`alternate`) or folded until pressed
  (`collapsible`); or along a line of dates (`orientation`), where a press on a date, the arrow keys, Home and End
  show that event's card under the line, with buttons at the ends of the track; the dates written in the kit's
  language with `dateFormat` (a style or the options of `Intl.DateTimeFormat`); `value` and `x-model`; `goTo()`,
  `unfold()`, `isUnfolded()`, `formatDate()`, `refresh()`; `onItemClick`, `onSelectionChanged`. A list down the
  page, tabs and a tab panel along the line. Units in the five languages: the line, a dot and its glyph by tone,
  a card, a flag, the texts, the detail, the track buttons.
- Kit texts `timeline`, `timelineEarlier`, `timelineLater` in English and Turkish.
- Kit texts `gallery`, `gallerySlides`, `gallerySlideOf`, `galleryPrevious`, `galleryNext`, `galleryChoose`,
  `galleryPlay`, `galleryPause`, `multiView`, `multiViewPageOf` in English and Turkish; the `play` and `pause` glyphs.

### Fixed

- `FileUploader`: the box is a drop zone, not a one-line field: as tall as the button and the hint with the same
  room on every side (`zone-padding`, 8 px in Tactile and Fluent, 12 px in Lounge, Material and Lilac), where the
  button used to touch the dashed frame. The label stays above the box in every language; Material's floating
  label lay over the button. The dead `padding` tokens of the uploader's field place are gone.

## [0.1.0-beta.2] - 2026-11-05

### New components

- `Stepper`: the steps of a longer task and where the user stands, an indicator and a text per step, a line between
  them; completed, current, pending and error statuses, optional and disabled steps, an icon in place of the number;
  linear order (a press reaches a completed step or the next one) or free; `onStepChanging` may refuse or wait on a
  promise; `next()`, `previous()`, `goTo()`; horizontal with the texts under or after the indicators, or vertical;
  one Tab stop with the arrow keys; `x-model`. Units in the five languages: the step, its indicator, the mark, the
  texts and the line (which turns a quarter standing).
- `Wizard` and `WizardStep`: a stepper above or beside a page per step and the Back and Next buttons. Next validates
  the kit's fields on the page, then the step's own `validate`; a page that fails keeps the wizard, marks its step
  and focuses the first invalid field. On the last step Next finishes (`onFinishing` may wait, `onFinished`). Steps
  from JSX or from `steps` with content factories, `add`, `insert`, `remove`; `lazy` and `keepAlive` as in `Tabs`.
- Kit texts `steps`, `stepOf`, `stepOptional`, `stepDone`, `stepError`, `wizardNext`, `wizardPrevious`,
  `wizardFinish` in English and Turkish.
- `Popover`: content next to the element it belongs to, with a title, a close button and an arrow where the
  design language draws one (Tactile, Fluent, Lilac); opened by a press on the target, by the pointer resting on it
  (`showOn: 'hover'`, keyboard focus too) or programmatically; every placement of the kit's popups, a width of its own;
  focus goes in and comes back; Escape, a press outside, focus leaving and the close button close it, and
  `onClosing` may keep it open; `value` and `x-model`.
- `LoadPanel`: a loading layer over a container or the whole page: a shade, a pane with the kit's spinner and a
  message, a Cancel button (`onCancel`, Escape too); what is under it is inert and `aria-busy`, focus waits on the
  panel and comes back; `delay` keeps quick work from flashing it; `value` and `x-model`, `show()` and `hide()`.
- `homeOf` in the core: where a surface made programmatically goes for its anchor (the tooltip's rule, now shared).
- `DateRangeBox`: a start and an end in one field, typed through two masks or picked on two months side by side
  (the first pick the start, the second the end, the pointer showing the range meanwhile), ready-made ranges
  (`presets`), `min`, `max`, `disabledDates`, the least and the most days a range may span (`minDays`, `maxDays`),
  `datetime` too; the value a `[start, end]` pair, `x-model`. The `Calendar` draws a range over its days
  (`rangeStart`, `rangeEnd`: the cell states `range-start`, `range-end`, `range-single`, `range-in` in every
  language) and tells the day under the pointer (`onDayPointed`).
- `FileUploader`: files chosen with a button or dropped on the box, listed with their size and what happens to
  them; `accept`, `maxFileSize`, `minFileSize` and `maxFiles` turn files away with the reason; uploaded as they come,
  on an Upload button or programmatically, by the uploader itself (`uploadUrl`, in one piece or in chunks with
  `Content-Range`, with progress) or by your own `upload`; cancel, retry and remove on each row; a field (label,
  `required`, rules); kit glyphs `upload` and `file`.
- Kit texts for both, in English and Turkish.
- `Sortable`: items the user puts in order by dragging them, with the pointer or a finger (a long press), or
  with the keys (Ctrl + an arrow, Home, End; each move read out); a copy follows the pointer, a line shows where
  it would land, the list scrolls near its edges; sortables of one `group` take each other's items; the items
  are the JSX children, or `items` drawn with `itemTemplate` (the rows keyed by item, kept as the order
  changes); a `handle` takes the drag and the keys; `onDragStarting`, `onDragChanging` and `onDragEnding` may
  refuse; `onReorder`, `onRemove` and `onAdd` tell the indexes and the data stays yours; `move()` programmatically.
  Units in the five languages: the list, an item, the line, the copy.
- `ScrollView`: content that scrolls in a box of its own; the bars shown on scroll, on hover, always or never;
  pull to refresh with a finger or the pointer (`onPullDown`, a promise or `release()`); more loaded near the
  end (`onReachBottom`, `reachBottomOffset`, `release(true)` when there is no more; content that does not fill
  the box asks at once, and again as it grows); `scrollTo`, `scrollBy`, `scrollToElement`, `onScrolled`.
- Kit texts `sortableMoved`, `scrollPullDown`, `scrollRelease` and `scrollRefreshing` in English and Turkish.

### Language

- A Language page in the docs: switching, the packs, a pack of your own, `connectI18n`, your own texts that follow,
  a control's own `locale`, and what a pack is checked for.
- `npm run locales` checks every pack against the built-in texts: every key, the same ICU arguments, `UiStrings` in
  step with `en.json`; `npm run locales -- path/to/de.json` checks a pack of your own.
- The Turkish pack is a chunk of the package, loaded when `uiLocale.use('tr')` first asks for it; it is no longer
  in the main bundle.

### Removed

- `trStrings`. Switch with `await uiLocale.use('tr')`, or add the JSON from `@motifx-community/ui/locales/tr.json`
  with `uiLocale.add('tr', pack)`.

## [0.1.0-beta.1] - 2026-11-04

### DropDown and Lookup: a value on no loaded page is asked for by key

- A value whose item is on no loaded page of `dataSource` is asked for by key, in one request with the keys the
  other fields and grids over the same source need at that moment. Meanwhile the field waits: `aria-busy`, a
  spinner in the arrow's place (`.mx-drop-down__spinner`, `data-loading`), the list closed, never the key as its
  text. A record that carries the name too gives it as `valueText`, and the field shows it at once. A key the
  source does not have shows itself, muted and underlined (`data-missing`), its title says why (`notInList`);
  when the request failed, opening the list asks again.
- Units `drop-down.spinner` and `drop-down.spinner-shape` and the `missing` state of `drop-down.value`, drawn in
  every language. The docs: "A value on no loaded page" on the Lookup page.

### Scheduler

- The agenda view tells the Scheduler it is shown as soon as it is configured: a view change made while focus is
  in the Scheduler moves focus into the agenda, as into the other views.

## [0.1.0-beta.0] - 2026-10-30

The first preview on npm (`npm i @motifx-community/ui@beta`). The package also carries its documentation for
readers that are not a browser: a Markdown page per component in `docs/`, an index in `llms.txt` and every page in
`llms-full.txt`.

### New components

- `Badge`: a text, a count (`max` → `99+`, hidden at 0 unless `showZero`) or a dot, in six tones and three looks;
  on a corner of what it is in (`position`, `Badge.attach`), the anchor's frame stepped over; the count in the kit's
  language.
- `Avatar` and `AvatarGroup`: a picture, else initials (in the capitals of the kit's language), else a person icon;
  a tone of the language's or one taken from the name (`tone: 'auto'`); circle or square; a presence dot. A group
  stacks or spreads its avatars and counts the rest (`max`, `total`, `+N`), from JSX lists too.
- `Chip` and `ChipGroup`: an icon or an avatar before the text, removable (its button, Delete / Backspace), pressable
  or selectable, six tones; a group selects one or several (`x-model`), one Tab stop, the arrow keys between chips.
- `Card`: a picture, a header (avatar, title, subtitle, action), content and actions; vertical or horizontal;
  clickable, a link through its title (`href`, `rel="router"`), selectable with a check box.
- `Skeleton`: lines, a block or a circle while `loading`, then the content; a wave or a pulse that reduced motion
  keeps still.
- `ButtonGroup`: the kit's buttons attached, a segmented choice (`single`, `multiple`, `x-model`) or actions.
- `Rating`: stars or icons of your own, halves, a preview under the pointer, read-only; a field (label, rules).
- `ColorPicker` and `ColorBox`: an area of saturation and brightness, hue and opacity strips, hex and channel inputs,
  presets, a colour from the screen; the box applies at once or on OK.
- `Breadcrumb`: links (the router's too) or buttons, the current page last, the steps that do not fit in a menu.
- `Pagination`: the grid's pager as a component of its own: page sizes, info, steps, page buttons, compact when it
  does not fit.
- The design system's opaque neutral fill (`color.fill.neutral`) for marks on any surface; kit glyphs `person`,
  `star`, `star-filled`, `eyedropper`, `slash`.

### Changed

- `Badge.attach` takes a component only: the badge becomes one of its children and goes with it.

### DataGrid: drawn by hand, with nothing followed inside

- What changes in the grid is told where it is changed (`GridNotices`, once a turn); the rows, the header, the
  filter row, the totals, the group rows and footers, the toolbar, the bottom bar, the pager, the filter panel,
  the band headers, the group panel, the edit and adaptive forms and the filter builder window draw again what a
  change concerns. No JSX, no bindings and no effects of its own inside; what comes in from outside is the
  developer's data, props (a function among them followed by one binding per source) and `reState()`. The state
  the API calls "reactive" stays so for the app's own bindings.
- Datagrid page: bindings 1,306 → 87, live effects 2,285 → 579, effects run while it opens 2,478 → 346; a sort
  runs none (was 140). Every write is made only when its value changed.
- Widening a column no longer has the whole page's style worked out again at each step (the grid's column sheet
  is written only when its rules change): 60–110 ms per step → no long task.
- `onRowPrepared` of the total row comes when what its cells show changed, not on every change of the grid.
- A value the user changes too (the search box, the pager's page box and size list, the filter row's editors,
  the filter panel's check box) is given again only when the grid's value changed, so what is typed stays.

### DataGrid: `masterDetail.keepAcrossPages`

- A paged grid disposes the details of the page left when the page or the page size changes, and makes them again
  when their page shows; a row stays open. `keepAcrossPages: true` keeps them while the user pages, up to
  `keepLimit`. Closing a row keeps its details with `keepDetails` (the default) and disposes them without it.

### Focus: a control hidden or disabled while focused does not scroll the page

- Focus moved off a control that is hidden or disabled goes to the next one without scrolling (the page jumped
  after the first "Save changes" of a batch-edited grid).

### FormLayout: a field not shown is not checked

- A field whose item is not shown (`visible: false`) is left out of `validate()` and `isValid`, its message cleared;
  shown again, it is checked again. A field on a tab not chosen is still checked. The Scheduler form of "Fields for
  one appointment" saves again (its required "Guests" stopped it while hidden).

### Properties: a function prop follows through the component's bindings; `x-model` mirrors the state

- A property given as a function is followed by a binding of the component (`follow`, `PropBinding`): a reactive
  source updates it by itself, plain data shows on the developer's `reState()`. The value is handed on only when it
  differs from the last one read, so a change the user made stays across a `reState()`; a property set programmatically
  stops following its function. `refreshProps()` is gone (one way, not two).
- `x-model` shows the component's state on every path: the user, code (`value`, `pressed`, `position`, a tab or a
  panel chosen programmatically), the component's own rules (a mask, `decimals`, `min`/`max`) and a cancelled close.
- NumberBox rounds its value to `decimals` and shows that many digits; its spin buttons come back after `none`.
  Calendar shows the month of a value given from anywhere.
- Every docs page's components converted; `onReState(component, run)` for parts drawn by hand.

### Scheduler: drawn by hand, with nothing followed inside

- The views (timeline, day and week, month, agenda), the appointment boxes, the tooltip, the "+N more" list, the
  toolbar, the recurrence editor and the series question are made in code and drawn by hand: no JSX, no bindings,
  no inner `reState()`. What comes in from outside is the developer's data, props and `reState()`.
- Effects on the timeline page 10,860 → those of the example templates only; resizing an appointment runs nothing
  reactive (was 1,353 to 1,598 runs); scrolling a big timeline: script, style, layout and paint all below before.
  Every write is made only when its value changed.
- Big views open faster: the view's settings are read once per turn, the week of many groups builds the columns in
  view first and the ones on each side in the frames after (big-data example: first box 950 → ~430 ms, dev).
- Fixed: "On a date" in the recurrence editor jumped back to "Never" (it comes with a date three months after the
  start); a focused box taken away threw in `itemOf`, and its focus going with it took a move by the keys back;
  rows of cells gone with other hours were written again (MJX208); a virtual timeline row let go after its view
  threw, and so did a scroll coming after it; a box waiting for its store shows it locked again; `selectCells` right
  after `showDate` finds the cells of the new days; a resource kind's field given as a function
  (`useColorAsDefault: () => …`) is followed again.
- Docs: "Programmatically" selects the next workday (the work week has no Saturday); the two copies of a TabDocs document
  read a field again when the other one changes it. Tests: the back-button session waits for its history moves
  between tests (`backButtonSettled`), a new window's `onMounted` is waited for.

### Lists, menus, forms, trees and the filter builder: the developer's data as given

- The items of ListBox, DropDown, Lookup, ComboBox, Autocomplete, TagBox, RadioGroup, Toolbar, MenuBar,
  ContextMenu, ActionSheet and a Button's menu, a field's `buttons`, FormLayout's `data` and `items`, TreeView's
  items, FilterBuilder's fields and value and a document's `actions` may be plain or reactive: they are read as
  they are and come back as the very objects given, in events, templates, getters and `x-model`.
- Their fields are read untracked: a change made in place shows after the new `refresh()`, the same for both
  kinds; a list given anew (or by a function that returns a new one) shows at once, and a function in an item's
  field is still followed. New: `refresh()` on every list and menu control, Field (its buttons), FormLayout
  (with `refreshField(field)`), TreeView (with `refreshItem(key)`) and FilterBuilder.
- An object value written to a reactive `x-model` stays the very item: the model's copy handed back is not taken
  in its place and reports no second change.
- A submenu in an ActionSheet and a split button's menu in the toolbar's "more" menu no longer copy the first item
  to draw the line before it.
- `uiLocale` keeps the set it is given as it is: to change a text, assign a new set
  (`uiLocale.strings = { ...uiLocale.strings, close: 'Kapat' }`); a text changed inside the set is not seen.
- A property's drawing and its `normalize` run untracked, so a setter called inside an app's own watch adds
  nothing to it, and a Slider range given by a getter is not followed by its numbers changing in place.

### Scheduler: the developer's data as given

- The appointments and the resource items may be plain or reactive: the Scheduler reads them as they are and never
  wraps, copies or marks them. Events, templates, getters (`shownAppointments`, `seriesOf`, `resourcesOf`) and the
  tooltip hand back the very objects given; its reactive state holds only its own values (a piece's appointment is
  `itemOf(piece)`; the tooltip, the "+N more" list and a drag keep theirs in plain fields; occurrences are plain objects).
- Their fields are read untracked: a change made in place shows after `refresh()`, `refreshAppointment(item)` or
  `refreshResources()`, the same for both kinds; its own edits and a data source's changes show at once.
- Delete, a drag, the form and the series edits work on a plain array; an appointment without a key has one id.
- `addAppointment(values)` stores the object given, not a copy.

### DataGrid: the developer's data as given

- Rows, columns, actions, toolbar and form items, summary items, filter values and the options of `settings`,
  `toolbar`, `export`, `form`, `popup`, `filterBuilder`, `masterDetail`, `adaptiveDetail` and `rowDragging` may be
  plain or reactive: the grid keeps them as given and hands back the very objects (`grid.toolbar.items` is your
  array, `rowDragging.data` your object). Its reactive state holds only its own values, with a counter per option.
- Their fields are read untracked: a change made in place shows after `refresh()`, `repaint()`, `repaintRows(keys)`,
  `refreshSummary()` or `refreshActions()`, the same for both kinds. A new array given to `rows` (or returned by
  its function) still loads again; a `push` or `splice` into it now needs `refresh()`.
- New: `repaintRows(keys)`, `refreshSummary()`, `refreshActions()`. `repaint()` draws the details, the adaptive
  detail, the totals, the toolbar and the actions again too; `refresh()` reads everything again.
- The editing events (`onEditingStart`, `onEditorPreparing`, `onEditorPrepared`, `onRowValidating`) get the row
  itself in `row` and the values entered apart in `values`, with `getValue(field)`; no merged copy, so a class
  instance keeps its prototype. The same for a custom editor's context, `setCellValue(values, value, row, context)`,
  `validate(value, row, context)`, `validateRow(row, { values, getValue, isNew, changed })`, `options(row, context)`,
  `lookup.filter(row, context)`, `comparisonTarget(row, context)` and `validationCallback({ …, context })`.
- `grid.changes` lists `added` and `updated` as `{ row, changed }`: the row itself and the values entered.
  `RowChange.original` is gone (it was the same row). Summaries that follow unsaved edits read them beside the rows.

### Scheduler: smooth scrolling in big views

- The cells of a timeline row and of the day views have no bindings of their own: a cell is written once when it
  is made, and again only when what it shows changes (`CellWriter`, followed once per row or view; the model's
  `look` counter says when the days, columns, time rows or blocked times were written again). The focus writes only
  the cells it left and reached. Cell events are listened for once per row.
- The day views with many groups keep their cells in places: scrolling shows other columns in the same cells, none
  are made or dropped. Their rows and cells are laid out on their own (`contain`).
- After a drop only the timeline rows whose appointments changed are laid out again.
- Measured with a wheel, frame by frame: 1,000 rows × 10,000 appointments in development went from 47 frames over
  33 ms to 2–4 (of about 520) down and from up to 25 to none sideways; the week of 200 groups down from 14 to none.

### Design languages: the token model, units and places

Any design system is carried by a design language's files alone: a new one, or a new version of one, needs no
component touched. This replaces `tokens/component/` and its `identity/` mappings
mentioned further down.

- **Schema and languages.** `tokens/schema/<component>.json` names a component's tokens; every language is a folder,
  `tokens/languages/<language>/`, with the values its design draws. The build checks every language against the
  schema and the design system's references and types. `npm run language -- <name> [--from <language>]` starts a new
  language; the docs Style menu and the checks take the list of languages from the design system.
- **Units.** Every piece a design could draw on its own is a unit (`$units`): the field's box, frame, notch, active
  indicator, label, buttons and help line; a button's face, caption, spinner and split parts; a list's items; a
  slider's segments, knob and stops; and so on for every component. The build gives each unit the same box (display,
  size, margin and padding per side, fill, frame per side, corners, shadow and glow, backdrop, opacity, scale,
  rotation, translation, text, outline, icon) in each of its states and paints it in `src/generated/units.css`; a
  unit standing upright (a vertical slider) is turned a quarter by the build. A language writes only what its design
  has: a piece it leaves out stays invisible, and pieces it shows as one have the space and the corners between
  them at 0. Component CSS keeps the layout only.
- **Slots and places.** A component reads its tokens through slots on its own root (`--_<component>-…`), so one
  instance's values never flow into another inside it. Where a component holds a part (a list in a popup, a field in
  a grid cell, a toolbar's buttons) a place decides that part's units there.
- **Shapes.** `tokens/shapes/kit.shapes.json` describes shapes by kind (circle, ellipse, rounded polygon, rect,
  wave: soft burst, cookies, sunny, pill, pentagon …); the build turns each into a `polygon()` of the same 180
  points, so one becomes the next smoothly. A `shape` token names one.
- Every look in every language and theme is unchanged by the move, measured by pixel and computed-style compares,
  except where a language now draws its source: below.

### Material 3 Expressive, from its specs and videos

- **Slider:** a 16 px track of segments with a 6 px gap at each side of a 4 × 44 px bar handle that narrows to 2 px
  pressed or focused, 2 px inner corners, stop dots at the ends of the inactive track, the steps as dots on the
  track; centred (`origin`) and range sliders the same way; the value as a pill on the inverse surface.
- **Loading indicator (Spinner):** a filled shape that becomes the next of seven (soft burst, 9-sided cookie,
  pentagon, pill, sunny, 4-sided cookie, oval) with a spring while it turns; `contained` draws it in a disc
  (`accent.subtle`, the shape in `accent.on-subtle`). A busy button turns the same shape in its place.
- **Progress indicator (ProgressBar):** while the value is known the bar is a wave travelling along, flat while short
  and again at 100 %, with a gap, the rest of the track and a stop dot; `shape="circle"` the same round a ring. While
  the value is not known both stay as they were.

### New in the components

- `Slider`: `origin` (a centred slider), a track of segments that can stop short of the thumbs (`track-gap`), stop
  dots, a halo, a knob and a core, a value bubble with an arrow, `tick-label-room`; a disabled slider sends nothing
  with its form.
- `Spinner`: `contained`; a shape instead of the ring where the language draws one.
- `ProgressBar`: `shape: 'line' | 'circle'` (a determinate and a turning circle), `labelPosition: 'bottom'`, a wave.
- `Button`: the caption is an element (`.mx-button__text`), so a language can trim its line box (`text-box`) and
  centre the letters optically; `data-icon-only`; `readLook()`. `Field`: `readLook()`. Both for a control placed in
  the page outside the component tree.
- `Accordion`: the chevron stands in a plate of its own (`.mx-accordion__plate`).
- `Toolbar` measures again when a control takes another size or variant from its place.

### Design languages

- Material and Fluent in the docs Style menu next to Tactile and Lounge, with per-language component
  mappings in `tokens/component/identity/material/` (from the Material 3 component specs) and
  `tokens/component/identity/fluent/` (from the Fluent theme resources).
- Every kit stylesheet paints only with its own component tokens, one per role: fills and text per
  state, frame and edge per side, the raised face (`<c>.shadow`), the marks (tab indicator,
  selection bar, check mark) and keyboard focus (`<c>.focus-width|offset|color|halo`). A language can
  change any of them for one component. `tests/tokens.test.ts` enforces it, and the focus rule
  too. New: `tokens/component/{textbox,dropdown,combobox,base}.tokens.json` (`--mx-glyph-size`,
  `--mx-disabled-fg`). Surfaces read the design system's `elevation.*` (Material's toast is level 3
  there now). Every look in every language and theme is unchanged, measured.
- Lilac in the Style menu, with its own spacing in `tokens/component/identity/lilac/` (more room
  between a label and its field, between form rows and columns, in popups, tooltips, toasts, dialogs,
  tabs, accordions and calendars; 18 px check boxes and radios; a 3 px tab indicator; a framed field
  shows focus as a 2 px lilac ring all around, from its field tokens). `e2e/checks/37-design-languages.mjs` measures it too.
- A split button's focus ring is drawn whole: the focused part sits above the arrow next to it.
- Material: pill tabs and the tab scroll buttons are fully round (the segmented button shape).
- Tools: `npm run fingerprint` / `fingerprint:compare` (the computed look of every element on every
  docs page, in every language, theme and state, compared), `e2e/state-sheet.mjs` (every part in
  every state and language on one page) and `e2e/checks/37-design-languages.mjs` (each language
  measured against its source).

### Check boxes and radios

- The check box, the radio circle and the check boxes of DataGrid, ListBox and TreeView draw one
  stroke all around; the pressable depth is a 1px shadow under the mark instead of a darker bottom
  border, which vanished on dark backgrounds and left the outline open at the bottom.
- `checkbox.radius` and the `check-radius` of DataGrid, ListBox and TreeView read the design
  system's new `radius.xs`, so a check box stays square in a design language with round corners
  (Lounge). Same 4px as before in Tactile.
- The docs site has a Style menu (Tactile / Lounge) next to Theme, kept between visits.

### rewrite

- The components are being rewritten from scratch, one at a time. Removed: `Button`, `Label`,
  `Panel`, `Stack`, `Grid`, `GroupBox`, `SplitContainer`, `MxForm`, their component tokens and docs
  pages, the layout props of `Control` (`dock`, offsets, size, grid cells), `UiLocale`,
  `FormResult` / `CloseReason` and the `x-model` helpers of `Control`. The entries below describe
  them as they were.
- Kept: `Control`, `FocusContainer`, `addShortcut`, `parseAccessKey`, the focus guard and the
  `enabled` cascade. The window stack marks a modal window with `modal`. The token build writes
  empty files when there are no component tokens.

### Button

- `Button`: a native `<button>`; `variant` (solid / outline / ghost), `tone` (standard / accent /
  danger), `size` (sm / md / lg) from the density tokens, pressable solid faces; `text` with an `&`
  access key or JSX children; `icon` (an address, an element or a component) at the start or end;
  `stretch`, `type`, `hint`; `toggle` / `pressed` with `x-model`; `busy` (spinner, presses ignored,
  size kept, `aria-busy`); `focusableWhenDisabled` (`aria-disabled`, stays in the Tab order). Every
  prop is a value or a function and a settable, reactive property; set programmatically, a function is
  bound and followed too (`Control` setters as well: `ctrl.enabled = () => !state.busy`).
- A menu: `menu` (items with icon, hint, enabled, visible, checked, beginGroup, each a value or a
  function the open menu follows; click, data) or any
  content (`dropDown`), opened by the whole button or, with `split`, by an arrow next to it while the
  button keeps its own action; `split` changes live; `opened`, `open()`, `close()`, `onItemClick`.
- Shared parts: `Popup` (top layer, follows its anchor, flips when there is no room, closes on
  Escape / a press outside / focus leaving, gives focus back) and `MenuList` (arrows, Home / End,
  letters, `&` keys); `placePopup`; `IconSource`.
- `uiLocale` / `enStrings` / `trStrings` / `UiStrings`: the texts controls write, reactive, starting
  with the page's `lang`.
- Component tokens `button.*`, `popup.*`, `menu.*`. `@motifx/core` 1.2.0-rc.19.

### TextBox

- `TextBox`: a native `<input>` in a field frame; `label` (`&` access key) with `labelMode` top /
  side / floating / hidden, `placeholder`, `helpText`, `hint`, `prefix` / `suffix`, `icon`,
  `buttons` (your own, each with `enabled`, `visible`, `position`, `tabStop`), `clearButton`
  (Escape too), `type` (text, password with a reveal button, email, search, tel, url), `maxLength`
  / `minLength` / `showCounter`, `updateOn` input / change, `selectOnFocus`, `align`, `readOnly`,
  `required`, `size`, `variant` (outline, filled, underline), `stretch`, `inputMode`,
  `autocomplete`, `spellcheck`, `name`; `onValueChanged` (`byUser`), `onEnter`, `onValidated`.
- Mask: `mask` (`0` digit, `9` optional digit, `a` letter, `*` letter or digit, `\` fixed),
  `maskChars` (own characters with case), `maskPlaceholder`, `maskValue` raw / formatted,
  `showMask`; typing, deleting and pasting follow the mask; an unfilled mask fails validation.
- Validation: `rules` (required, email, url, pattern, length, range, compare, custom, async),
  `error` from outside, `validateOn` blur / input / manual, `isValid`, `validationMessage`,
  `validating`, `validate()`, `resetValidation()`; `ValidationGroup` and `validateFields(root)`
  focus the first failed field. Messages come from `uiLocale` and follow it.
- Shared parts: `Field` (the base of every editor), `InputMask` / `MaskedText` / `parseMask`
  (work on any `<input>`), `checkRules`. `Control.changeProperty` stores a user's value without
  dropping a bound getter. New `uiLocale` texts. Component tokens `field.*`.

### The rest of the set

- Editors: `TextArea` (auto-grow between `minRows` / `maxRows`, resize, counter, Ctrl+Enter),
  `NumberBox` (`min` / `max` / `step` / `largeStep`, spin buttons that repeat, wheel, `Intl` formats
  with locale-aware typing, decimal arithmetic, `clamp`, `allowEmpty`), `Slider` (one value or a
  range, ticks and labels, value bubble, vertical, RTL).
- Choice: `CheckBox` (three states), `Switch`, `RadioGroup` (APG keys, columns), `ListBox` (single or
  multiple, select all, search, data sources), `TagBox` (tags, search, `maxTags`, custom values).
- Data: `TreeView` (nested or flat items, lazy children with retry, selection, tri-state check boxes,
  filter, long trees drawn in view), `DataGrid` (moved in from motifjs-data-grid onto
  `@motifx-community/data`: virtual or paged, sorting, column layout, editing with the kit's
  editors, new rows, three save modes, row actions, selection over any number of rows, filter row
  and header filter, copy and paste, CSV export, a saved layout). Rows stay in place in the DOM
  while scrolling; the reading order is given through `aria-owns`. `resizeMode` (grid and column):
  `widget` resizes the column alone, `nextColumn` moves only the edge between it and the next column.
- `DataGrid` lookup columns: `lookup` (a `DataSource` of any adapter, also of another service, or an
  array; `valueField`, `textField`, `searchFields`, `filter(row)`, `allowClearing`, `resolve`
  `batch` / `byKey`, `batchSize`, `sortBy`, `editor` `dropdown` / `combobox` / `lookup`,
  `editorOptions`). Only the keys on the screen are asked for, several in one request, and only the
  cells that show them are drawn again; loading and "not found" states; the chosen text is
  remembered. `textFrom` and `sortField` on any column; `setCellValue` (also async) and the
  `onEditorPreparing` event for every column; the `syncLookupFilterValues` setting (grid and
  column); `refreshLookups()`. Filter row "(All)" lists, header filter texts, copy, export and paste
  by text, and a key the source does not have stops its row from being saved.
- `DataGrid` search panel and toolbar. `searchPanel` (with `searchPanelWidth`, `searchPlaceholder`,
  `searchDelay`, `highlightSearchText`, `highlightCaseSensitive`, `searchVisibleColumnsOnly`, all
  live) puts a search box in a toolbar above the rows; `searchText` (followed, told back through
  `onSearchTextChanged`), `searchByText()`, `searchable` (grid and column; a column that turns its
  filters off is left out). Text columns contain the text, numbers, dates and yes/no equal it when it
  reads as one, lists match their option texts, lookup columns ask their own source for the keys
  whose text holds it (`lookup.searchLimit`) or search a `textFrom` field; the columns are joined
  with OR and with the filters with AND, a text no column reads keeps no row, and the filter goes to
  the data source like any other. What was found is marked with `<mark>`; the count is announced; the
  text is kept with the layout. `toolbar` (`visible`, `items`, also `grid.toolbar`, live): the grid's
  own items (`addRowButton`, `saveButton`, `revertButton`, `exportButton`, `columnChooserButton`,
  `searchPanel`) whose features are on, or the listed ones, changed by name, and items of the app's
  own (buttons or `content`) at the start or the end, on the kit's `Toolbar` with its "more" menu.
  "New row", "Save changes" / "Discard" and "Export" moved from the bar under the rows to the toolbar
  (the bar keeps the counts, the error summary and the pager); `columnChooserButton` setting,
  `showColumnChooser()`; the `gridPendingChanges` text went with the bar's old buttons. `clearFilters()`
  also clears the search text. `KeyedItems.searchInMemory`.
- `DataGrid` grouping. Column `groupIndex` (followed when a function), `groupable` (grid and
  column), `showWhenGrouped`, `autoExpandGroup`, `calculateGroupValue` (a function for rows in
  memory, a field for a server) and `groupCell`; settings `groupPanel`, `groupPanelDragging`,
  `groupPanelEmptyText`, `autoExpandAll`, `groupExpandMode` (`button` / `rowClick`, also per column),
  `remoteGrouping` (`auto` / `true` / `false`), `groupLoadPageSize`, `groupToggleKeys`,
  `groupArrowKeys`, `dragThreshold`, and the column features `groupable`, `showWhenGrouped`,
  `allowCollapsing`, `groupCount`, `groupMenu` (grid and column, the column wins), all live; column
  `groupCompare`; grid `groupCell`; export option `groups`. `grid.group` (read and assign),
  `groupBy(field, index?, dir?)`, `ungroup(field)`, `setGroupOrder(field, dir)`, `clearGrouping()`,
  `expandAll(level?)`, `collapseAll(level?)`, `expandGroup(key)`, `collapseGroup(key)`,
  `isGroupExpanded(key)`; `onRowExpanding` / `onRowExpanded` / `onRowCollapsing` / `onRowCollapsed`,
  `onGroupingChanging` / `onGroupingChanged` (user or code) and `onGroupDropping` (a header or chip
  dropped), the "before" ones cancellable. Group rows are pooled like data rows: "Column: value (count)" (a lookup's
  text, the column's format, "(empty)"), an arrow, moved in by level; a closed group is one row, in
  the virtual list and in pages alike. The grid is a `treegrid` while grouped (`aria-expanded`,
  `aria-level`, `aria-colspan`). Enter / Space open and close a group row, Right and Left open and
  close it and go in and out. The group panel (`groupPanel` toolbar item, at the start): headers
  dropped anywhere on the toolbar group (the bar is outlined while a header is dragged and filled
  under the pointer; a copy of the dragged header or chip follows the pointer, marked when a drop
  would group, move or ungroup; `dragGhost` turns it off), chips turn the order of their groups (click, Enter), move (drag, Shift +
  arrows) and ungroup (Delete, or dragged back onto the headers, where the column lands); the column
  menu has "Group by this column", "Ungroup", "Ungroup all". A grouped column leaves the columns and
  the sort; its header sorts its groups. Data: rows in memory and sources that load everything are
  grouped in memory; a source that loads by blocks over an adapter that groups is asked for the
  groups only and loads the rows of the open groups where the list looks; anything else gets every
  matching row grouped in memory. Filters, search, selection, editing (a saved row moves to its
  group), copy (a group row copies its text), the CSV export (a "Column: value" line per group) and
  the kept layout (`group`) work with it. Texts `gridGroup…` / `gridUngroup…` in en and tr; component
  tokens `datagrid.group-*`, `chip-*`, `panel-empty-color`, `drop-target`.
- `KeyedItems` (shared, batched key → item cache per source and value field); `DataItems.find`
  goes through it. `DropDown` and `ComboBox` ask for a value on no loaded page by their `valueField`
  when it is a field. `DropDown.open(search)` starts the search box with a text.
- Layout and windows: `Stack`, `Grid`, `DockPanel`, `Panel`, `GroupBox`, `SplitContainer`, `Tabs`,
  `Accordion`, `MxForm` (window and modal form, `show` / `showDialog`, move, resize, minimize,
  maximize, nested modals), `messageBox`, `confirm`.
- Commands: `Toolbar` (roving focus, overflow menu), `MenuBar`, `ContextMenu`; `MenuList` gained
  submenus, shortcuts and radio items.
- `DataGrid`: every behaviour is the developer's, today's value its default. New settings
  `tooltipDelay` (500), `extraRows` (4), `columnWidth` (140), `columnMinWidth` (48), `rowStatusWidth`
  (28), `selectionColumnWidth` (36), `resizeStep` (10), `resizeFineStep` (1), `pagerNeighbors` (1),
  `pagerNavigation` (`true`), `pagerInfo` (`true`), `headerFilterPageSize` (100), `headerFilterRows`
  (8), `exportPageSize` (1000), `trueTexts` / `falseTexts`, `editKeys` (`['Enter', 'F2']`),
  `clearKeys` (`['Delete']`), `editOnKeyPress` (`true`), `startEditAction` (`'dblClick'`); column
  fields `headerCell`, `editOnKeyPress`, `startEditAction`, `trueTexts`, `falseTexts` (a column's
  value wins); lookup fields `pageSize` (50), `filterSearchLimit` (1000), `parallelRequests` (6),
  `pasteSearchLimit` (50); prop `layoutStorage` (default `localStorage`). Events, the standard names,
  `…ing` cancelable: `onCellClick`, `onCellDblClick`, `onRowClick`, `onRowDblClick`, `onCellPrepared`,
  `onRowPrepared`, `onContentReady`, `onDataErrorOccurred`, `onEditingStart`, `onInitNewRow`,
  `onSaving` / `onSaved`, `onRowInserting` / `Inserted`, `onRowUpdating` / `Updated`, `onRowRemoving` /
  `Removed`, `onEditCanceling` / `Canceled`, `onFocusedCellChanging` / `Changed`,
  `onFocusedRowChanging` / `Changed`, `onKeyHandling` (`onKeyDown`, a DOM event name in
  JSX), `onOptionChanged`, `onExporting` / `onExported`, `onContextMenuPreparing` (the column menu's
  items, and a row menu on right click or Shift + F10 when items are added), `onToolbarPreparing`,
  `onSelectionChanging`, `onSortChanging` / `Changed`, `onFilterChanging` / `Changed`,
  `onPageChanging` / `Changed`, `onLayoutChanging`, `onSearchTextChanging`, `onCopying`, `onPasting`;
  every event also as `grid.onX(fn)`. State and methods: `status`, `loadError`, `failedBlocks`,
  `editingCell`, `saving`, `exporting`, `focusedRowIndex`, `focusedRowKey`, `getVisibleRows()`,
  `getRowElement()`, `getCellElement()`, `getKeyByRowIndex()`, `getRowIndexByKey()`, `byKey()`,
  `cellValue()`, `navigateToRow()`, `focusCell()`, `editCell()`, `editRow()`, `closeEditCell()`,
  `beginUpdate()` / `endUpdate()`, `repaint()`, `columnOption()`, `getCombinedFilter()`, `state()`.
  `OptionList` `extraRows` (6) and `typingDelay` (600); `KeyedItems` `parallelRequests` (6) and
  `pasteSearchLimit` (50).
- `DataGrid` summaries's `summary`. Prop and property `summary` (`totalItems`,
  `groupItems`, `calculateCustomSummary`, `recalculateWhileEditing`, `skipEmptyValues`, `texts`, each
  followed when a function); item fields `column`, `summaryType` (`sum`, `min`, `max`, `avg`, `count`,
  `custom`), `name`, `showInColumn`, `valueFormat` (`Intl` options or a function; default the column's
  format), `displayFormat` (`{0}`, `{1}`), `customizeText`, `alignment`, `cssClass`, `skipEmptyValues`,
  `visible`, and for group items `showInGroupFooter`, `alignByColumn`. Settings `totalSummary`,
  `groupSummary` (an item's `visible` wins), `totalSummaryTabStop`, `remoteSummary` (`auto` / `true` /
  `false`); `groupLoadPageSize` also paces every-row loads for summaries. `getTotalSummaryValue(name)`
  (by name, place, type, column or `type_column`), `getGroupSummaryValue(key, name)`, `summaryStatus`,
  `onSummaryChanged` (`{ total, editing }`). The row of totals sits under the rows in a sticky row group,
  moves sideways with the columns (sticky ones stay), stacks several items in a column, is a row of the
  ARIA model and a Tab stop of its own; its cells read as items that name their column ("Sum of Amount:
  1,234"). Group items show after the group row's count, under their columns in the group row, or in
  group footer rows (pooled like the other rows, reached by the arrows, in pages too). Totals of rows in
  memory are worked out in the data path; a source that loads pages or blocks asks its adapter
  (`DataSource.loadSummary`) or loads every matching row once (shared with grouping); a server that
  groups gets the group summaries with the groups, and group items only memory can work out group in
  memory. `rowType` `groupFooter` and `totalFooter` in the click and prepared events; `GroupCellContext`
  `summaryItems`. Export: group footers after their rows and the totals last in the CSV and
  `exportRows()`, group items on the group lines; option `summaries`. Texts `gridSummary…`,
  `gridSummarySeparator`, `gridTotalSummary` in en and tr.
- Feedback: `ProgressBar`, `Spinner` (with `Spinner.cover`), `Tooltip` / `addTooltip`, `Toast` /
  `toast` / `Toaster`.
- `Control` binds DOM events given programmatically (`new Button({ onclick })`); its private state getter is
  `controlState`, so a subclass may have a `state` field.
- Fixed: `Stack`, `Grid` and `DockPanel` overflowed the call stack when a child was added in their
  `ref`. `TreeView` reported a check again and again when `checkedKeys` was bound both ways with
  `onCheckChanged` writing the keys back; keys equal to the checked ones now change nothing. A tooltip
  shown for keyboard focus closed at once when focusing scrolled its field into view; it now follows
  the field while the page scrolls and closes only if the field is off the screen when scrolling ends.

### DataGrid PDF export and row drag and drop

- A new entry, `@motifx-community/ui/pdf`, with `exportDataGrid({ jsPDFDocument, component, … })`
  (`pdfExporter.exportDataGrid`): jsPDF is an optional peer dependency, the entry draws
  the grid's `exportSheet()` on the document with jsPDF's own calls (no table plugin): the header rows
  with bands merged over their columns, the data rows with the grid's texts and alignment, the group
  rows across the row, group footers, the totals; the grid's widths narrowed to the page; rows that do
  not fit go on to the next page under the header rows again; right to left from the right edge.
  Options: `topLeft`, `columnWidths`, `margin` (40 pt), `indent`, `repeatHeaders` (`true`),
  `selectedRowsOnly`, `loadPanel` (with Stop), `customizeCell({ gridCell, pdfCell })`,
  `customDrawCell({ doc, rect, gridCell, pdfCell, cancel })`, `onRowExporting({ rowCells, rowHeight })`;
  ours: `fitColumns` (`'shrink'` / `'fill'` / `'none'`), `wordWrapEnabled`, `fontSize`, `headers`,
  `groups`, `summaries`, `pageSize`, `onProgress`, `signal`. It resolves with where the table ends
  (`{ page, y }`). Types `PdfExportOptions`, `PdfCell`, `PdfCustomizeCellArgs`, `PdfCustomDrawCellArgs`,
  `PdfRowExportingArgs`, `PdfExportResult`, `PdfMargin`. `'pdf'` in `export.formats` puts “Export all
  data to PDF” in the toolbar's menu (`onExporting` with `format: 'pdf'`).
- An export given a signal that is already stopped, or stopped while rows in memory are collected,
  now rejects with the `AbortError` instead of going on.
- Row drag and drop (`rowDragging`): the `rowDragging` prop and the live
  `grid.rowDragging` — `allowReordering`, `allowDropInsideItem`, `dropFeedbackMode` (`'indicate'`: a
  line; `'push'`: the rows make room), `showDragIcons` (a drag icon column pinned to the start; off:
  the whole row), `handle`, `group` (drag between grids), `data`, `dragDirection`, `boundary`,
  `container`, `cursorOffset`, `dragTemplate`, `autoScroll` / `scrollSpeed` / `scrollSensitivity`;
  ours: `keyboard`, `moveUpKeys` / `moveDownKeys` (`Ctrl+Shift+ArrowUp` / `Down`), `columnWidth`. A
  copy of the row follows the pointer (`settings.dragGhost`, `dragThreshold`); the rows scroll near
  the edges, also over pooled rows of the virtual list. Handlers `onDragStart`, `onDragMove`,
  `onDragChange`, `onDragEnd` (cancelable, `GridRowDragEventArgs`) and `onReorder`, `onAdd`,
  `onRemove` (`GridRowDropEventArgs`, with `promise`), with `fromIndex`, `toIndex`, `itemData`,
  `itemKey`, `toItemData`, `dropInsideItem`, `fromComponent`, `toComponent`, `fromData`, `toData`.
  `moveRow(fromIndex, toIndex)`; Escape cancels a drag; moves are announced. Texts `gridDragColumn`,
  `gridDragRow`, `gridRowMoved`, `gridRowMovedTo`, `gridRowDroppedOnto`, `gridRowMoveFirst`,
  `gridRowMoveLast`, `gridRowDragCanceled` (en/tr); tokens `datagrid.drag-color`, `drag-radius`,
  `row-drag-opacity`, `row-drag-placeholder`, `row-drop-color`, `row-drop-width`,
  `row-drop-inside-width`, `row-ghost-radius`.
- Docs: “Export to PDF” on the Selection and export page; a new page “Row drag and drop”
  (`/datagrid/drag`: reorder in memory, on a server with an order field, between two grids);
  `e2e/checks/43-datagrid-pdf-drag.mjs`.

### DataGrid infinite scrolling and virtual columns

- Infinite scrolling (`scrolling.mode: 'infinite'`): `mode: 'infinite'` next to
  `'virtual'` and `'paged'`. The rows show part by part (`pageSize` for rows in memory, the block size
  of a source that loads by blocks), the next part loading as the view nears the end; the scroll bar
  grows with the rows that came, and the rows stay pooled and in the source's block cache. No total is
  needed: over a source with `count: false` a part that comes back short ends the rows. While a part
  loads a “Loading more rows…” mark shows over the last rows, with Retry when it fails (the bottom
  bar does with the mark off; Retry asks `onMoreRowsLoading` first); the pager is hidden; Ctrl+End goes
  to the last row shown and loads the next part; a sort, filter, search or grouping starts again from
  the first part. Grouped rows, details, the selection, the row in edit and the focused row keep
  working; “select all” and the export take every row. Settings `loadMoreDistance` (`0`),
  `preloadEnabled` (`false`; in virtual mode it loads a part on each side of the view),
  `loadMoreIndicator` (`true`). `loadMore()`, `loadingMore`, `endReached`,
  `onMoreRowsLoading` (cancelable, `{ skip, take }`) and `onMoreRowsLoaded` (`{ skip, count, ended }`);
  in infinite mode `pageIndex()` is the last part shown and `pageIndex(n)` loads up to it, `pageCount`
  counts the parts, `totalCount()` is −1 until the end is known, `aria-rowcount` −1 too. Texts
  `gridLoadingMore`, `gridLoadMoreFailed`, `gridRecordsLoaded` (en/tr); tokens `datagrid.more-gap`,
  `more-padding-block`, `more-padding-inline`, `more-offset`, `more-radius`, `more-color`,
  `more-danger-color`, `more-background`, `more-shadow`.
- Virtual columns (`columnRenderingMode: 'virtual'`): `settings.columnRenderingMode`
  (`'standard'`) and a column's own `columnRenderingMode`, which wins. Only the scrolling columns in
  view and `extraColumns` (`2`) on each side get cells, in the header, the filter row, the rows, the
  group rows' items under their columns, the group footers and the totals; pinned columns, the active
  column, the column in edit and the columns that stay `'standard'` always do. Cells keep their track
  (the per-grid sheet places them by number), `aria-colindex` and `aria-colcount` stay the real ones; a
  band header spans its columns drawn only and keeps its real `aria-colindex` / `aria-colspan`.
  Resizing, moving (over columns without cells too), pinning and “Fit all columns” work as before; the
  keyboard moves into a column without cells, which gets them and scrolls into view; CSV, Excel and
  PDF write every column. `renderAsync` (`'auto'`), `columnRenderingThreshold` (`300` ms) and
  `columnRenderingDelay` (`300` ms) decide whether new columns are drawn as the rows scroll or once the
  scrolling stops. Measured in Chrome on 200 columns × 100,000 rows: 4,776 cells in the page before,
  154 after (206 at most while scrolling sideways); scrolling down 26–27 fps before, 48–51 after;
  sideways about 60 fps both ways.
- The band header rows keep every band and the pieces over pinned columns on one line (a piece over a
  pinned column could fall to a line of its own, with no height).
- Docs: a new page “Scrolling” (`/datagrid/scrolling`: the modes, infinite scrolling over a slow
  server without a count, rows in memory grouped part by part, 200 virtual columns);
  `e2e/checks/44-datagrid-infinite-columns.mjs`.

### DataGrid band headers and adaptive columns

- Bands (band columns): a `GridBand` in `columns` (`title`, `columns` — columns and
  bands to any depth —, `name`, `align`, `sticky`, `hidden`, `movable`, `hideable`, `pinnable`,
  `menu`, `headerCell`), or given flat with `isBand` and a column's `ownerBand` (a band's `name` or
  place). The header becomes a row per level of bands over the titles, each band's header over its
  columns (`columnheader` with the `aria-colindex` of its first column and `aria-colspan`; the band
  rows count in `aria-rowindex` / `aria-rowcount`). A column moves only inside its band (dragging,
  “Move”, `visibleIndex`), a band among its neighbours with all its columns; a band is pinned, hidden
  and moved as a whole (pinning a column in a band pins its band); a band header does not sort.
  Hiding all its columns hides a band. A band's menu (its button, Alt+Down): pin, move, hide, the
  column chooser, reset. Up from a column's header goes to its band's, Down back, Left / Right along
  the bands of a row. With bands the column chooser is a `TreeView` with check boxes. The layout
  keeps `bands` (each band's hidden state and side; its place comes from its columns) and puts a band
  torn apart by a layout back together. `columnOption` and `columnSettings` take a band's name;
  `addColumn` takes a band, or a column with `ownerBand`. CSV writes a line per band level above the
  titles; `exportSheet()` gives the band rows as header rows and `merges` (the cells a band, or a
  column down the band rows, spans). Setting `bandAlign` (`'center'`). Text `gridHideBand`, token
  `datagrid.band-line-color`. Over a pinned column no band covers, an empty piece stays with the
  column so the band rows scroll under it. Excel: the sheet carries the merges, the writer does not
  apply them yet.
- Adaptive columns: `settings.columnHidingEnabled` and a column's `hidingPriority` (Bind). While the
  grid is narrower than its columns, they hide (the last one first; given a priority on any column,
  only those, the lowest first; pinned and grouped columns never), worked out from the widths kept
  and the viewport's width only, again on every resize. A “…” column at the end of the scrolling
  columns opens a row's adaptive detail under the row (one at a time), before the row's master-detail:
  the hidden columns' titles and values in the edit form's `FormLayout`, editors where the row can be
  edited in its cells (they write into the row's draft; `'cell'` mode saves each). The detail rides on
  the master-detail rows (measured, `aria-owns`, Tab in and out). `adaptiveDetail` (`colCount`,
  `minColWidth`, `labelMode`, `editors`, `expandOnEdit`, `columnWidth`, `toggleKeys`; live through
  `grid.adaptiveDetail`), `onAdaptiveDetailRowPreparing` (`formOptions`),
  `onAdaptiveDetailRowExpanding/Expanded/Collapsing/Collapsed`, `expandAdaptiveDetailRow(key)`,
  `collapseAdaptiveDetailRow()`, `isAdaptiveDetailRowExpanded(key)`, `adaptiveHiddenColumns`;
  `getVisibleRows()` lists it as `rowType: 'detailAdaptive'`. Editing a row in `'row'` mode opens
  its detail and leaving the row closes it (`expandOnEdit`). Hidden columns still count as shown:
  `getVisibleColumns()`, the column chooser, copying and the export have them. Texts `gridAdaptive`,
  `gridAdaptiveOf`; tokens `datagrid.adaptive-*`.
- The per-grid column stylesheet now targets the cells of the grid's rows only, so the fields of an
  edit form inside the grid no longer pick up the rules of hidden columns.
- Docs: a new page “Bands and adaptive columns” (`/datagrid/bands`); `e2e/checks/42-datagrid-bands-adaptive.mjs`.
- Excel export merges a band's header over its columns and a column's header down the band rows (`mergeHeaders`, default `true`).

### FilterBuilder, the DataGrid filter panel and the filter value

- `FilterBuilder` (`src/components/filterbuilder/`): a tree of groups (`and`, `or`, `notAnd`,
  `notOr`) and conditions (field, operation, value) whose `value` is the data layer's
  `data.FilterExpression`, two-way with `x-model`; a condition without its value stays out of it.
  `fields` (`dataField`, `caption`, `dataType`, `format`, `lookup`, `filterOperations`,
  `defaultOperation`, `editor`, `editorOptions`, `customizeText`, `trueText` / `falseText`; Bind
  fields), `customOperations` (`name`, `caption`, `dataTypes`, `hasValue`, `editor`,
  `customizeText`, `calculateFilterExpression`, `readFilterExpression`), `groupOperations`,
  `maxGroupLevel`, `allowHierarchicalFields` (dotted fields as submenus), `texts`, `locale`, `label`,
  `size`, `addKeys` (`Insert`), `removeKeys` (`Delete`). Operations are the data layer's (`in` /
  `notin` read the standard `anyof` / `noneof`); per type as the (`defaultOperations()`).
  Values are edited in place with the kit's TextBox, NumberBox, DateBox, DropDown (yes/no, lookups),
  TagBox (`in` / `notin`), two boxes for `between`, none for `isblank` / `isnotblank`.
- Every change is a method and asks first: `addCondition`, `addGroup`, `removeItem`, `setField`,
  `setOperation`, `setConditionValue`, `setGroupOperation`, `clear`, `openEditor` / `closeEditor`,
  `focusItem`; `onItemAdding/Added`, `onItemRemoving/Removed`, `onItemChanging/Changed` (cancelable,
  `e.value` changeable), `onValueChanged`, `onEditorPreparing` (`options`, an `editor` of your own, or
  `cancel`) / `onEditorPrepared`. `filterText` (property) and the `filterText(value, options)`
  function write a filter as `[City] Equals 'Ankara' And [Amount] Is greater than '100'`;
  `FilterBuilderModel` is the logic without the view.
- Keyboard and ARIA: a `treegrid` (rows with `aria-level`, `aria-posinset`, `aria-setsize`, a kit
  Button per `gridcell`, named “Field: City”, “Operation: Equals”…), one Tab stop with roving focus;
  arrows, Home / End, Ctrl + Home / End, Alt + Down opens a menu on its chosen item, F2 / Enter the
  value editor (Enter keeps, Escape gives up, Tab keeps and goes on, from “from” to “to” first).
  Texts `filterBuilder…` / `filterOp…` (en, tr). Tokens `filterbuilder.*`
  (`tokens/component/filterbuilder.tokens.json`): the rows indent per level with a line along each group.
- DataGrid: `settings.filterPanel` (a panel under the rows: the check box, the filter's text that
  opens the builder, “Create Filter”, “Clear”), `settings.filterSyncEnabled` (`'auto'`: while the
  panel shows; the filter row and header filters are part of the filter value both ways, conditions
  they cannot show stay in it), the column feature `filterBuilder` (default `true`), the props and
  properties `filterValue` and `filterEnabled` (Bind, followed), `filterPanelText`, `filterBuilder`
  (the builder's props, live) and `filterBuilderPopup` (the `MxForm` window: `title`, `showTitle`,
  `width`, `height`, `resizable`, `movable`, `showCloseButton`, `showMaximize`, `fullScreen`), the
  methods `openFilterBuilder()`, `closeFilterBuilder(apply?)`, `clearFilterValue()`, the property
  `filterText`, the events `onFilterBuilderOpening/Opened/Closing/Closed`; `onFilterChanging` /
  `onFilterChanged` carry `filterValue` and `filterEnabled` (and the previous ones) and run for the
  panel and the builder too. A date condition chosen as a day stays a day in the filter value and
  goes to the data source by the day. The kept layout and `state()` keep `filterValue` and
  `filterEnabled`. `clearFilters()` takes the filter value away too. Texts `gridFilterPanel…`,
  `gridFilterBuilderTitle`; tokens `datagrid.filter-panel-*`, `datagrid.filter-text-*`,
  `datagrid.filter-icon-size`, `datagrid.filter-builder-buttons-gap`.
- Docs: a FilterBuilder page (Data group) and “Filter panel and builder” on DataGrid: Filtering
  (the 100,000-row server grid of “Filters” moved there, with the panel); `e2e/checks/41-filterbuilder.mjs`.

### DataGrid pager, columns at run time, header filter ranges and entries

- The pager is a part of its own (`nav`, named by `pagerLabel` or “Pages: <grid>”): the page sizes
  (`pageSizeSelector`, default `false`; `allowedPageSizes`, numbers and `'all'`, default `'auto'`:
  half, once and twice the page size), the text (`pagerInfo`; `pagerInfoText` with `{0}` / `{page}`,
  `{1}` / `{count}`, `{2}` / `{total}`; the default `gridPageOf` now reads “Page 3 of 12 (250
  items)”), the steps (`pagerNavigation`) and the pages (`pagerNeighbors`, each named “Page 3”, the
  current one `aria-current="page"`). `pagerDisplayMode`: `'full'` (page buttons, the sizes as
  pressed-state buttons), `'compact'` (a page number box and a drop-down of the sizes, the text
  hidden), `'adaptive'` (default: full while it fits in the bar, measured on resize). `pager: 'auto'`
  shows it only while there is more than one page (default stays `true`). The pager's buttons keep
  their element while they stay, so focus stays on a pressed page button.
- Page size: `pageSize(n?)` (0: every row on one page), `pageIndex(n?)`, `totalCount()`;
  `onPageSizeChanging` (cancelable) / `onPageSizeChanged` (`{ pageSize, previous }`); the grid goes
  back to the first page (`onPageChanged` tells it). A source that loads by page gets the new size
  through the data layer's `DataSource.setPageSize`; a source of blocks pages by ranges. The size the
  user chose is kept with the layout (`layoutKey`) and in `state()` (`pageSize`); a new `pageSize`
  prop wins over it. `pageKeys` (default `'page'`): PageUp / PageDown turn the page in paged mode
  (`'rows'`: a screen of rows, as before).
- Columns at run time: `addColumn(column, index?)` (what the kept layout says of a column added later
  applies), `deleteColumn(field)` (its sort, grouping and filter go with it, without `…Changing`
  events), `columnCount()`, `getVisibleColumns()`. `columnOption(field, name, value)` now writes any
  field of the definition too (`title` follows where it shows; anything else makes the column's cells
  again in every row, the header, the filter row, the group rows and footers and the totals, its
  layout, sort and filter kept; a field the rows are read by — `type`, `value`, `lookup` … — queries
  them again), plus `hidden`, `flex`, `filterValues`, `filterType`; `columnOption(field, options)`
  sets several. `onOptionChanged` tells each, and `name: 'columns'` with the fields for a column added
  or taken out. Rows in memory compare a column's type from its definition on every query.
- Header filter: a column's `headerFilterInterval` (`Bind`) groups its values — a number column in
  ranges of that size (“0 – 100”, several sizes a tree), a date column in a tree of years → quarters
  or months → days → hours → minutes → seconds down to the part it names; dates are a tree by default
  (`headerFilterDateInterval`, default `'day'`; `null` lists the dates). The tree is the kit's
  `TreeView` with check boxes and a “Select all” `CheckBox`; a node is kept as its path (`2026`,
  `'2026/3'`, `'2026/3/15'`) and filters with `>=` its start and `<` its end, on a
  server too. Counts are worked out in the browser from the distinct values (memory, an adapter that
  groups, or `loadValues`). `headerFilterItems`: entries of its own, `{ text, value }` (a value may be
  a filter expression), or a function of `{ column, filter, signal, values() }`. `filterValues` and
  `filterType` (`'include'` / `'exclude'`, both `Bind`) on the column, `filterType` in `grid.filters`;
  in the list, choosing every value and then taking some away leaves those out.
- Texts (en, tr): `gridPage`, `gridPageCount`, `gridPageNumber`, `gridPageButton`, `gridPageSize`,
  `gridPageSizeAll`, `gridValueRange`, `gridQuarter`; `gridPageOf` gained `{total}`. Tokens
  `datagrid.page-number-width`, `page-size-width`, `values-row-height`.
- Docs: “Pager” (Overview), “Columns at run time” (Layout and events), “Ranges, dates and entries”
  (Filtering), the settings, events, columns and methods tables. Tests: 23 new in the datagrid
  (pager, runtime columns, intervals); `e2e/checks/40-datagrid-pager-columns.mjs`.

### DataGrid selection look, menu tones, deletions in one save

- Selected rows wear the design language's selection look, as the lists and the tree do: tokens
  `datagrid.selected` (`color.selection.bg`, was `color.accent.subtle`), new `selected-text`
  (`color.selection.fg`), `selected-border` (`color.selection.border`), `selected-border-width`
  (`selection.border-width`), `selected-effect` (`effect.selection`), `indicator-width`,
  `indicator-length`, `indicator-radius` (`indicator.*`) and `indicator-color`
  (`color.selection.indicator`). The fill is the row's background, the frame and the effect are
  drawn over the cells (sticky ones too) and the bar at the start where the language has one (Fluent);
  none of it takes room. Hover and the active row's tint lie over the fill, the focus ring on top; on
  a selected row the fill stands for the stripe and the new-row tint.
- `datagrid.ghost-shadow` and `datagrid.export-shadow` are `{elevation.popup}` (were `{shadow.8}`).
- `MenuItem.tone` (`Bind<'standard' | 'accent' | 'success' | 'caution' | 'danger'>`): `MenuList`
  writes `data-tone` on the item (none for `standard`) and follows a function. The grid gives each
  action's `tone` to its items in the row's "more" menu, the context menu and the bars' "Actions" menu.
- `deleteRows(rows)`: several rows in one save, asked once. The ready `remove` on several rows
  (bars, context menu) uses it, through the data layer's `ChangeTracker.removeRows`: in `wait` and
  `background` one save, one request when the adapter saves in batches; `batch` marks them as before.
- Docs: the selection look (Selection), `tone` and the one save (Row actions), `deleteRows` (API).
  `e2e/checks/36-datagrid-bar-actions.mjs` checks that the Delete item carries `data-tone="danger"`.
- `Toolbar`: a button that moves into the "more" menu keeps its `tone` on the menu item.

### DataGrid master-detail rows

- `masterDetail` (each field a `Bind`, live through `grid.masterDetail`): `enabled` (the expand
  column, after the status and check box columns, pinned like them), `template(ctx)` (what a row's
  details hold: a component, an element or a text; `ctx` has `row`, `rowIndex`, `key`, `grid`,
  `collapse()`), `autoExpandAll`, `canExpand` (a value or a function of the row), `keepDetails`
  (default `true`: a closed row keeps its content), `keepLimit` (default `100` details kept out of
  view), `height` (a value or a function of the row; default the content's), `estimatedHeight`
  (default `200`), `columnWidth` (default `36`), `toggleKeys` (default `['Enter', ' ']`), `arrowKeys`
  (default `true`). Changing `enabled`, `autoExpandAll` or `template` opens or closes every row again.
- A row's details are a row of their own under it, one cell across the grid that stays in place while
  the columns scroll sideways. They are not pooled: made the first time they show, kept while the row
  is open (parked out of view, laid out but not drawn), disposed when the row leaves the data, past
  `keepLimit`, on closing without `keepDetails`, or with the grid. Their height is measured (a
  `ResizeObserver`, so a tab or a nested grid that changes size moves the rows after it) and fed to the
  scroll geometry (`ExtraHeights`, two Fenwick trees), so the scroll bar, `reveal` and moving to a row
  stay right in the virtual list and on a page; the pooled rows keep their path.
- Methods `expandRow(key)`, `collapseRow(key)`, `isRowExpanded(key)` (reactive), `expandAllRows()`,
  `collapseAllRows()`. The row events are the groups' ones, now with `kind: 'group' | 'detail'` (and
  `row` for details): `onRowExpanding` / `onRowCollapsing` (cancellable) and `onRowExpanded` /
  `onRowCollapsed`, from the user and programmatically. `onRowPrepared` with `rowType: 'detail'`,
  `getVisibleRows()` lists the details after their row. `GridRowExpandingEventArgs` and
  `GridRowExpandedEventArgs` are unions by `kind`: a handler that reads a group's `key` narrows first.
- Keyboard and ARIA: Enter / Space and Right / Left on the expand cell, Tab into the row's details,
  Escape or Shift+Tab back to the row, Tab out of the grid from their last stop; with details on the
  screen Tab never lands in another row's details. The arrow is a button with `aria-expanded` and
  `aria-controls`; grouped (a treegrid) the row says `aria-expanded` too. The details come right after
  their row in `aria-owns`, count in `aria-rowindex` / `aria-rowcount`, and are named “Details of row
  3”. Clicks, keys, focus, paste and tooltips inside the details are left to their content.
- Texts `gridDetails`, `gridDetailsOf` (en, tr); tokens `datagrid.expand-color`, `expand-radius`,
  `detail-padding`, `detail-background`. Docs: “Master-detail” page (`/datagrid/master-detail`).
  `e2e/checks/39-datagrid-master-detail.mjs`.

### DataGrid edit forms, popups and validation rules

- `settings.editMode: 'row' | 'cell' | 'batch' | 'form' | 'popup'` (default `'row'`, live): how a
  row is edited and when it is handed to saving. `saveMode` still says how a row handed over is
  sent. `'row'` is what the grid did before (in the cells, on leaving the row); `'cell'` saves an
  existing row as each of its cells is left (a new row on leaving it); `'batch'` sets the save mode
  to `'batch'` (the same as `saveMode: 'batch'` with `'row'`), and switching to or from it starts
  again with the data, like `saveMode`.
- `'form'`: the row opens as a form in its place, across the grid's width — the kit's `FormLayout`
  with a field per column, each the editor its cell gets (by type, a lookup's, the column's own
  `editor`), framed and labelled, read-only where the user cannot fill it, with the messages of the
  checks on the fields and the row's own message above them. The rows after it move down by its
  height, in the virtual list and on a page. Save (or Enter in a one-line field) saves the row as the
  save mode says, Cancel (or Escape) gives it up; focus goes into the form and back to the row. A
  field whose value changed through another (`setCellValue`) is made again. Typing on a cell does
  not open it; Enter, F2, the start-edit click, the `edit` action, `editRow()` and `addRow()` do.
  Editing another row, a new row, sorting, filtering, paging and `refresh()` give the form up, as
  the standard does.
- `'popup'`: the same form in the kit's `MxForm` as a modal window, for existing and new rows:
  Save and Cancel in its footer (Enter and Escape press them), the close button cancels, focus stays
  inside and comes back to the row.
- `form` prop / `grid.form` (live): `items` (field names or kit `FormItem`s — a column's field gets
  its editor; groups, buttons and templates are the form's own), `colCount` (default 2),
  `minColWidth`, `labelMode`. `popup` prop / `grid.popup` (live): `title`, `showTitle`, `width`,
  `height`, `resizable`, `movable`, `showCloseButton`, `showMaximize`, `fullScreen`. Column
  `formItem`: `visible`, `colSpan`, `label`, `helpText`, `editorOptions`, `order`. `onOptionChanged`
  tells `form.*` and `popup.*`.
- Column `validationRules`, the standard set: `required` (`trim`), `numeric`, `range`, `stringLength`
  (`trim`), `pattern`, `email`, `compare` (`comparisonTarget(row)`, `comparisonType`), `custom` and
  `async` (`validationCallback({ value, row, column, rule })`), each with `message`,
  `ignoreEmptyValue` (defaults) and, where the standard has it, `reevaluate` (on for
  `async`). Checked with the kit's `checkRules` as a value is written and before the row is saved,
  after `required` and `validate` (which keep working); `async` rules run last and together, the row
  waits for them (its cell busy) and a value is not checked twice. Batch `saveChanges()` checks every
  row first. Messages in the cells, the form and the window.
- `onRowValidating` (`{ key, row, isNew, changed, errors, isValid, errorText, cancel }`) after the
  cells, once per check of the row: add or take out messages, or say no with `errorText`.
  `onEditorPrepared` (`{ field, row, isNew, editor, element, place: 'cell' | 'form' }`).
  `onEditingStart` comes for the form too (`field` `''`); `onEditorPreparing` for every form field
  (`cancel` leaves it out).
- `settings.confirmDelete` (default `true`): `deleteRow()` and the ready `remove`
  ask with the kit's `confirm()` first, once for all the rows an action deletes; not in batch mode.
  `settings.selectTextOnEditStart` (default `true`, what the grid did): off, the caret goes to the end.
- Methods: `editRow(i)` opens the form in the form modes, `editRowByKey(key)`, `saveEditData()`,
  `cancelEditData()`; `closeEditCell()` keeps the form's values. Texts in en and tr:
  `gridConfirmDelete`, `gridConfirmDeleteRows`, `gridConfirmDeleteTitle`, `gridEditRowTitle`,
  `gridNewRowTitle`, `gridRowInvalid`. Tokens: `datagrid.form-padding`, `form-gap`,
  `form-background`, `form-message-color`, `form-label-color`, `form-label-font-size`.
- Docs: a new page "Edit forms and popups" (`/datagrid/forms`: the form with groups and an edit-mode
  switch, the window, the rules with an async one) with the tables of modes, settings, form and popup
  options, rules, events and methods; rows in the API and layout pages; a browser check
  `e2e/checks/38-datagrid-forms.mjs`.

### DataGrid actions in the bars

- Row actions can show in the toolbar (`actionsLocation: 'toolbar'`, the new `rowActions` toolbar
  item, at the start, placed through `toolbar.items` like the others) or at the start of the bottom
  bar (`'bottom'`, on a kit `Toolbar` of its own) for the rows they act on: the selected rows, or the
  active row without selection (`actionsTarget: 'selection' | 'focused' | 'auto'`). Default
  `'row'`, as before; an action's `location` wins, and the actions column shows only while an action
  sits in the row. No target: nothing shows. One row: its own actions, as the row would show them.
  Several rows: the actions every row has (same `id`, visible for each), disabled while disabled for
  one of them (`actionsMultipleEnabled: 'any'`: enabled for any, and run on those), with the count
  after the text ("Print (3)", `actionsShowCount`), named "Print, 3 rows" and described by what the
  bar acts on ("Actions for 3 selected rows"), which is announced when it changes.
- Running on several rows: `onclickMany(rows, e)` once, else `onclick` for each row in turn, a
  promise waited for; a throw, a rejection or a promise of `false` counts the row as failed and does
  not stop the others unless `actionsStopOnError` (or the action's `stopOnError`). While it waits the
  export load panel shows the progress and a Stop button (`actionsProgress`, `actionsStopButton`,
  `grid.stopAction()`); the outcome is announced ("Print: 2 of 3 done, 1 failed"). `multiple: false`
  keeps an action to one row (the ready `edit`). The ready `remove` marks every row in batch mode and
  sends each in the other modes.
- After "select all" over a server (rows not loaded) only actions with `onclickSelection(selection,
  e)` show; they get the selection state of `grid.selection`.
- A row's actions are in its context menu (right click, Shift+F10 / the context menu key), wherever
  they show: inside a selection of several rows the common ones, with the count, for all of them;
  right click makes the row the active one. `actionsContextMenu` and an action's `contextMenu` turn
  it off; `onContextMenuPreparing` gets them in `e.items`; an empty menu does not open.
- `actionsDisplay: 'menu'`: a row shows only its "more" button, every action in its menu, and the
  column is as wide as that button (unless an action is a button always); the bars show one
  "Actions" menu button. An action's `menu: 'auto' | 'always' | 'never'` wins. The row's "more"
  button is named "More actions for row N".
- New: `onActionRunning` (cancelable: `{ action, rows, selection, location }`), `onActionRan`
  (`{ action, rows, location, done, failed, canceled, errors }`), `grid.runAction(id, rows?)`,
  `grid.actionTargets`, `grid.barActions`, `grid.stopAction()`. A press in a row runs through the same
  events. `GridAction.onclick` is optional now and may return a promise; new fields `location`,
  `menu`, `multiple`, `multipleEnabled`, `stopOnError`, `showCount`, `contextMenu`, `beginGroup`,
  `onclickMany`, `onclickSelection`. Texts in en and tr (`gridActionCount`, `gridActionCountLabel`,
  `gridActionsForRow`, `gridActionsForSelectedRow`, `gridActionsForSelectedRows`, `gridActionRunning`,
  `gridActionProgress`, `gridActionStop`, `gridActionDone`, `gridActionPartly`, `gridActionFailed`,
  `gridActionStopped`, `gridMoreActionsForRow`).
- Docs: "Row actions" has a new example (location switch, menu only, Approve with `onclickMany`,
  Print row by row, Delete) and tables of the settings, action fields, events and members; a browser
  check `e2e/checks/36-datagrid-bar-actions.mjs`.

### DataGrid Excel export

- New entry `@motifx-community/ui/excel`: `exportDataGrid({ component, worksheet, … })` writes a
  `DataGrid` to an ExcelJS worksheet's `excelExporter.exportDataGrid`; ExcelJS is an
  optional peer dependency the app brings, and apps that do not import the entry never load it. It
  resolves with the cells written (`{ from, to }`). Options `topLeftCell` (`{ row, column }` or
  `'B2'`), `customizeCell({ gridCell, excelCell })`, `autoFilterEnabled`, `keepColumnWidths`,
  `selectedRowsOnly`, `loadPanel`, `encodeExecutableContent`, and `headers`, `frozenHeader`, `groups`,
  `outline`, `summaries`, `numberFormats`, `booleanText`, `pageSize`, `onProgress`, `signal`. Also
  `excelNumberFormat` and `excelDateFormat` (an `Intl` format as an Excel number format).
- The sheet: a frozen header row, the rows in the grid's order with its filter, search and grouping
  (every matching row, a server's in parts), group rows ("Column: value" with their summary items,
  aligned ones under their columns) with outline levels, group footers and the totals (several items
  of a column a row each). Numbers stay numbers with a number format made from the column's `Intl`
  format, dates stay dates, yes/no cells are `TRUE` / `FALSE`, lookup and list cells and columns with a
  `format` function hold their texts; widths follow the grid.
- Column `format` also takes `Intl` options for number and date columns (shown by the grid, and the
  number format in Excel).
- `export` prop and live `grid.export` (`formats`, default `['csv']`; `allowExportSelectedData`;
  `texts`: `exportTo`, `exportAll`, `exportSelectedRows`, `formats`): the toolbar's export button
  offers a command per format, and "Export selected rows" for each, as a menu when there is more than
  one. `csv` is written by the grid as before; other formats raise `onExporting` with `format`,
  `component` and `selectedRowsOnly`, where the app writes the file. `exportTo(format, options)`,
  `exportSheet(options, write)` (the rows as a sheet of typed cells for any writer; `onExported`
  follows with its `format`), `cancelExport()`; types `GridSheet`, `GridSheetRow`, `GridSheetCell`,
  `GridSheetColumn`, `GridExportCell`, `GridSheetOptions`, `GridExportSettings`, `GridExportTexts`,
  `GridLoadPanel`.
- A load panel over the rows while an export runs, with its progress and a button that stops it
  (`loadPanel`; on for `exportDataGrid`, off for `exportCsv` / `exportRows`). A stopped export rejects
  with the `AbortError`. Texts `gridExportAll`, `gridExportSelectedRows`, `gridExportProgress`,
  `gridExportCancel`, `gridExportCanceled`, `gridFormatXlsx`, `gridFormatCsv`, `gridFormatPdf` in en
  and tr. ExcelJS 4.4 as a dev dependency for the tests and the docs.

### DropDown, ComboBox, Autocomplete, Lookup

- `DropDown`: pick one item (APG select-only combobox); `items` (plain values, `DropDownItem`s or any
  shape through `textField` / `valueField` / `iconField` / `groupField` / `enabledField`) or a
  `dataSource` of `@motifx-community/data` (searched on the server, a value on no loaded page found
  by key); `searchEnabled` (a TextBox in the list), `searchMode`, `searchDelay`, `clearButton`,
  `itemTemplate`, `fieldTemplate`, `matchWidth`, groups, type-ahead, long lists drawn in view only.
- `ComboBox`: a text field whose list follows the text (APG combobox, list autocomplete); items in
  memory or a data source; `minSearchLength`, `searchDelay`, `acceptCustomValue`, `autoHighlight`,
  `showDropDownButton`. `Autocomplete`: the value is the text.
- `Lookup`: a drop-down with a table-like list (`columns` with captions, widths, alignment), a search
  box on by default, for data sources.
- Shared parts: `OptionList` (`role="listbox"`, items or an `ItemSource` that loads while scrolled,
  windowing with spacer rows, `handleKey`, `typeAhead`), `DataItems` (an array or a `DataSource`
  behind one interface), `readItemField`, `functionValue` (a function prop with parameters is the
  value, one without is a getter). `@motifx-community/data` is a peer dependency.

### Calendar, DateBox

- `Calendar`: the APG date grid with year and decade views; `min`, `max`, `disabledDates`, `locale`
  (names and first day of the week from `Intl`), `firstDayOfWeek`, `showWeekNumbers` (ISO),
  `showOtherMonths`, `showTodayButton`, `currentView`, `minView` (pick a month or a year).
- `DateBox`: `type` date / time / datetime typed through a mask in the locale's order
  (`datePatternOf`), a calendar and a list of times (`timeStep`, `showSeconds`) on a popup,
  `displayFormat` while not edited, `min` / `max` / `disabledDates` checked, an unfinished text
  reported (`unfinished`, `invalidDate`).

### FormLayout

- `FormLayout`: the fields of a data object on a grid (`columns`, `minColumnWidth`), each with an
  editor by name or by the type of its value (`FormLayout.editors` can be extended), bound both ways;
  groups with captions, `colSpan`, `visible`, buttons (`submit`), templates; one validation group;
  `onValidSubmit` / `onInvalidSubmit`.

### Field

- A stored `null` stays `null` (a nullable value round-trips). A field checked when it is left waits
  for a press in progress to end, so an error line appearing cannot move a button away from the
  pointer. The clear button is shared (`showClearButton`). `Popup` placements on every side
  (`top`, `start`, `end-start` …) and a closed popup stays hidden whatever its content's display.

### docs app

- The docs site is one MotifJS app: `Application` + router (history mode), `DocsLayout` with a
  `RouterView`, pages loaded when first opened, `SiteSettings` and `PageOutline` services (each
  `Section` adds itself to the outline), the side-menu search is a `TextBox`.
- Every example is its own file (`pages/<id>/examples/`), complete with imports and state; the page
  runs it and "Show code" shows its exact source, a tab per file, with a Copy button. The content
  column grows with wide windows. The browser checks fail on any MotifJS console warning.

### design system

- The look comes from `@motifx-community/design-system` (a peer dependency): its primitive,
  semantic and density tokens, the three themes (`[data-theme]`, `prefers-color-scheme` by
  default), `[data-density="compact"]`, the fonts, the reset, the typography ramp, the focus ring
  and the reduced-motion / reduced-transparency / forced-colors overrides. `styles.css` imports
  the design system's stylesheet first. This package defines no color, size, font or motion value
  of its own and never redefines a design-system token.
- Component tokens (`button.*`, `form.*`, `groupbox.*`, `split.*`): DTCG 2025.10 JSON in
  `tokens/component/`, one fine-tuning knob per component, each referencing a design-system token
  (or a literal size only that component has). Built with Style Dictionary against the design
  system's source — a reference to a token that does not exist, or a `$type` mismatch, fails the
  build — and written as `--mx-<component>-*` inside `@layer mx.components`, after the design
  system's layers. Title bars read `color.bg.bar` and `bar.height` (density-aware), the form
  footer `color.bg.layer`, the close button's hover the danger colors.
- `./tokens`: `cssVar` / `cssProperty` over the design system's token names plus the component
  token names (`TokenName`), and the `componentTokens` map.
- Tests check that the generated files match the source, that every kit CSS file sits in
  `@layer mx.components` and that every `var(--mx-…)` it uses is a design-system or component
  token; `npm run lint:css` runs the design system's shared stylelint config.

### components

- `Control`: the base of every control. `text`, `enabled` (alias `disabled`), `visible`,
  `tabStop` and `tabIndex` work the same as props (value or getter) and as properties set from
  code; a value set in code replaces a bound getter; every property is reactive to read.
  `enabled` is the control's own value (like the HTML attribute), `isEnabled` whether it can be
  used now (like CSS `:enabled`). `enabled = false` disables the whole subtree (native
  `disabled`, otherwise `tabindex="-1"` + `aria-disabled`, pointer input swallowed), restores it
  exactly, nests, follows content added later, and leaves windows opened inside usable. Hiding or
  disabling the focused part moves focus on instead of dropping it to `<body>`. `focus()`,
  `canFocus`, `focused`, `focusWithin`, `parentControl`, `onAccessKey()`, `addShortcut()`.
  Layout props on every control: `dock`, `left` / `top` / `right` / `bottom`, `width` /
  `height`, `row` / `column` / `rowSpan` / `columnSpan` (1-based, as CSS grid lines). Subclass
  API: `applyProperty` / `peekProperty`, `observeProperty`, `getProperty` / `setProperty` /
  `bindProperty`, `focusElement`, `hasModel` / `writeModel` (two-way `x-model`), `strings`.
  Untouched properties cost nothing; only getter props create effects; state is kept off class
  fields so `ref` callbacks (called by core before fields exist) stick.
- `FocusContainer`: remembers the active control inside (`activeControl`, reactive and
  assignable; `restoreFocus()`) and is a scope for Tab: the outermost one runs `tabIndex` order
  per level of the control tree (ties in document order, one radio per group) and leaves Tab to
  the browser until a control sets a `tabIndex`; `cyclesTab` keeps Tab inside a modal window.
- Keyboard: `&Text` access keys (`parseAccessKey`): Alt + key, Control + Option + key on Apple
  platforms (where Option types characters), written to `aria-keyshortcuts`. The key is
  underlined while the modifiers are held, after an Alt tap (kept from the browser menu while the
  page has access keys), or always with `data-mx-access-keys="always"`; AltGr is ignored; scope
  is the modal form, else the focused window, else the page; shared keys cycle focus; disabled
  controls do not take the key; plain elements take part via `aria-keyshortcuts`.
  `addShortcut(chord, handler, { scope, inEditable })` and `control.addShortcut` (most specific
  scope first, silent across a modal form, plain keys left to text fields and windows). One
  capture listener for the document.
- Focus guard: focus inside a Control never falls to `<body>` when it is removed, disposed or
  hidden; it moves to the next usable element from that spot.
- Layout: `Panel` (padding as token step or free CSS; `scrollable`, a Tab stop so it can be
  scrolled by keyboard; docking: `dock` top / bottom / start / end / fill / float on any child,
  `start` / `end` following the reading direction, document order, CSS grid, no script on
  resize), `Stack` (vertical / horizontal flex line, `gap`, `align`, `justify`, `wrap`), `Grid`
  (`rows` / `columns` as CSS tracks or pixels, with `*` / `2*` as a shrinkable-share shorthand;
  children by `row` / `column` / spans), `GroupBox` (`<fieldset>` + `<legend>`, access key focuses
  its first field, docks like a Panel, `controls.add` goes inside the frame), `SplitContainer`
  (`orientation` as in Stack, `position`, `fixedPanel`, `firstMinSize` / `secondMinSize`,
  `collapsed`, `resizable`, `step`, `splitterSize`; pointer and keyboard with a localized
  `separator`; RTL aware; `first` / `second` are `SplitPanel`s).
- `Label`: a `<label>` with the type ramp (`textStyle`) and theme `tone`s, inheriting font and
  color when unset. `target` (control, element or id) makes it the target's accessible name
  (`for`, or `aria-labelledby` for non-labelable elements); a click focuses the target and the
  access key moves focus there without clicking. Without a target it names the field inside it.
  `accessKeys`, `textAlign`, `verticalAlign`, `ellipsis` and `maxLines` (full text as a tooltip
  on hover). Labels inside a disabled control dim.
- `Button`: standard / accent / danger, outline and ghost buttons with reactive `variant` /
  `size` / `tone` props exposed as `data-*` attributes; built on `Control`. Static look props
  create no effects. Solid buttons are pressable the way the design system describes: opaque fill,
  bottom edge (`control.edge.width`, `color.stroke.control.edge`), inner top highlight
  (`color.highlight.control`), press offset on `:active`; the focus ring keeps its inner ring.
- `MxForm`: a form (title bar, close/maximize/minimize caption buttons, content area) shown when
  needed. `show(host, disposeRef?)` opens it as a modeless window, `showDialog(host,
  disposeRef?)` as a modal one that resolves with a `FormResult` (`'ok'`, `'cancel'`, any string,
  like `dialog.returnValue`); `host` is any component or the `Application`. It dies when it
  closes, or when `host` or `disposeRef` is disposed while it is open. Content from a subclass
  `view()`, the `content` prop or JSX children; cancelable async `onClosing` (reason `'code'`,
  `'user'` or `'owner'`), `onClosed`, `defaultButton` / `cancelButton` (props or assignable from a
  subclass), `data-result` buttons, nested dialogs, window order, dragging and edge resizing
  (`resizable`). A modal form closes on Escape by default (`closeOnEscape`), keeps Tab inside and
  cannot be minimized; Tab moves on from a modeless window to the page. In JSX,
  `x-model={() => state.open}` binds it two-way (the form writes `false` back when the user closes
  it and keeps its state between openings; `modal` picks dialog or window). Minimize collapses a
  window to its title bar, or moves it into `minimizeTarget`. Events inside a window stop at the
  window's root. `form.*` tokens.
- `src/core/`: `FormResult`, `CloseReason`, the reactive `UiLocale` for component texts (en, tr),
  focus helpers, the page-wide window stack and the scroll lock.
- Base styles of the kit: only the aria-disabled dimming inside a disabled control and the
  access-key underline, inside `@layer mx.components`; everything else comes from the design system.

### entries

- `.` (components and core exports), `./tokens`, `./styles.css`. The per-theme files are the
  design system's (`@motifx-community/design-system/themes/*.css`).

### docs

- A full reference page per component (usage both ways, behaviour, keyboard, accessibility,
  localization, API tables, styling hooks, tokens) and a token reference: the component tokens,
  and the design system's layers for reference (from its `json/*` export). The theme and density
  switches use the design system's `setTheme` / `setDensity`.
- The DataGrid reference is a side-menu group of eight pages (overview, editing, filtering and
  search, lookup columns, grouping and summaries, selection and export, layout and events, API
  reference), at most five live grids each, so no page is slow to open; a pointer to a section on
  another page is a link (`[text](/page#anchor)` in a table cell's text).

### TabDocumentManager

- `TabDocumentManager` (`src/components/tabdocs/`):
  documents in tabs, tabs in groups, groups in a layout tree of n-ary horizontal and vertical splits
  with a share per child. A document's content is any component; moving a tab or splitting a group
  moves the same component, never makes it again. `TabDocument` (`id`, `type`, `title`, `description`,
  `icon`, `tooltip`, `badge`, `dirty`, `pinned`, `preview`, `closable`, `contentLifetime`, `content`,
  `state`; Bind fields, reactive) and `TabGroup` (`documents`, `activeDocument`, `recentDocuments`,
  `locked`, `index`, `isActive`, `isMaximized`).
- The strip: icon, title, description, badge, the dirty dot in the close button's place (the button
  under the pointer), the close button (`closeButton`: `always`, `active`, `never`; a document's
  `closable`), the kit Tooltip, sideways scrolling with the wheel, the active tab kept in sight, a
  middle click closes, a double click maximizes (`maximizeOnDoubleClick`); the kit Toolbar at the end
  with Split right and Maximize / Restore (`groupActions`). An empty group says so.
- Splitters (`role="separator"`, value, orientation): the pointer, the keys (`resizeStep`), the
  smallest group size (`minGroupWidth`, `minGroupHeight`), a double click evens the sizes. A group left
  empty closes (`closeEmptyGroups`), a split left with one child gives its place to it.
- Methods: `open(doc, { group, index, active, focus })`, `close` (`onClosing` may set `e.promise`),
  `closeAll`, `activate`, `activateNext`, `activatePrevious`, `move`, `split(group, direction, doc)`,
  `closeGroup`, `focusGroup`, `maximizeGroup`, `restoreGroups`, `evenSizes`, `resizeGroup`,
  `findDocument`, `contentOf`, `saveLayout()` (plain JSON: the tree with the shares, each document's
  `id`, `type`, `title`, `state`, `pinned`, `preview`, the active and recently used tabs, the active and
  maximized group) and `loadLayout(json, factory)`. Properties `documents`, `groups`, `activeGroup`,
  `activeDocument`, `maximizedGroup`. Events: `onOpening`, `onClosing`, `onDocumentActivating`,
  `onMoving`, `onSplitting`, `onLayoutChanging` (cancelable) and `onOpened`, `onClosed`,
  `onDocumentActivated`, `onMoved`, `onSplit`, `onLayoutChanged`.
- Options: `contentLifetime` (`keep`, `lazy`, `dispose`; a document's own wins), `openPosition`,
  `afterClose` (`recent`, `left`, `right`), `activation`, `factory`, `keys` (every key, over
  `TabDocumentManager.defaultKeys`: Ctrl + Page Down / Up, Ctrl + W, Ctrl + 1…9, Ctrl + \, arrows,
  Home, End and Delete on a tab, arrows, Home, End on a splitter), `texts`, `announce` (a polite live
  region), `label` (a `region` landmark). Texts `tabDocs…` (en, tr); tokens `tabdocs.*`, with Material
  and Lilac's 3 px indicator.
- `core/glyphs.ts`: `splitMark`, the split button's glyph.
- Docs: a TabDocumentManager group with an overview page (documents and splits with a form, a grid
  and text; live options; a panel driving the API with an event log; unsaved changes asked with
  `confirm`; saving and restoring the layout); `e2e/checks/45-tabdocs.mjs`.
- Milestone 2, the tabs at an editor's level. Preview tabs: `open(doc, { preview: true })` opens a tab
  in italics that the next preview in the group replaces; it stays after a double click, unsaved
  changes, `keep(doc)`, the menu or a move (`onKeeping` / `onKept`, `previewTabs` turns it off).
- Pinned tabs: `pin(doc)` / `unpin(doc)` (`onPinning`, `onPinned`, `onUnpinning`, `onUnpinned`), first
  in pin order and never moved past the others, a pin mark that unpins, no close button unless
  `closeButtonOnPinned`, `pinnedTabSize` (`normal`, `compact`: the icon or first letter, `shrink`),
  `pinnedTabsOnSeparateRow`; close all, others, to the right or left and close saved leave them
  (`keepPinned`); saved and restored.
- Sizes and overflow: `tabSize` (`fit`, `shrink`, `fixed`) with `tabMinWidth`, `tabMaxWidth`,
  `tabFixedWidth`; `wrapTabs`; scroll buttons (`scrollButtons`) and the wheel. A tab wider than the
  strip shows its start; the active tab stays in sight when a late font changes its width.
- The look: `badge` may be `true` (a dot), `tone` (`warning`, `danger`, `success`, `accent`) colours the
  title and the badge, the description shows as `showDescription` says (`duplicates` by default: only
  when two open documents share a title).
- Menus and lists: a context menu on every tab and on the empty strip (the kit `ContextMenu`;
  close, close others, to the right, to the left, saved, all, copy the title, keep open, pin or
  unpin, split up, down, left or right, move to the next or previous group; new document, reopen
  closed, lock; `contextMenu`, `menuItems`, `onContextMenuOpening`). The group toolbar's "…" button
  opens a searchable list of the group's (or every group's, `openListScope`) documents with close
  all, close saved and lock under it (`Popup`, `ListBox`, `MenuList`; `showOpenList`). The app's own
  buttons: `toolbarItems` per group, a document's `actions` while it is active, with icons and tones.
  `newDocument` makes a document for a double click on the empty strip (`openNew`).
- Recently used, history, reopening: `showRecentList` (Ctrl+E in a browser tab, Ctrl+Tab installed;
  again to walk, Shift back, letting go of Ctrl opens; arrows, Enter and Escape alone work too;
  `recentListScope`), `goBack` / `goForward` over the documents activated in every group
  (`canGoBack`, `canGoForward`, `historySize`), `reopenClosed` (`closedDocuments`,
  `closedHistorySize`), `recentDocuments`, `moveToGroup`, `copyTitle`, `closeOthers`, `closeToRight`,
  `closeToLeft`, `closeSaved`.
- Locked groups: `lock(group)` / `unlock(group)` (`onLocking`, `onLocked`, `onUnlocking`, `onUnlocked`,
  `group.lock()`), `open` without a group goes elsewhere (a new group when all are locked, the only
  group still takes it), an "Unlock group" mark in the toolbar, “Group 1, locked” for screen readers.
- One document in two groups: `allowDuplicate` (a document's own wins) opens a copy with content of
  its own (`clone`, a `content` function or the `factory`) that shares the title, the unsaved changes
  and the state (`original`, `onClosing`'s `lastCopy`); splitting copies it (`splitCopies`, the split
  events' `copy`), or moves it as before. A layout saved with a copy brings it back as one.
- Keys: a browser tab never gets Ctrl+W, Ctrl+Tab, Ctrl+Shift+T, Ctrl+Page Up / Down and often
  Ctrl+1…9, so the default keys are ones it does get, chosen as the editor's web version does (Ctrl+Alt
  for a Ctrl the browser keeps), the desktop key kept beside them: `TabDocumentManager.browserKeys` and
  `TabDocumentManager.desktopKeys` (replacing `defaultKeys`), `keyPreset` (`auto` takes the desktop
  keys in an installed app). New keys: `closeAllTabs`, `closeSavedTabs`, `recentNext`,
  `recentPrevious`, `goBack`, `goForward`, `reopenClosed`, `keepOpen`, `togglePin`, `showOpenList`.
  Polite announcements for pinned, unpinned, kept, locked and unlocked; new `tabDocs…` texts (en, tr).
- Focus stays where it was when a group's element moves in a browser without `moveBefore`.
- Kit: `addShortcut` takes two chords in a row (`'Ctrl+K W'`); a Ctrl+Alt chord leaves a key that AltGr
  typed a character with (`{` on a German keyboard). `Toolbar` places the controls of its items
  through `controls.moveToIndex`: an item hidden (`visible: false`) before the toolbar was built
  showed, at the front. `ToolbarItem.tone`. Glyphs `pinMark`, `lockMark`.
- Docs: two more pages, Tabs (preview, pinned tabs, sizes, badges and tones, copies) and Menus and
  keys (context menus, the list, toolbar buttons, recently used, locked groups, the key table);
  `e2e/checks/46-tabdocs-tabs.mjs`; 45 presses the browser keys.
- Milestone 3, drag and drop. A tab is dragged along its strip (across the border between pinned and
  other tabs it is pinned or unpinned, `pinOnDrag`), onto another strip at the place under the pointer
  or at its end, into a group (the middle of its content), beside a group (an edge of its content: a
  split that way, `dropEdgeSize`), or along an edge of the whole layout (`layoutEdgeDrop`,
  `layoutEdgeSize`, `split(null, side, doc)`). The last tab out closes its group (`closeEmptyGroups`).
  Ctrl (Option on Apple platforms, `copyModifier`) opens a copy when the document may be open twice.
  A whole group is dragged by the empty part of its bar or by a handle at the start of its toolbar
  (`groupDragHandle`; a click on it starts "Move group to…"): beside another group, along an edge of
  the layout, or into another group, whose documents it joins (`moveGroup(group, target, side)`,
  `onLayoutChanging` / `onLayoutChanged` with `'move'`).
- What a drag shows: a copy of the tab under the pointer (`dragGhost`), a mark between tabs, a
  translucent area over the half or the whole of the group a drop would take that glides between
  places (the motion tokens, so reduced motion makes it jump), the cursor (`data-dragging`: `move`,
  `copy`, `none`), the dragged tab or group dimmed. A strip scrolls near its ends (`dragAutoScroll`);
  resting on a tab of another group activates it (`dragHoverActivate`, `dragHoverDelay`). Escape
  cancels and puts back what hovering activated and what the strips scrolled.
- Touch and pen: a long press starts the drag (`longPressDelay`), so a swipe still scrolls the strip;
  held still and let go, it opens the tab's menu. `dragThreshold` for the mouse.
- Settings: `allowDrag` on the manager and per document, `allowDragGroups`, `dropSides` on the
  manager and per group, `allowDrop` per group (both saved with the layout).
- Events: `onDragStarting` (cancelable), `onDragOver` (change the place, or cancel to refuse it; outside
  every manager it comes with `target: 'outside'`, refused), `onDropping` (cancelable, the place may
  change), `onDropped`, `onDragEnded`; each with the document (or `null` for a group), the group it
  comes from, the target, manager, group, index and side, `copy` and `byKeyboard`. `onMoving` /
  `onMoved`, `onSplitting` / `onSplit`, `onOpening` / `onOpened`, `onPinning` / `onPinned` still fire
  for what a drop does. `onSplitting`'s `group` is `null` for a split of the whole layout. `dragging`
  (reactive) says what is being dragged; `cancelDrag()`.
- Between managers: managers with the same `dragGroup` take each other's tabs and groups; the tab, its
  panel and its content move over (the other manager asks through its `onOpening`, after `onMoving`
  here) and follow that manager's settings from then on.
- Drop targets are a list the manager asks (`dropTargets`, `addDropTarget(target)`: `placeAt`, `marks`,
  `drop`); the built-in one covers the strips, the groups and the layout's edges, so the dock guides
  and floating windows of milestone 4 can be added as targets.
- Keys: the active tab a place along its strip (`moveTabLeft`, `moveTabRight`: Alt + Shift + Page Up /
  Down in a browser tab, Ctrl + Shift + Page Up / Down installed; `moveInGroup(doc, by)`), to the next
  or previous group (`moveToNextGroup`, `moveToPreviousGroup`: Ctrl + Alt + Right / Left), to the group
  on a side or a new one there (`moveToGroupLeft`, `…Right`, `…Up`, `…Down`: Ctrl + K, Shift + an
  arrow; `moveToGroup(doc, 'left' | 'right' | 'up' | 'down')`). "Move to…" (`moveTo`, Ctrl + K M; the
  tab's and the strip's menus, `moveTo` and `moveGroupTo` commands; `showMoveTo(doc | group)`): the
  arrows pick a side of a group, again that way the next group or the layout's edge, Tab the next
  group, Enter moves, Escape cancels (`targetLeft` … `targetCancel`), with the same areas shown and
  each place announced. Moved, copied, split and canceled are announced; new `tabDocs…` texts (en, tr).
- Narrow groups: the strip keeps at least one tab's room (`tabMinWidth`) and the group's toolbar folds
  its buttons into its "…" menu first (the kit Toolbar's `overflow: 'menu'`). The sizes the props give
  (`--_min-width`, `--_tab-min`, …) are written on each group, not on the root, whose inline style the
  app may replace (`style.cssText` dropped them, and the groups' smallest sizes with them).
- Kit: `ContextMenu` no longer closes on any scroll. It goes along with the element it opened on and
  closes once that element is out of sight (off the screen, or out of the box that scrolls it); the
  late scroll a press makes when it moves focus kept closing the menu of a tab. `closeOnScroll: false`
  keeps it open even then. `DragGhost` and `scrollStep` moved from the DataGrid to `src/parts/drag/`
  (exported) and the DataGrid uses them from there; a copy is now `inert`. `isChord(chords, e)` in
  `core/keyboard.ts`, for keys a component reads itself. Glyph `gripMark`.
- Docs: a Drag and drop page (dragging, settings, two managers side by side, the keys, changing a
  drop, the API); `e2e/checks/47-tabdocs-drag.mjs`; 46 chooses menu items with real clicks again.
- Milestone 4, docking. Floating windows in the page (`TabWindow`): `float(doc | group, rect?)`, a drag
  let go outside every manager (or, with the dock guides, away from them), Ctrl + K O, the menus. A
  window holds groups as the documents' area does (split, resized, dragged between), opens as large as
  the group it came from (`floatingWindowSize`), moves by the empty part of its strips (the strip is
  its title), resizes from its edges and corners, comes to the front when pressed (the page's
  `windowStack`), maximizes within the page and is restored, stays in the viewport
  (`keepFloatingInView`), closes with its last document (`closeEmptyWindows`) and docks back where it
  was on a double click on its strip (`dockOnDoubleClick`), "Dock back" or Ctrl + K D. Its maximize and
  close buttons sit in the group at its top end corner. `moveWindow`, `resizeWindow`, `maximizeWindow`,
  `restoreWindow`, `closeWindow` (each document still asks), `focusWindow`; the window's own `move`,
  `resize`, `maximize`, `restore`, `close`, `dock(side?)`, `focus`; `floatingWindows` (reactive, back to
  front). Ctrl + K Space moves it by the arrows and resizes it with Shift.
- Dock areas (`TabDockArea`) on the manager's four sides, nesting in the order they were made: each
  holds its own layout, has a size in pixels or a share (`dockAreaSize` per side, `dockAreaMinSize`,
  the documents keep their smallest) and a splitter moved by the mouse and the splitter keys.
  `dock(doc | group | window, side?, size?)` (a document not open yet opens there), `resizeDockArea`,
  `dockAreas`, `dockArea(side)`; empty areas go. Folded (`autoHide(area | doc, on)`, the pin in the
  area's toolbar, the menu, Ctrl + K H), only the titles stay along the edge (a toolbar); a click,
  Enter or resting on a title (`autoHideHover`, `autoHideDelay`) slides the area out over the
  documents (`showAutoHidden`), a press outside, Escape or focus leaving slides it back
  (`hideAutoHidden`). Auto hide is the area's, not one document's.
- Dock guides (`dockGuides`, off by default; `dockGuideKinds`): while dragging, a cross over the group
  under the pointer and a guide in the middle of each edge of the manager, shown only over a manager
  or one of its windows; the guide pointed at shows the area a drop would take, a drop away from the
  guides and strips floats. They are a drop target on the list of milestone 3 (`dockDropTarget`, asked
  before the built-in one; `TabDropTarget.follow` tells a target where the pointer is). New place
  kinds `'dock-guide'`, `'dock-area'` (`dockSide`) and `'float'` (`rect`). A drop over a manager outside
  the `dragGroup` is refused rather than floated.
- Settings, the document's own first: `allowFloat`, `allowDock`, `dockSides`, `allowAutoHide`
  (`TabDocument` and the manager); `TabDocument.window` / `dockArea` and `TabGroup.window` /
  `dockArea` (reactive). Opening a document without a group never puts it in a dock area.
- Events, each cancelable and then reported: `onFloating` (the rect may change) / `onFloated`,
  `onDocking` (side and size may change) / `onDocked`, `onAutoHiding` / `onAutoHidden` (`on`),
  `onSlideChanging` / `onSlideChanged` (a folded area sliding out or back), `onWindowClosing` /
  `onWindowClosed` (`reason`: closed, docked, empty). `onLayoutChanging` / `onLayoutChanged` also for
  `float`, `dock`, `autoHide`, `resizeArea`, `moveWindow`, `resizeWindow`, `maximizeWindow`,
  `restoreWindow`, `closeWindow`, with `window` or `area`.
- Keys and menus: float, dock back, dock left / right / top / bottom (Ctrl + K, Alt + an arrow), auto
  hide on the tab and strip menus and as keys; F6 / Shift + F6 go round the documents, the dock areas
  and the windows (`focusPart`); "Move to…" goes on past the edge of the layout to the dock area of
  that side and to a window of its own. Announced: floated, docked, folded and shown, slid out,
  window closed, maximized, restored (en, tr).
- The layout saves the dock areas (side, size, folded, layout) and the windows (place, maximized, back
  to front, where they dock back, layout): `TabLayout.version` 2; a version 1 layout still loads.
- Look: `tabdocs.window-*`, `area-*`, `panel-*`, `autohide-*`, `guide-*` tokens; Material's guides are
  its middle control height, Material and Lilac's folded titles have their 3 px indicator. The root is
  a grid now (the documents in the middle, the areas around them); the drop area and the mark are
  fixed in the viewport, above the windows.
- Kit: content moved between groups (core's `Transporter`, and `placeNode` without `moveBefore`) lost
  the scroll of everything scrolled inside it: `keepScroll` reads it before and writes it back after
  (CORE-REPORTS R29). `parts/window/` (`followPointer`, `resizeBox`, `resizeFrame`, `WindowBox`,
  `WindowEdge`): the move and resize of `MxForm`, which the floating windows use too. `dockGuideMark`
  glyph. A menu or a popup opened from a slid out area keeps it open.
- Docs: a "Dock and floating windows" page (an editor with tool areas, floating by code, the settings,
  saving the whole layout, the keys, the API); `e2e/checks/48-tabdocs-dock.mjs`; 45 reads layout
  version 2; the drag and drop page says what a drop outside the manager does now.
- Milestone 5, new browser windows. `moveToNewWindow(doc | group | floatingWindow, { rect, url })` opens
  a window of the page's origin (`window.open`, or the app's `openWindow` for an application shell, a host page or a
  test) at the size of what moves, beside it (`newWindowSize`), and moves the document, the group or the
  floating window's whole layout into it; the content is not made again. The window (`TabBrowserWindow`:
  `window`, `element`, `rect`, `groups`, `documents`, `activeGroup`, `activeDocument`, `moveToMainWindow()`,
  `close()`, `focus()`; `browserWindows`, reactive) holds groups as the documents' area does: tabs, pins,
  previews, the lists, splitting, the splitters, the menus, the keys and dragging work there. Its title
  follows its active document (`newWindowTitle`: `'{title} – {page}'` or a function).
- Back: `moveToMainWindow(doc | group | window)` (into the group it came from, else the main window's
  active one), "Move back to main window" on the tab and strip menus, Ctrl + K Shift + D
  (`moveToMainWindow` key); "Move into new window" on the tab menu, the strip menu and a floating
  window's strip ("Move window into new window"), Ctrl + K Shift + O (`moveToNewWindow` key). `move`,
  `split`, `dock` and `float` take groups of any window; "Move to…" goes through the groups of every
  window and, past floating, to a new window.
- Dragging: inside a new window as in the page (strips, a group's zones or guides, the edges of its
  layout: an `'edge'` place carries `browserWindow`). The pointer stays with a drag that leaves its
  window; the window under it there, found by its place on the screen, takes the drop. Let go past
  every window: from the page into a new window there (`'new-window'` place, with `rect`), from a new
  window back to the main window (`'main-window'`); `dragOutToNewWindow` turns it off.
- Closing: when the user closes a new window its documents come back, or close
  (`newWindowCloseAction: 'back' | 'close'`, `onWindowClosing`'s `then`); each one closing asks through
  `onClosing` as usual, back in the main window. `closeWindow(window)` and `window.close()` by code (a
  closing cancel keeps it). When the page goes away its new windows close. `onWindowClosing` /
  `onWindowClosed` carry `kind` (`'floating' | 'browser'`) and `then`; `reason` `'moved'` for a floating
  window that went into a new window; `then: 'back'` docks a floating window back instead of closing.
- Blocked: no window from the browser fires `onError` (`windowBlocked`; `windowNotUsable` for a page of
  another origin) and opens a floating window instead (`newWindowFallback: 'float' | 'none'`, changeable
  in the event). `allowNewWindow` on the manager and per document (the document's own wins).
  `onWindowOpening` (cancelable; `rect`, `url` may change) / `onWindowOpened`. `onLayoutChanging` /
  `onLayoutChanged` also for `'newWindow'` and `'mainWindow'`.
- The layout saves the new windows (place on the screen, layout, the group they came from):
  `TabLayout.version` 3, `browserWindows`; versions 1 and 2 still load. `loadLayout` puts them back as
  floating windows (`restoreWindows: 'float'`), among the main window's documents (`'main'`) or as
  windows again (`'reopen'`): a browser opens windows only on a click or a key, so `loadLayout` called
  from one opens them and `reopenWindows()` opens later what was blocked.
- The look: the page's style sheets (links, `<style>`, constructed sheets) and the attributes of `<html>`
  and `<body>` are copied into the new window and followed (a sheet added or changed later, the theme,
  the design language, `dir`, `lang`). Announced: moved into a new window, back to the main window,
  window closed, the browser did not open the window (en, tr).
- Kit, for other documents: `connectDocument(doc)` / `disconnectDocument(doc)` / `pageDocuments()`: the
  kit's document-wide listeners (shortcuts and access keys, tooltips, the focus guard, the press
  tracking of `afterPress`) work in another same-origin document too and leave it when its window
  closes. `deepActiveElement(node?)` reads the document of `node`, else the one focus went to last.
  `Popup`, `ContextMenu` and `Tooltip` open in the document of the element they open at (its own top
  layer, viewport and window events); `MenuList`, `ListBox`, `Button`, `Field`, `MxForm`, `FocusContainer`,
  the `enabled` cascade, `Control.focused` / `focusWithin` use their element's document and window; the
  window stack keeps one stack per document (`windowStack.top(doc)`); a scoped shortcut holds for parts
  of its component moved into another window. Checks that work for nodes and events of any window
  (`instanceof Element` and `instanceof KeyboardEvent` fail across windows; Chrome also remakes a
  collected node's wrapper with its new window's classes, so a DropDown in a new window stopped
  choosing after a while): `OptionList`, `Tabs`, `TreeView`, `MenuBar`, `FilterBuilder`, `Toaster` and the
  DataGrid's cell contents use them. `ResizeWatch` (exported):
  a `ResizeObserver` that follows its elements into another window, used by the DataGrid, its pager and
  rows, `Tabs`, `TextArea`, `Toolbar` and the manager's groups. `mirrorPage(source, target)` (exported).
  The DataGrid's focus, copy and paste, row drag and column sheet follow it into another window.
  `iconNode(source, doc?)`.
- Core: an element that first reaches another window's document gets no `onMounted`, and a router
  link clicked there would load its page into that window (CORE-REPORTS R30): content made in a new
  window stands for a moment in the page (`core/let-mount.ts`), and a router link clicked there is
  clicked again in the page.
- Docs: a "New windows" page (moving a tab, a group and back with a form, a DropDown and a DataGrid
  keeping their state; closing, blocked windows and the events; saving and restoring with windows and
  why reopening needs a click; what works there and the limits; the API); `e2e/checks/49-tabdocs-window.mjs`.
- Popup: scrolling inside a popup (a menu taller than the window) no longer places it again, which took
  the scroll back to the top; the page scrolling still moves it along with its anchor.
- TabDocumentManager: each tab panel stacks on its own (`isolation`), so a document's own z-index (a
  DataGrid's sticky summary row) no longer rises over a slid-out dock area, a floating window or the drop
  marks. Docs: a "A whole workspace" page; `e2e/checks/51-tabdocs-workspace.mjs`.
- TabDocumentManager, compact bars: the strips of dock areas and floating windows keep their room for
  the tabs. No scroll buttons there (`compactScrollButtons`, default `false`): the wheel, touch and the
  keys scroll the strip, a thin scrollbar shows over the foot of the tabs while the pointer is over it
  (it takes no room and can be dragged), and the "…" button shows how many tabs are not fully in sight
  in place of its mark ("+2", also in its name; `TabGroup.hiddenTabCount`). Tabs shrink before the strip
  scrolls (`compactTabSize: 'shrink'`, `compactTabMinWidth: 64`); shrinking, a tab keeps its icon, its
  close button and a few letters (`tabdocs.tab-title-min-width`). A strip with one document shows it as
  a title, still the tab with its close button, menu, keys, drag and tooltip (`compactSingleTabTitle`,
  default `true`). Only the pin of an area and the close button of a window stay in the toolbar
  (`compactBarButtons`, default `['autoHide', 'closeWindow']`, a list of `TabBarButton`); the other
  buttons, the app's toolbar items but those with `overflow: 'never'`, "Dock back" in a window and the
  group's commands go into one "…" menu above its searchable list of documents (the commands are a Tab
  stop there). Each dock area and floating window has its own `scrollButtons`, `tabSize`,
  `tabMinWidth`, `singleTabTitle` and `barButtons` (`TabBarSettings`, a value or a function, `null`
  follows the manager), saved with the layout as `bar` when they are plain values. The documents' bar
  and new browser windows keep the whole bar by default and have `singleTabTitle` and `barButtons`
  (`'all'`) of their own; how tabs are sized and the scroll buttons are now written on each group
  (`data-tab-size`, `data-scroll-buttons`, `data-compact`, `data-title`). Texts `tabDocsOpenListHidden`,
  `tabDocsBarMenu`, `tabDocsBarMenuHidden` (en, tr). Tokens `tabdocs.scrollbar-*`, `title-*`, `count-*`,
  `tab-title-min-width`. Docs: a "Compact bars" section on the Dock page; `e2e/checks/50-tabdocs-compact.mjs`.
- TabDocumentManager, a close button in every dock area, hidden documents and small bar buttons:
  every dock area's bar has a close button next to the pin for its group's active document
  (`TabBarButton` `'close'`, `.mx-tabdocs__bar-close`, named "Close Notes" or "Hide Explorer"). A
  document that may close closes through `onClosing` / `onClosed` (a dirty one can still ask); one that
  may not (`closable: false`, the tools) is hidden. A single document shown as a title in that bar shows
  no close button of its own (`data-bar-close`). `compactBarButtons` is now `'auto'` by default: an area
  keeps `['autoHide', 'close']`, a floating window `['closeWindow']`; a list is followed as it is in both,
  and an area's or a window's `barButtons` takes `'auto'` too. A floating window's close button now hides
  the documents that cannot close instead of leaving the window open (`closeWindow` programmatically still
  closes them all). Hidden documents: `hide(doc)` and `show(doc, { group, side, index, active, focus })`
  (also `TabDocument.hide()` / `show()`, and `open(doc)` shows a hidden one) put it back into the group
  it was hidden from, else its dock area (made again at its size, folded if it was), else a floating
  window where its window was, else among the documents; `hiddenDocuments` (reactive),
  `TabDocument.isHidden` (`isOpen` stays `true`), `findDocument` finds them; `allowHide` on the manager
  and per document (default `true`); cancelable `onHiding` / `onShowing`, then `onHidden` / `onShown`,
  and `onLayoutChanged` with `'hide'` / `'show'`. The content is kept as `contentLifetime` says. Menus:
  "Hide" on the tab menu of a document that cannot close, "Show hidden" (a submenu of the hidden
  documents) in the strip's menu and the "…" menu (`TabMenuCommand` `'hide'`, `'showHidden'`); key
  `hide` (Ctrl+K X). `saveLayout` writes `hidden` (`TabLayoutHidden`: the document and where it goes
  back), still version 3; older layouts load. The buttons of compact bars are small squares of 24 pixels
  with a smaller mark and tight gaps (`barButtonSize` for the documents' bar, default `'normal'`;
  `compactBarButtonSize`, default `'small'`; an area's or a window's own `barButtonSize` wins); the "+2"
  count fits them, and the ends of the toolbar leave room for the focus ring. Tokens
  `tabdocs.bar-button-size`, `bar-button-padding`, `bar-button-gap`, `bar-icon-size`, `focus-offset`.
  Texts `tabDocsHide`, `tabDocsShowHidden`, `tabDocsCloseActive`, `tabDocsHideActive`, `tabDocsHidden`,
  `tabDocsShown` (en, tr). Docs: rows and a sentence on the Dock page, a "Small buttons" switch in the
  compact bars example; the Workspace example's "Show the activity" shows the hidden Activity again;
  `e2e/checks/50-tabdocs-compact.mjs` covers the close button, hidden tools and the small buttons.
- TabDocumentManager, the document menus are one menu: the group's "…" menu (and a compact bar's single
  "…" menu) draws its documents with the kit's `MenuList`, in the same popup as its commands and with a
  line between them, instead of a `ListBox` with its own field frame and type; so commands and documents
  share the language's menu height, padding, type, radius, hover and focus in every design language and
  theme (measured: a command and a document both 14px / h32 / 11px / 4px in Fluent, 14px / h44 / 16px /
  4px in Material, where the document rows were 12px / h40 and 14px / h56 / radius 9999px). The shown
  document is a checked `menuitemradio` item; its description, and its group when the menu lists every
  group, is the item's secondary text; the unsaved mark sits at the end of the item and its name still
  says "unsaved changes"; the tooltip is the tab's. A search field (the kit's `TextBox` in search mode, the
  size of the menu's items) heads the documents and filters them as you type; nothing found shows a dimmed
  "No items". Up and Down go on from the search through the documents and the commands and around, Tab
  goes from part to part (out of the menu from the last), typing on a document goes back to the search
  with the letter, Enter in the search opens the first document. Only the documents scroll
  (`tabdocs.list-max-height`, default 20rem). The recently used list (Ctrl+E) is the same menu of
  documents, walked by focus while the modifier is held. Hooks `.mx-tabdocs__search`,
  `.mx-tabdocs__documents`, `.mx-tabdocs__commands`; tokens `tabdocs.list-note-fg` and
  `list-note-font-size` are gone (the menu's description tokens draw that text), `list-gap` is now the
  gap under the search. Checks 46 and 50 read the menu.
- `MenuItem.description` (`Bind<string>`): a second, dimmer text after the label (`.mx-menu__description`,
  tokens `menu.description-font-size`, `menu.description-color`), part of the item's name, never a key
  or `aria-keyshortcuts`; typing to an item goes by the label alone. `MenuList.markColumn` keeps the
  column for a mark or an icon when no item has one, so the texts line up with a menu beside it.
- TabDocumentManager document menu: the shown document keeps its icon and gets a check in a column of
  its own (a dot already means unsaved there); the search is as tall as the menu's items in every
  language (tokens `tabdocs.list-search-height`, `list-search-font-size`; Material 44 px instead of its
  56 px field). `MenuList.markBesideIcon` gives the mark its own column before the icons, and
  `MenuList.radioMark: 'dot' | 'check'` chooses how a chosen radio item is marked.

### DataGrid selection by dragging

- Rows: with `selection: 'multiple'`, pressing on a row and dragging over others selects the rows
  passed, live, with a frame around them while the drag runs (`settings.rowDragSelection`, on by
  default). A plain drag replaces the selection, Ctrl/⌘ adds the rows, Shift goes from the anchor;
  over the check box column the rows passed take the state the first one takes. Group rows, group
  footers, details and new rows are passed over (the rows of a closed group are not selected);
  rows that load while the list scrolls under the drag are taken in. `onSelectionChanging` and
  `onSelectionChanged` come once per row reached, with the new `byDrag`; Escape gives the drag up
  and puts the selection back.
- Cell ranges, as in a spreadsheet: `settings.cellSelection` (`'none'`, `'single'`, `'multiple'`).
  Press on a cell and drag to draw a range (a frame, a fill over the row's own look, the anchor cell
  left unfilled); Ctrl/⌘ starts another range, Shift+click extends the last one from its anchor, a
  plain click starts over. Shift with the arrows, Home / End and PageUp / PageDown extend it from its
  far corner (focus goes with the corner), `selectAllCellsKeys` (`['Mod+A']`) selects every cell,
  `clearCellSelectionKeys` (`['Escape']`) clears, a plain move clears. The extending keys are options
  too: `extendCellsKeys` (`GridCellExtendKeys`: a chord list per move — `up`, `down`, `left`, `right`,
  `pageUp`, `pageDown`, `home`, `end` with Shift; `top`, `bottom`, `leftmost`, `rightmost` with
  `Mod+Shift` and the arrows; `first`, `last` with `Mod+Shift+Home` / `End`), and for rows
  `toggleRowSelectionKeys` (`['Shift+Space']`) and `extendRowSelectionKeys` (`GridRowExtendKeys`,
  Shift with Up / Down and PageUp / PageDown). Ctrl+C copies the ranges as
  tab-separated text and an HTML table (the rows and columns they cover, cells outside them empty;
  `copyValues`, `copyHeaders`, `onCopying` with the new `ranges`); Ctrl+V pastes one value into every
  cell of the ranges or a block from the last range's first cell; Delete (`clearKeys`) empties the
  cells the user can edit, through the rows' drafts, the checks and the save mode
  (`onRowUpdating`…). While cells can be selected, clicks on the cells draw ranges and rows are
  selected from the check box column.
- Ranges are kept by row key (a new row by its id) and field: they follow their rows when rows are
  added above or loaded again and keep their columns when these move or hide; a sort, filter,
  search, grouping, opening or closing a group, or another page takes them away. A column opts out
  with `cellSelectable: false` (its own value wins over `settings.cellSelectable`).
- API: `cellRanges` (read/write, reactive; also a prop, a function followed),
  `selectCells(from, to?, add?)`, `clearCellSelection()`, `getSelectedCellValues()`,
  `cellSelectionSummary` (`{ cells, count, numbers, sum, average, min, max }`),
  `onCellSelectionChanging` (cancelable) and `onCellSelectionChanged` (`{ ranges, byDrag }`); types
  `GridCellPoint`, `GridCellRange`, `GridCellValue`, `GridCellSummary`, `GridCellSummaryItem`,
  `GridCellSelectionChangingEventArgs`, `GridCellSelectionChangedEventArgs`. The bottom bar shows the
  summary while more than one cell is selected (`cellSummary`, `cellSummaryItems`:
  `['average', 'count', 'sum']`).
- Both: `cellDragSelection`, `dragSelectionThreshold` (`5`; a shorter move stays a click, so clicks
  that select or start editing work as before), `dragSelectionAutoScroll`,
  `dragSelectionScrollSpeed` (`30`) and `dragSelectionScrollSensitivity` (`60`) — the rows scroll
  near or past an edge, down and sideways, frame by frame — `dragSelectionTouch` (`'scroll'`, or
  `'longPress'` after `dragSelectionLongPress` ms) and `dragSelectionOnEditableCells`, all live. Row
  drag and drop keeps its icon (and the whole row without icons); headers, the filter row, the group
  panel, action buttons, master-detail and adaptive toggles, links, buttons and fields in cells keep
  their presses; no text is selected while a drag runs, Alt+drag is left to the browser.
- Accessibility: `aria-multiselectable` while cells can be selected, `aria-selected` on every
  selectable cell; polite announcements `gridRowsSelected`, `gridCellsSelected`,
  `gridCellRangesSelected`, `gridCellSelectionCleared`, `gridDragSelectCanceled`, `gridCopiedCells`,
  `gridCopyNotLoaded`, `gridCellsCleared` (en/tr). Tokens `datagrid.range-fill`,
  `range-fill-opacity`, `range-selected-fill`, `range-text`, `range-border-color`,
  `range-border-width`, `range-anchor-fill` (Material: its card surface), `row-run-border-color`,
  `row-run-border-width`; forced colors frame each cell of a range in `Highlight`.
- The ranges are marks on the cells drawn now (pooled rows, columns in view), worked out once per
  change for every row; a cell's text is never written again for them. Measured in Chrome drawing
  a range over 100,000 rows × 60 virtual columns: 60 fps inside the rows, 59 fps while scrolling
  past the bottom edge, no cell text written while only the range changed.
- Docs: a new page “Selecting by dragging” (`/datagrid/drag-select`: rows in memory with grouping,
  an editable sheet of orders, 100,000 rows × 60 virtual columns set programmatically), the API page's
  rows and tokens; `e2e/checks/52-datagrid-drag-select.mjs`.
- Touch on real phones (found on an Android phone, Chrome 155): a long press drag of a tab and the DataGrid's
  long press selection did nothing, because the browser decides when the finger lands whether the page may
  scroll at once, and the listener that can stop it was added only on the press. The group bars, and the
  grid's rows while `dragSelectionTouch: 'longPress'`, now hold a touchmove listener from the start that
  stops the scroll only while a drag runs; a plain swipe still scrolls. Docs: long page titles break on a
  phone, the parts of an example stay within it, the token tables scroll in their own box.

### BottomSheet, Drawer and ActionSheet

- `BottomSheet`: a panel that comes up from the bottom of the page (the top layer) or of a `container`
  and stops at `detents` (`'peek'`, `'half'`, `'full'`, `'fit'`, pixels, or a share such as `'40%'`;
  default `['half', 'full']`), `detent` the one it is at (written back when the user moves it). The
  handle and the title follow the finger and the mouse; let go, it snaps to the nearest height, a flick
  faster than `flickSpeed` goes on to the next, past the tallest it gives a little, and dragged or
  flicked down below the lowest it closes (`swipeToClose`). The content takes the sheet along when it
  cannot scroll that way (`dragContent`): down from its top, up while the sheet is not at its tallest; a
  sideways swipe and a scroll stay the content's. A tap on the handle goes to the next height. The
  handle is a vertical `slider` for the keys (Up/Right/Page Up, Down/Left/Page Down, Home, End; its value
  the share of the full height, read as "Half height"…). `showHandle`, `draggable`, `topGap` (`0`: a
  full-screen sheet, its corners square off at the top), `snapTo()`, `expand()`, `collapse()`, `height`;
  `onDetentChanging` (cancelable, `to` can be changed) / `onDetentChanged`. It stands on the on-screen
  keyboard over the page (the visual viewport), and keeps clear of the safe areas.
- `Drawer`: a panel from an edge of the page or of a `container` (`side`: `start`, `end` — they follow the
  reading direction —, `left`, `right`, `top`, `bottom`), over the content or pushing `pushTarget` aside
  (`mode: 'push'`, not modal unless asked), `size` (else `drawer.size`, never more than 85%). A finger
  swiping in from the edge opens it, following the finger (`edgeSwipe`, `edgeSize`); swiped back towards
  the edge it closes (`swipeToClose`); a flick decides however far it went (`flickSpeed`).
- `ActionSheet`: the kit's `MenuItem`s in a bottom sheet (as tall as its items), large enough for a
  finger, with a title, a `message` and a cancel button apart (`showCancel`, `cancelText`). A submenu
  opens in place with "Back" first; `choose(items?, host?)` resolves with the item chosen or `null`;
  `open(byKeyboard)` puts focus on the first item or on the list; `onItemClick`, `chosenItem`, `menu`.
- What they share is `OverlayPanel` (`parts/overlay`, public): `value` (`x-model`), `modal` (what is
  around it is made `inert` inside its container or on the page, Tab stays inside, the window stack knows
  it), `scrim`, `container` (a value or a function read when it opens), `title` / `label`, `content`,
  `footer`, `showClose`, `closeOnEscape`, `closeOnScrim`, `focusOnOpen` (a finger opening it does not
  bring the on-screen keyboard up: no field first on a coarse pointer), `returnFocus`, `disposeOnClose`,
  `open()`, `close(reason)`, `toggle()`, `show(host)`, `onOpening` / `onOpened` / `onClosing` /
  `onClosed` (`reason`: `code`, `escape`, `scrim`, `swipe`, `back`, `button`, `owner`). Content that
  scrolls with nothing to focus in it takes focus itself. `closeOnBack` (default `true`): the browser's
  back, Android's back button and back gesture close it through the session history, holding one entry
  while open and taking it back when it closes otherwise (`holdBackButton(view, onBack, layer)` in core:
  the holder of the highest layer, the last held or raised among equals, closes first; the state the
  page's router keeps in the entry stays). `SwipeTracker` measures a finger's speed.
- `ContextMenu.presentation`: `'menu'` (default), `'sheet'` (its items in an `ActionSheet`) or `'auto'` (a
  sheet when a finger opened it — a long press — or on a screen with only a coarse pointer when not
  opened by a key); `actionSheet`. `MenuList.openSubmenus` (`false` reports a submenu item as chosen, for
  an owner that shows the submenu itself).
- Texts (en, tr): `sheetLabel`, `sheetHandle`, `sheetPeek`, `sheetHalf`, `sheetFull`, `sheetFit`,
  `sheetHeight`, `drawerLabel`, `actionSheetLabel`, `back`. Tokens `sheet.*`, `drawer.*`,
  `actionsheet.*`; Material maps the sheet's outline away and a 32 high handle area, its drawer to 16
  corners, 360 wide, no outline; Lilac more room and rounder drawers; Fluent 8 corners on the drawer.
- Docs: BottomSheet, Drawer and ActionSheet pages; `e2e/checks/54-bottomsheet.mjs`,
  `55-drawer.mjs`, `56-actionsheet.mjs`.

### TabDocumentManager on a tablet and a phone

- The layout stays the same and saves the same at every size; only where things show changes, and the
  content is moved, never made again. `presentation: 'auto' | 'desktop' | 'tablet' | 'phone'` (default
  `'auto'`: under `phoneWidth` (560) of the manager's own width as on a phone, whatever the pointer;
  under `tabletWidth` (1024) as on a tablet when the screen's pointer is a finger, `(pointer: coarse)`,
  followed live; with a mouse a narrow manager stays a desktop; `tabletWhen: 'width'` lets the width
  alone decide). 560: phones are 360–430 pixels wide, a manager of about 590 beside a desktop page's
  side column stays a desktop; apps change both limits. `currentPresentation` (reactive);
  `onPresentationChanging` (cancelable: `from`, `to`, `width`) / `onPresentationChanged`. A manager
  on a desktop with a mouse is as before.
- On a tablet or a phone the documents' groups take the compact bars as the dock areas do (no scroll
  buttons, shrinking tabs, small buttons, a single document as a title; `compactBarButtons: 'auto'` keeps
  only the "…" menu there), through the same `compact…` props; `narrowBars: 'documents'` keeps the
  desktop bar. A narrow tab gives up its description before the letters of its title.
- Tablet: at most two groups side by side (the first branch of the layout and the rest, each showing the
  group used last); the groups that do not fit fold their tabs into the strip of the group beside them
  (a tap activates the tab's own group there; the arrow keys go along the strip as it shows). Dock
  areas go into drawers from their edge, the bottom one into a sheet, opened from their titles along the
  edges or by a finger from the edge (`edgeSwipe`); a floating window is a large sheet.
- Phone: one document, full screen, under a bar with its title (a swipe left or right, or the arrow keys,
  go to the document beside; a tap opens its commands in an action sheet), its close button and the
  number of open documents, which opens a full-screen list: groups (and floating windows) as sections,
  pinned first, a search, a tap to show, a swipe sideways to close, a long press to lift a row and drag
  it within its group or into another, a long press let go to open its commands; Up, Down, Enter,
  Delete, Alt+Up/Down, the Menu key. The tools of the dock areas are buttons in a bar at the bottom: a
  tap opens a sheet above it (peek, half, full by its handle; swipe down closes) or a drawer for an area
  that asks for one. A floating window is a full-screen sheet; new browser windows are off; the tab menu
  is an action sheet ("Move to…" and "Move into new window" are left out there). The browser's back
  closes what is open on top, then goes back through the documents (`backButton`), past the tools used
  in between; of several managers the one used last.
- Settings: `phoneDockMode` (`'sheet'`), `tabletDockMode` (`'auto'`: drawers for the sides, a sheet for
  the bottom) and the area's own `TabDockArea.phoneDockMode` / `tabletDockMode` (`'sheet'`, `'drawer'`,
  `'hidden'`; its own wins), `edgeSwipe`, `backButton`, `menuPresentation`. Methods
  `tabletWhen`, `narrowBars`, `showDocumentList()`, `hideDocumentList()`, `documentListOpen`, `showTool(doc)`, `hideTool(area)`;
  `activate()` of a tool or of a document in a window opens its drawer or sheet. `split`, `move`,
  `float`, `dock` keep working and are shown the way the presentation allows; `moveToNewWindow` returns
  `null` on a phone.
- On a coarse pointer the tabs, their close buttons and the folded areas' titles are taller in every
  presentation (`tabdocs.touch-tab-height`, `touch-close-size`). Tokens for the phone's bar, tools and
  list (`tabdocs.phone-*`, `tool-*`, `phone-list-*`, `divider-*`); the shown document and the open tool
  are marked as the design language marks a selection. Texts (en, tr) `tabDocsPresentation`,
  `tabDocsDesktop`, `tabDocsTablet`, `tabDocsPhone`, `tabDocsPhoneTitle`, `tabDocsPhoneCount`,
  `tabDocsPhoneList`, `tabDocsPhoneSearch`, `tabDocsPhoneTools`.
- Docs: a "Tablet and phone" page (one layout shown four ways and saved the same, a manager that follows
  its width in a resizable frame, the settings and events, the list, the back button, API); the Preview
  and "Between managers" examples, narrow beside their logs, are shown as on a desktop.
  `e2e/checks/53-tabdocs-mobile.mjs` (a phone of 390 × 844 and a tablet of 820 × 1180, both with touch).

### MotifJS 1.2.0-rc.22

- Needs `@motifx/core` 1.2.0-rc.22 (peer `^1.2.0-rc.22`): other documents (R30) and the window manager with
  `onClosing` / `returnOnClose` (R31) are in core now.
- TabDocumentManager's new browser windows are given to the app's window manager
  (`app.windows.attach(view, { styles: 'live', onClosing })`): core mirrors the page's styles and root attributes,
  connects the document (router links, mounting) and says when the window closes. Without an app the kit's own
  mirroring and `pagehide` handling still do it. The kit's workarounds are gone: `core/let-mount.ts` and the
  router-link relay.
- onMounted now fires only under the app's `run()` host or a built `new Component(existingElement)` root, never for
  a raw `appendChild`: the no-app message box and a Toaster in no component tree place themselves under a root of
  their own in the page; the tests' `mount()` helper does the same.

### TabDocumentManager: folded areas slide from under their strip

- A folded area slides out from under its strip and back into it, never over it (the strip lies above the area).
- Nothing else moves while it slides: the manager clips instead of being a scroll box, and the focus given to the
  slid out content does not scroll the page (`focusContent(still)`). Before, a bottom area scrolled the manager
  (or the page) by its own height and back, so the documents above it jumped. `e2e/checks/48-tabdocs-dock.mjs`
  checks it frame by frame for the left and the bottom area.

### Scheduler, milestone 1: the views, the layout, moving, the keys

- `Scheduler` (`src/components/scheduler/`), written with MotifJS alone: every part is a component of its tree (JSX,
  `.map` lists, `x-display`, a `switch` between the day views and the month); nothing is built or placed by hand.
  `SchedulerModel` is the scheduler without its DOM: the days and times shown, where each appointment goes and the
  selection, filled in place (a day, a time row and an appointment's piece stay the same objects while they stay on
  screen, so a change moves the same box).
- Views `day`, `week`, `workWeek` and `month`, and views of their own (`views`: a name, a caption, `intervalCount`,
  the hours, `cellDuration`, `allDayPanel`, `maxAppointmentsPerCell`, winning over the scheduler's settings).
- Appointments from `appointments` (a reactive array is followed) or a `DataSource` (`remoteFiltering`: the days shown
  only, asked again when the view moves; loading and a retry), the fields named by `fields`.
- Appointments at the same time side by side (`overlapMode: 'columns' | 'cascade'`), over midnight on each day,
  all-day and multi-day ones as bars in the all-day panel (`allDayLines`), timed ones in the month as chips, "+N more"
  where a day is full (`maxAppointmentsPerCell`, or as many as fit) with the day's list in a popup.
- Work days and hours shaded, today, holidays (`isHoliday`), the current time line, ended appointments quieter
  (`dimPast`), its own colour per appointment as a tint and a stripe, `appointmentTemplate`.
- The bar: today, previous, next, the date (it opens the kit's `Calendar`) and the views (`toolbar`). Keys: arrows over
  the cells (Shift selects; past the first or last day the view moves on), Home / End, Page Up / Page Down, Enter and
  Space, Escape; `T`, `N` / `J`, `P` / `K`, `D`, `W`, `X`, `M` (`keys`). Focus keeps its date when the view or the
  date changes.
- API: `goToday`, `next`, `previous`, `showDate`, `showView`, `scrollToTime`, `selectCells`, `appointmentsIn`,
  `findAppointment`, `visibleRange`, `resolvedView`, `selectedCells`, `shownAppointments`; events `viewChanging` /
  `viewChanged`, `dateChanging` / `dateChanged`, `cellClick` / `cellDblClick`, `appointmentClick` /
  `appointmentDblClick`, `selectionChanged`, `contentReady`, `moreOpening`.
- Texts in `uiLocale` (en, tr) and `texts`; dates and times by `Intl` in `locale`. Component tokens
  `tokens/component/scheduler.tokens.json`; `chevronStart` in the glyphs.
- Docs page `/scheduler`; `e2e/checks/57-scheduler.mjs` (32 checks, axe in every view in light and dark).

### Scheduler, milestone 2: adding, the form, moving and resizing

- Appointments are moved by dragging (on the step of `snapMinutes`; over the hours, onto the all-day panel, by days in
  the month), resized by their edges (`minDuration`), copied with Ctrl, taken back with Escape; the view scrolls near
  its edges; a finger starts with a long press. While it goes the appointment's own box stands where it would go (a
  draft the layout shows): nothing is built for the drag.
- The keys: the arrows move a focused appointment (Shift + arrows its end), Enter saves, Escape takes it back; Delete
  deletes (asking first, `editing.confirmDelete`); Enter on cells opens the form for a new one over the selection.
- A click shows the tooltip (text, time, description, Edit, Delete; `tooltip`); a double click opens the form
  (`MxForm` + `FormLayout`: title, start, end, all day, description, the end checked against the start).
  `onFormOpening` gets its `items` and `data` to add fields of its own (written to the appointment's fields of those
  names), or cancels it for a form of one's own.
- Writes go where the appointments come from: into the array (pushed, assigned, spliced) or through the data source's
  adapter. `onAppointmentAdding` / `Updating` / `Deleting` may cancel or set a `promise` to wait; while one saves
  the appointment is locked; `onDataError` tells when saving failed, and it shows as it was.
- `editing` (`false`: read only; or `allowAdding`, `allowUpdating`, `allowDeleting`, `allowDragging`,
  `allowResizing`, `allowCopying`, `confirmDelete`), an appointment's own `allowDrag`, `allowResize`, `allowEdit`,
  `allowDelete` winning. `onMoveStart` / `onMoving` / `onMoveEnd` and `onResizeStart` / `onResizing` / `onResizeEnd`
  (cancel on `…ing` marks a place it may not go). Methods `addAppointment`, `updateAppointment`, `deleteAppointment`,
  `showAppointmentForm`, `showTooltip`, `hideTooltip`.
- A scheduler's data source must load `'all'` (it warns otherwise): a page of rows would leave appointments of the
  days shown out. The milestone 1 example used `'page'`; fixed.
- A box carries its text, colour and disabled state from the layout, so a plain object changed by a data source
  reaches it too. Narrow boxes cut their text short on one line instead of breaking words.
- Docs page `/scheduler/editing`; `e2e/checks/58-scheduler-editing.mjs`.

### Scheduler, milestone 3: recurrence and time zones

- **Recurrence rules (RFC 5545), the kit's own engine** (`src/parts/recurrence/`, DOM-free, exported):
  `parseRecurrenceRule` / `formatRecurrenceRule` (`FREQ` daily to yearly, `INTERVAL`, `COUNT`, `UNTIL`, `BYDAY`
  with `2MO` and `-1FR`, `BYMONTHDAY`, `BYMONTH`, `BYYEARDAY`, `BYWEEKNO`, `BYSETPOS`, `WKST`, `BYHOUR`,
  `BYMINUTE`, `BYSECOND`; parts it does not read are kept), `recurrenceDates` (the times in a range only, on the
  wall clock, skipping the steps before the range when there is no count), `describeRecurrence` (the rule in plain
  words, en and tr), exception dates (`readRuleDates`, `addRuleDate`, `filterRuleDates`, `parseRuleDate`,
  `formatRuleDate`). Tested with the RFC's examples, leap years and the 31st.
- **Time zones** (`src/parts/dates/time-zone.ts`, `TimeZone`, `Intl` only): moments and wall clock times both ways,
  a time the clock skips moved on by the gap, one it shows twice taken as the first (or the later). Scheduler
  `timeZone` puts the days and hours on a zone's clock; a series repeats on its start's zone
  (`fields.startTimeZone`); a box on the night summer time changes reaches its end's row and is never shorter than
  it lasts.
- **Series in the scheduler:** `fields.recurrenceRule`, `recurrenceException` (`EXDATE`), `recurrenceId` (an
  occurrence changed apart names its series' key), `startTimeZone`, `endTimeZone`. Only the days shown are
  expanded; each occurrence is an object of its own, kept while it stays on screen.
- **Changing a series:** a drag, the keys, the form and Delete ask "this one / this and the following / the whole
  series" (`MxForm` + `FormLayout` with radio buttons; `seriesEdit` answers without asking; `onSeriesAsking` may
  answer, narrow or cancel; `onSeriesAnswered`). This one: a new appointment in its place and its time left out of
  the series. This and the following: the series ends before it (`UNTIL`, or the count split) and a new series
  goes on. The whole series: every occurrence moves as this one did (a weekly series moved a day moves its
  weekdays). The update and delete events carry `scope` and `series`; `onAppointmentUpdated` gives `added`.
- **Through the data layer:** a change to a series is written one write after another through the adapter (new rows,
  then changes, then deletes). When a later write fails the earlier ones are taken back through the adapter;
  `onDataError` now has `saved`, `unsaved` and `undone`, and the live region says when part of a change stayed
  saved. A deleted series takes its changed occurrences, asked of the adapter (loaded or not). `rangeFilter(range,
  fields)` builds the data layer's filter for a range with the series that began before it; `remoteFiltering`
  uses it (the old filter left such series out).
- **`RecurrenceEditor`** (exported, also in the appointment form, `editing.allowRecurrence`): the repeat list, every
  how many, the weekday buttons, a day of the month or a weekday by its place, the month, the end; it reads and
  writes the rule (`value`, `x-model`) and says it in words. With `editing.allowTimeZones` the form has one
  searchable time zone picker (`Intl`'s zones) and a box "Separate end time zone" (`separateEndZone`, an item like
  the others): checked, a second picker sets the end's zone, and an appointment whose end zone differs opens
  with it checked; unchecked, the end follows the start's zone. Each picker has the whole row (a zone's name is
  long), the box its own row under it; the field's tooltip gives the whole name.
- **Marks:** an occurrence carries a series mark, one changed apart an exception mark (units `series-mark`,
  `exception-mark`; glyphs `repeat`, `repeat-off`; Material draws none; `recurrenceMarks`).
  The tooltip says how it repeats (unit `tooltip-repeat`) and the time on the appointment's own clock.
- Methods `seriesOf`, `isOccurrence`, `isException`, `occurrencesOf`, `recurrenceText`, `askSeries`;
  `updateAppointment` and `deleteAppointment` take a `scope`.
- Token schema `recurrence-editor.json` (units `editor`, `days-label`, `days`, `summary`; the weekday buttons'
  place `day-button`), values in every language. The seven weekday buttons are of one width, the widest name's
  (measured in en, tr, de, fr, el, ta and ar); Fluent draws them as small rounded toggle buttons.
- An appointment's text stands out on its fill in every language and theme, at rest, under the pointer and open:
  `appointment-text-auto` takes black or white by the fill (Material, whose boxes take the appointment's own
  colour), and the time takes the title's colour under the pointer and open (`appointment-time` `hover`, `open`).
- Docs page `/scheduler/recurrence` (one example from a data source); `e2e/checks/60-scheduler-recurrence.mjs`.

### Scheduler, milestone 4: resources, groups and the form

- **Resources** (`resources: SchedulerResource[]`): a kind's `field` (one value, or a list with `allowMultiple`),
  `label`, `items` (an array, or a data source loaded once and followed), `valueExpr`, `displayExpr`, `colorExpr`,
  `useColorAsDefault`, `parentExpr`, and an item's own `workStartHour`, `workEndHour`, `workDays` (through
  `…Expr`). Resources colour the appointments (the kind marked, else the first kind whose item has a colour; an
  appointment's own `color` wins; in a group, the group's item). An item's own `allowDrag`, `allowResize`,
  `allowEdit`, `allowDelete` win over `editing` for its appointments. The tooltip has a line per kind.
- **Groups** (`groups`, a view's own `groups`): the columns of the day, week, work week and month views split by
  resource, nested (a room over its people; `parentExpr` keeps a person under their own room), with a row of heads
  per level; `groupByDate` puts the groups under each date (a single day shows its date over the groups).
  `resourceHeaderTemplate` draws a head. Cells name their group (`aria-label`), `selectedCells` and the cell events
  carry `resources`, a new appointment from a cell gets its group's values. A bar under groups by date is cut into a
  piece per day. The model (`SchedulerModel`) is DOM-free: `groups`, `columns`, `dates`, `heads`, kept in place.
- **Moving between groups:** a drag, and `Alt+Shift+ArrowLeft` / `ArrowRight` on an appointment (`keys.previousGroup`
  / `nextGroup`, mirrored right to left), change the resource fields; in a list only the value of the group it
  leaves changes. `DragEventArgs.resources`, `AppointmentClickEventArgs.group`, `AppointmentTemplateContext.group`.
- **Availability:** `blockedTimes` (`{ start, end, text?, allDay?, recurrenceRule?, resources? }`) mark their cells
  (`data-blocked`, read out); `allowOffHours: false` keeps what the user moves, resizes or saves in the work hours
  (of its resources, else the scheduler's); `allowOverlap: false` keeps it off another appointment of its group,
  and a function there decides the whole check (`SchedulerTimeCheck`: `overlapping`, `blocked`, `offHours`). A drag
  or a move by the keys shows where it may not go (`onMoving` / `onResizing` start with `cancel` set there);
  the form says why it cannot save. `checkTime()`, `resourcesOf()`.
- **The form:** each kind gets a picker (`DropDown`, or `TagBox` for several), each item with its colour.
  `editing.form` (`SchedulerForm`): `items` by name (`text`, `start`, `end`, `allDay`, `timeZone` or its three items,
  `recurrenceRule`, `description`, a resource's field) or items of your own, groups and tabs, `columns`,
  `minColumnWidth`, `labelMode`, `title`, `width`. An item of a built-in's field changes it (its rules add); its
  `visible`, `readOnly`, `enabled`, `required`, `label`, `helpText`, `rules` may be functions of the form
  (`AppointmentFormContext`: `appointment`, `data`, `isNew`). `editor` may be a function (any component taking an
  editor's props) and `template` any MotifJS component. `onFormOpening` gets the items made and may cancel.
- **`FormLayout`:** `tabs` items (every tab checked; a check shows the tab of the first field that failed), `editor`
  as a function, `template(context)` with `{ data, field, validationGroup }`, `editor: 'tagbox'`.
- **Data:** `rangeFilter(range, fields, { resources })` (`RangeFilterOptions`) asks for the resources shown too; a
  scheduler grouped by a field of one value uses it with `remoteFiltering`.
- Units `group-header` (`inner`, `month`), `group-swatch`, `group-divider` (`inner`, `head`), `unavailable` (`all-day`,
  `month`), `drop-mark` (`bar`, `chip`), `resource-swatch` (`tooltip`), `tooltip-resource-label`,
  `tooltip-resource-item`; the cell's `blocked` state; the glyph `blocked`. Material draws no divider and no drop
  mark, Lounge no hatch.
- **Text that reads on any colour:** an appointment's title and time read on its fill whatever the colour, in
  every language and theme. Black or white (`appointment-text-auto`) is chosen by contrast (the fill's luminance
  from 0.179 up takes black; it was a lightness of 0.65, which gave white on mid colours such as `#00838f`).
  A language's ink that would not stand out 4.6 times is made darker on a light fill or lighter on a dark one just
  as far as needed, its hue kept; one that does is left as it is. The time's colours are plain tokens now
  (`appointment-time-tone`, `-hover`, `-open`), read on the fill the same way. Measured in check 61 on 24 hues at 5
  lightnesses, 6 greys and the docs' colours, on a box, a bar and a chip, in six states: at least 4.56:1.
- The layout's column variables are `--_columns` and `--_column` (they were `--_days` and `--_day`).
- Docs pages `/scheduler/resources` and `/scheduler/form`; `e2e/checks/61-scheduler-resources.mjs` and
  `62-scheduler-form.mjs`.

### Scheduler, milestone 5: timelines, the agenda and big data

- **Timeline views** `timelineDay`, `timelineWeek`, `timelineWorkWeek`, `timelineMonth`: a row per group (one without
  groups), nested groups in levels of a resource column, the time along the row (mirrored right to left). The scale
  has two tiers (the days over their hours; the months over their days) and stays at the top while the rows scroll;
  the resource column stays at the start while the time scrolls; a long day's date stays in view. Appointments at
  the same time stack in lanes of their row and the row grows; each row is laid out on its own. The current time,
  blocked times and the hours outside work carry over; cells stretch to fill the room when they are few.
  `maxAppointmentsPerCell` (a number) keeps that many lanes and says "+N more" per day.
- **Everything of milestones 2–4 in the timeline:** a drag along the row and to another row (its resources change),
  both ends resize, a copy with Ctrl, the drop mark; the keys over the cells (Left / Right along the time, Up / Down
  between rows, Home / End, Ctrl + Home / End, PageUp / PageDown, past the end the view moves on) and on an
  appointment (Left / Right a snap step, Up / Down to the row above or below, Shift for its end, Enter saves); the
  form, the tooltip, recurrence, time zones, availability. Cells read their group, date and time.
- **Agenda** (`agenda`, `agendaDuration`, default 7, component-wide and per view): the coming days with their
  appointments in time order (the ones taking the day first; one that lasts days on each of them), days with none
  left out, grouped by resource with `groups`, "No appointments" (`uiLocale`) when empty. A list box: Up / Down,
  Home / End, PageUp / PageDown move over the rows (the focused one is selected), Space shows the tooltip, Enter the
  form, Delete deletes; `keys.agendaView` (`A`).
- **Big data:** a timeline's rows go through `Virtualization` when they are many (each as tall as its lanes, worked
  out by the model from the lane's measured height); the cells and appointments along the time, and the columns of
  a day or a week with many groups, are built from a window the model keeps (`setWindow`, `shownTicks`,
  `shownColumns`, `shownTimed`, `shownHeads`), moved on by a few cells as the view scrolls. `scrolling: 'auto' |
  'standard' | 'virtual'` (component-wide and per view; `'auto'` turns virtual past about 2,000 cells). A drag lays
  out only the rows it touches; the appointments are read once for every layout until they change; groups are found
  by key. Measured in development (DevTools on), 1,440 × 900: 1,000 rows × 10,000 appointments in a timeline week
  show in about 0.6 s with about 850 elements and scroll at 55–60 fps both ways (dragging 50–60 fps); a week of 200
  groups (1,400 columns, 4,000 appointments) shows in about 0.75 s with about 2,700 elements, 60 fps down, 40–58 fps
  sideways (between runs), 45 fps dragging.
- **Settings per view:** `startDate` (intervals counted from it), `agendaDuration`, `scrolling`, and every
  template: a view's own wins, `null` there turns it off.
- **Narrow boxes:** in a row the text in front stays whole and the one after gives way; a short box and a box on a
  timeline read their title first, before the time. The time no longer runs under the series mark in a narrow box
  (it did in the week view too).
- **Templates** (`SchedulerTemplates`, component-wide and per view): `appointmentTemplate`,
  `appointmentTooltipTemplate` (`TooltipTemplateContext`), `dataCellTemplate` (`CellTemplateContext`),
  `dateCellTemplate` (`DateTemplateContext`), `timeCellTemplate` (`TimeTemplateContext`), `resourceHeaderTemplate`,
  `agendaRowTemplate` (`AgendaRowContext`), `moreListTemplate` (`MoreListContext`).
- **Methods:** `scrollTo(date, resources?)`; `scrollToTime` scrolls a timeline along.
- Units `timeline-row` (`first`), `timeline-divider` (`inner`), `resource-cell` (`inner`, `first`, `continued`),
  `timeline-corner`, `timeline-corner-label`, `scale`, `scale-upper` (`today`), `scale-lower` (`day-start`, `day`,
  `weekend`, `today`), `agenda`, `agenda-group` (`first`), `agenda-resource`, `agenda-day` (`today`),
  `agenda-weekday` (`today`), `agenda-month`, `agenda-row` (`hover`, `selected`, `open`, `focus`, `past`,
  `disabled`), `agenda-content`, `agenda-time`, `agenda-dot`, `agenda-text`, `agenda-empty`; the cell's `line`,
  `line-hour`, `line-day`, the appointment's `line`, `line-before`, `line-after`, the day number's `scale` and
  `agenda`, the group swatch's `resource`; `now` and `now-dot` stand up in a timeline (turned). Plain tokens
  `timeline-cell-width`, `timeline-resource-width`, `timeline-lane-size`, `timeline-row-min-height`,
  `agenda-time-width`. Material draws no row divider and an agenda with a day's number in a
  circle, rows lit whole, a dot); Fluent a colour bar on an agenda row.
- Docs pages `/scheduler/timeline`, `/scheduler/agenda`, `/scheduler/big-data`; `e2e/checks/63-scheduler-timeline.mjs`,
  `64-scheduler-agenda.mjs`, `65-scheduler-big-data.mjs` (the numbers against limits).

### Scheduler, milestone 6: tablet, phone, touch, iCalendar and print

- **Presentation by screen, the same model** (as the TabDocumentManager): `presentation: 'auto' | 'desktop' |
  'tablet' | 'phone'`, `phoneWidth` (560), `tabletWidth` (1024), `tabletWhen` (`'touch'`: under `tabletWidth` only on
  a screen whose pointer is a finger, `(pointer: coarse)` followed live; `'width'`), `currentPresentation`,
  `onPresentationChanging` (cancellable) and `onPresentationChanged`. The appointments, views and date stay; only
  how they show changes.
- **As on a phone:** `phoneView` (default `'agenda'`, a day when the views have none; `null` keeps the view; going
  back it shows the view it had, unless the user chose another), `tabletView` (default `null`). The bar is compact:
  the month as the title (with its year when it is not this year; the calendar opens from it), Today as an icon, one
  menu of the views; no steps (a swipe and the month's calendar move, as phone calendars do; N and P still work).
  The tooltip is an `ActionSheet` (the text, the time and how it repeats; Edit, Delete; with a tooltip template a
  `BottomSheet` holding it), the form a full-height `BottomSheet` in one column (`FormOpeningEventArgs.form` is the
  sheet there). A narrower ruler and resource column so a week fits; the agenda writes a row's time under its text.
  Every view works at every size.
- **Touch** (`SchedulerTouch`, every listener on the scheduler before a finger lands):
  - a long press lifts an appointment (the `lifted` state) and drags it; let go, it stays selected with a handle in
    the middle of its start and its end edge (`resize-grip`); a finger on a handle resizes at once; a tap elsewhere
    puts it down. On another appointment an edge is a long press to move it, not a resize;
  - `swipeNavigation` (default `true`): a swipe sideways goes to the next or the previous days (mirrored right to
    left) past a quarter of the view or as a flick; a view that can still scroll that way scrolls first. The view
    follows the finger and an edge mark (`swipe-edge`) shows where the next days come from, `ready` when letting go
    moves on;
  - `pinchZoom` (default `true`) zooms the time scale: the hours of the day
    views (the time between the fingers stays there) and the cells of a timeline. `timeZoom` (0.5 to 4) is the
    setting it writes; `onTimeZoomChanging` (cancellable, the page zooms instead) and `onTimeZoomChanged`;
  - scrolling stays native; no click after a drag or a swipe; a long press opens no page menu; `data-touch` marks the
    scheduler while a finger is in use, so no hover look stays after a touch (the hover states and rules are written
    `:where(.mx-scheduler:not([data-touch]))`, the same specificity);
  - a finger selects one cell; a second tap on it opens the form for a new appointment (a double tap opens one form).
  - On a touch screen the bar takes the language's large buttons (`phone-bar-size` as on a phone: Material's top app
    bar takes its 40 px buttons), the agenda rows `touch-target`, the lines of the month and the all-day panel
    `touch-lane-size`.
- **iCalendar (RFC 5545):** `exportICalendar({ range: 'visible' | 'all' | { start, end }, appointments, name })` returns
  the text; `importICalendar(text)` resolves to `{ added, updated, failed }`. Events `onICalendarExporting`
  (cancellable, `appointments` changeable), `onICalendarExported`, `onICalendarImporting` (cancellable, the values read
  changeable), `onICalendarImported`. Written: `UID` (the key), `DTSTAMP`, `DTSTART` / `DTEND` with `TZID` (all-day as
  `VALUE=DATE`), `SUMMARY`, `DESCRIPTION`, `RRULE` (a wall clock `UNTIL` in UTC), `EXDATE`, `RECURRENCE-ID` (an
  occurrence changed apart, under its series' UID: the left-out time of the series nearest to it), a `VTIMEZONE` for
  each zone used. Read: the same, folded lines, escaped text, `TZID` (an IANA name, else the file's `VTIMEZONE`, as
  Windows zone names), UTC and floating times, `DURATION`, a cancelled occurrence left out of its series. Import
  goes through the editor and the store: `onAppointmentAdding` first, a data source gets the adds through its
  adapter; an event whose UID is an appointment's key changes it.
- **The iCalendar part** (`src/parts/icalendar/`, DOM-free, exported): `parseICalendar`, `writeICalendar`,
  `timeZoneLines` (a zone's `VTIMEZONE` from `Intl`: a yearly `RRULE` when every change follows one, else `RDATE`s),
  `icalendarMoment`, and the types `ICalendar`, `ICalendarEvent`, `ICalendarDate`, `ICalendarProperty`,
  `ICalendarTimeZone`, `ICalendarObservance`, `ICalendarWriteOptions`.
- **Print:** a print stylesheet and `print()` (`onPrinting` cancellable, `onPrinted`). On paper (the browser's print
  too: `beforeprint`) the scheduler is built whole (a virtual view turns standard), nothing scrolls, every hour, row
  and column shows, a week of the month, a timeline row, an agenda day and an appointment are not split between
  pages, the colours are kept (`print-color-adjust: exact`), the bar and the now line are left out. `print()` prints
  this scheduler alone (`data-mx-print-one` on the page while the dialog is open).
- Units `resize-grip` (`active`; turned down the side of a bar), `swipe-edge` (`ready`), `swipe-icon` (`previous`,
  `ready`); new states: the appointment's `lifted`, `selected`, `print`, the bar's `phone`, the scheduler's `print`.
  Plain tokens `touch-target`, `touch-lane-size`, `phone-ruler-width`, `phone-column-min-width`,
  `phone-timeline-resource-width`, `phone-bar-size`, `swipe-inset`, `grip-ring`, `grip-ring-mix`. Places
  `today-icon-button`, `view-menu-button`, `tooltip-sheet`, `form-sheet`.
- Docs pages `/scheduler/mobile` (presentations, a phone-sized frame, a finger) and `/scheduler/icalendar` (export,
  import, print); `e2e/checks/66-scheduler-mobile.mjs`, `67-scheduler-icalendar.mjs`.
- **Memory:** a `Button` disposes its `dropDown` content with itself. Until its popup first opened the content was in
  no tree, so nothing disposed it: the scheduler's date calendar kept the whole scheduler (its model, every
  appointment) after the page was left, 13–18 MB a visit on the big-data page. A sweep of every docs page now finds
  no growth over 0.5 MB a visit.

### Design languages, step 1: what lets a language change everything

Any design system, or a new version of one, is added as files only and looks like its source.

- Glyphs are names: `core/glyphs.ts` returns `span.mx-glyph[data-icon]` (the same helpers), drawn by CSS as a mask
  of `--mx-icon-<name>` in the text colour. The kit's set is `tokens/icons/kit.icons.json`; a language brings its own
  in `tokens/icons/<language>.icons.json`, built by `scripts/build-icons.mjs` (part of `npm run tokens`) into
  `src/generated/icons.css`. The datagrid's drag handle uses the set too (`dragDots`).
- `core/press-origin.ts`: a part with `data-mx-press` gets `data-pressed` and `--_press-x` / `--_press-y` while it
  is pressed (keys press from its middle), for a language's state layer or ripple.
- `core/look-watch.ts` `onLookChanged`: a design language, theme or density changed anywhere. Toolbar (its overflow),
  the option lists, TreeView, TextArea and DataGrid's action widths measure again; a toolbar switched to Material at
  run time now moves what does not fit into its menu.
- DataGrid's per-column rules (hidden columns, alignment, sticky offsets and edges) are in `@layer mx.components`,
  so a language's stylesheet can change their look.
- stylelint: the files of a component made ready for any language take no literal length (`LOSSLESS` in
  `stylelint.config.mjs`).
- `e2e/language-diff.mjs`: from a fingerprint, how much of each component is the same in every language.
