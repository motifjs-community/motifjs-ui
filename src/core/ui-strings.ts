/** The strings the controls display on their own. `{min}` and `{max}` are filled in. */
export interface UiStrings {
  moreOptions: string;
  clear: string;
  showPassword: string;
  hidePassword: string;
  increase: string;
  decrease: string;
  close: string;
  loading: string;
  noItems: string;
  /** A value that is not in the list's source. */
  notInList: string;
  search: string;
  notifications: string;
  previousMonth: string;
  nextMonth: string;
  previousYear: string;
  nextYear: string;
  previousYears: string;
  nextYears: string;
  today: string;
  chooseDate: string;
  chooseTime: string;
  week: string;
  invalidDate: string;
  invalidTime: string;
  minimum: string;
  maximum: string;
  loadFailed: string;
  retry: string;
  ok: string;
  cancel: string;
  yes: string;
  no: string;
  minimize: string;
  maximize: string;
  restore: string;
  resize: string;
  selectAll: string;
  /** `{text}` is the item's text. */
  removeItem: string;
  /** `{count}` is the number of items not shown. */
  moreItems: string;
  presenceOnline: string;
  presenceAway: string;
  presenceBusy: string;
  presenceOffline: string;
  /** `{name}` is the person's name, `{presence}` one of the presence texts. */
  avatarPresence: string;
  /** The check box of a selectable card. `{title}` is the card's title. */
  cardSelect: string;
  /** A rating's value for screen readers. `{value}` and `{max}` are numbers. */
  ratingValue: string;
  ratingNone: string;
  /** A pagination's page sizes. The grid's pager uses rows (`gridPageSize`). */
  pagerPageSize: string;
  /** A pagination's place when only its pages are given, not its items. */
  pagerPageOf: string;
  breadcrumb: string;
  /** The button of a breadcrumb's pages that do not fit. */
  breadcrumbMore: string;
  chooseColor: string;
  colorArea: string;
  /** `{s}` and `{v}` are percentages, from 0 to 100. */
  colorAreaValue: string;
  colorHue: string;
  colorAlpha: string;
  colorHex: string;
  colorRed: string;
  colorGreen: string;
  colorBlue: string;
  colorPresets: string;
  colorPick: string;
  /** `{count}` is the number of avatars a group does not show. */
  avatarGroupMore: string;
  required: string;
  invalidEmail: string;
  invalidUrl: string;
  invalidFormat: string;
  tooShort: string;
  tooLong: string;
  outOfRange: string;
  tooSmall: string;
  tooLarge: string;
  noMatch: string;
  incomplete: string;
  invalid: string;
  /** DataGrid. `{count}`, `{page}`, `{title}`, `{position}` and `{width}` are filled in. */
  gridLabel: string;
  gridNoRows: string;
  gridSomeRowsFailed: string;
  gridRecords: string;
  gridRecordsLoaded: string;
  gridLoadingMore: string;
  gridLoadMoreFailed: string;
  gridPager: string;
  gridFirstPage: string;
  gridPreviousPage: string;
  gridNextPage: string;
  gridLastPage: string;
  gridPageOf: string;
  gridPage: string;
  gridPageCount: string;
  gridPageNumber: string;
  gridPageButton: string;
  gridPageSize: string;
  gridPageSizeAll: string;
  gridColumnMenu: string;
  gridSortAscending: string;
  gridSortDescending: string;
  gridClearSort: string;
  gridPinStart: string;
  gridPinEnd: string;
  gridUnpin: string;
  gridAutoSize: string;
  gridAutoSizeAll: string;
  gridMoveColumn: string;
  gridResizeColumn: string;
  gridHideColumn: string;
  gridColumns: string;
  gridResetLayout: string;
  gridCompactRows: string;
  gridSortedAscending: string;
  gridSortedDescending: string;
  gridSortCleared: string;
  gridMovingHint: string;
  gridMovedTo: string;
  gridResizingHint: string;
  gridWidthIs: string;
  gridColumnHidden: string;
  gridColumnShown: string;
  gridNewRow: string;
  gridSaveChanges: string;
  gridDiscardChanges: string;
  gridSaveErrors: string;
  gridNextError: string;
  gridRowStatus: string;
  gridStatusNew: string;
  gridStatusChanged: string;
  gridStatusRemoved: string;
  gridStatusSaving: string;
  gridStatusFailed: string;
  gridInvalidNumber: string;
  gridEmptyOption: string;
  gridValueRange: string;
  gridQuarter: string;
  gridRowAdded: string;
  gridRowSaved: string;
  gridValueChecked: string;
  gridValueUnchecked: string;
  gridValueMixed: string;
  gridToggleAll: string;
  gridRowRemoved: string;
  gridChangesSaved: string;
  gridFixErrors: string;
  gridSaveFailed: string;
  gridActions: string;
  gridMoreActions: string;
  gridRowMenu: string;
  gridMoreActionsForRow: string;
  gridActionCount: string;
  gridActionCountLabel: string;
  gridActionsForRow: string;
  gridActionsForSelectedRow: string;
  gridActionsForSelectedRows: string;
  gridActionRunning: string;
  gridActionProgress: string;
  gridActionStop: string;
  gridActionDone: string;
  gridActionPartly: string;
  gridActionFailed: string;
  gridActionStopped: string;
  gridEdit: string;
  gridDelete: string;
  gridRestore: string;
  gridAddChildRow: string;
  gridDeleteHasChildren: string;
  gridSave: string;
  gridCancelEdit: string;
  gridRowInvalid: string;
  gridColumnMessage: string;
  gridConfirmDelete: string;
  gridConfirmDeleteRows: string;
  gridConfirmDeleteTitle: string;
  gridEditRowTitle: string;
  gridNewRowTitle: string;
  gridSelectRow: string;
  gridSelectAll: string;
  gridSelectPage: string;
  gridSelectLoaded: string;
  gridSelectedCount: string;
  gridFilterFor: string;
  gridFilterFrom: string;
  gridFilterTo: string;
  gridFilterCondition: string;
  gridFilterValues: string;
  gridClearFilter: string;
  gridClearFilters: string;
  gridNoMatches: string;
  gridApply: string;
  gridAll: string;
  gridOpContains: string;
  gridOpStartsWith: string;
  gridOpEndsWith: string;
  gridOpEquals: string;
  gridOpNotEquals: string;
  gridOpLess: string;
  gridOpLessOrEqual: string;
  gridOpGreater: string;
  gridOpGreaterOrEqual: string;
  gridOpBetween: string;
  gridOpBlank: string;
  gridOpNotBlank: string;
  gridCopiedCell: string;
  gridCopiedRows: string;
  gridCopyUseExport: string;
  gridPasted: string;
  gridNothingPasted: string;
  gridExport: string;
  gridExporting: string;
  gridExported: string;
  gridExportFailed: string;
  gridExportCanceled: string;
  gridExportAll: string;
  gridExportSelectedRows: string;
  gridExportProgress: string;
  gridExportCancel: string;
  gridFormatXlsx: string;
  gridFormatCsv: string;
  gridFormatPdf: string;
  gridLookupMissing: string;
  gridLookupLoading: string;
  gridLookupNoMatch: string;
  gridLookupSeveral: string;
  gridToolbar: string;
  gridSearch: string;
  gridSearchPlaceholder: string;
  gridSearchResults: string;
  gridColumnChooser: string;
  gridGroupPanel: string;
  gridGroupPanelEmpty: string;
  gridGroupByColumn: string;
  gridUngroup: string;
  gridUngroupAll: string;
  gridGroupedBy: string;
  gridUngroupedBy: string;
  gridGroupingCleared: string;
  gridGroupText: string;
  gridGroupCount: string;
  gridGroupChipAscending: string;
  gridGroupChipDescending: string;
  gridGroupChipHint: string;
  gridDetails: string;
  gridDetailsOf: string;
  gridAdaptive: string;
  gridDragColumn: string;
  gridDragRow: string;
  gridRowMoved: string;
  gridRowMovedTo: string;
  gridRowDroppedOnto: string;
  gridRowMoveFirst: string;
  gridRowMoveLast: string;
  gridTreeRowMoved: string;
  gridTreeRowNoIndent: string;
  gridTreeRowNoOutdent: string;
  gridRowDragCanceled: string;
  gridRowsSelected: string;
  gridCellsSelected: string;
  gridCellRangesSelected: string;
  gridCellSelectionCleared: string;
  gridDragSelectCanceled: string;
  gridCopiedCells: string;
  gridCopyNotLoaded: string;
  gridCellsCleared: string;
  gridHideBand: string;
  gridAdaptiveOf: string;
  gridSummarySum: string;
  gridSummarySumOtherColumn: string;
  gridSummaryMin: string;
  gridSummaryMinOtherColumn: string;
  gridSummaryMax: string;
  gridSummaryMaxOtherColumn: string;
  gridSummaryAvg: string;
  gridSummaryAvgOtherColumn: string;
  gridSummaryCount: string;
  gridSummaryCountDistinct: string;
  gridSummaryCountDistinctOtherColumn: string;
  gridSummarySeparator: string;
  gridTotalSummary: string;
  filterBuilderLabel: string;
  filterBuilderAnd: string;
  filterBuilderOr: string;
  filterBuilderNotAnd: string;
  filterBuilderNotOr: string;
  filterBuilderNot: string;
  filterBuilderAdd: string;
  filterBuilderAddCondition: string;
  filterBuilderAddGroup: string;
  filterBuilderRemoveCondition: string;
  filterBuilderRemoveGroup: string;
  filterBuilderEnterValue: string;
  filterBuilderGroupLabel: string;
  filterBuilderFieldLabel: string;
  filterBuilderOperationLabel: string;
  filterBuilderValueLabel: string;
  filterBuilderValueOf: string;
  filterBuilderFrom: string;
  filterBuilderTo: string;
  filterBuilderTrue: string;
  filterBuilderFalse: string;
  filterOpEquals: string;
  filterOpNotEquals: string;
  filterOpLess: string;
  filterOpLessOrEqual: string;
  filterOpGreater: string;
  filterOpGreaterOrEqual: string;
  filterOpContains: string;
  filterOpNotContains: string;
  filterOpStartsWith: string;
  filterOpEndsWith: string;
  filterOpBetween: string;
  filterOpAnyOf: string;
  filterOpNoneOf: string;
  filterOpBlank: string;
  filterOpNotBlank: string;
  gridFilterPanel: string;
  gridFilterPanelCreate: string;
  gridFilterPanelClear: string;
  gridFilterPanelEnable: string;
  gridFilterPanelEdit: string;
  gridFilterBuilderTitle: string;
  /** TabDocumentManager. `{n}` is a group's number, `{title}` a document's title. */
  tabDocsGroup: string;
  tabDocsTabs: string;
  tabDocsEmpty: string;
  tabDocsUnsaved: string;
  tabDocsSplitRight: string;
  tabDocsMaximize: string;
  tabDocsRestore: string;
  tabDocsGroupActions: string;
  tabDocsResize: string;
  tabDocsOpened: string;
  tabDocsClosed: string;
  tabDocsMoved: string;
  tabDocsSplit: string;
  tabDocsGroupClosed: string;
  tabDocsMaximized: string;
  tabDocsRestored: string;
  tabDocsCloseOthers: string;
  tabDocsCloseRight: string;
  tabDocsCloseLeft: string;
  tabDocsCloseSaved: string;
  tabDocsCloseAll: string;
  tabDocsCloseGroup: string;
  tabDocsKeepOpen: string;
  tabDocsPin: string;
  tabDocsUnpin: string;
  tabDocsSplitUp: string;
  tabDocsSplitDown: string;
  tabDocsSplitLeft: string;
  tabDocsMoveNext: string;
  tabDocsMovePrevious: string;
  tabDocsCopyTitle: string;
  tabDocsNewDocument: string;
  tabDocsReopenClosed: string;
  tabDocsLock: string;
  tabDocsUnlock: string;
  tabDocsOpenList: string;
  /** The "…" button with tabs out of view. `{n}` is their number. */
  tabDocsOpenListHidden: string;
  /** The "…" button of a compact bar: the documents and the buttons that are not in the bar. */
  tabDocsBarMenu: string;
  tabDocsBarMenuHidden: string;
  tabDocsRecent: string;
  tabDocsPinState: string;
  tabDocsPreviewState: string;
  tabDocsLockState: string;
  tabDocsInGroup: string;
  tabDocsPinned: string;
  tabDocsUnpinned: string;
  tabDocsKept: string;
  tabDocsLocked: string;
  tabDocsUnlocked: string;
  tabDocsMoveTo: string;
  tabDocsMoveGroupTo: string;
  tabDocsCopied: string;
  tabDocsGroupMoved: string;
  tabDocsDragCanceled: string;
  tabDocsMoveStart: string;
  tabDocsMoveGroupStart: string;
  tabDocsPlaceInto: string;
  tabDocsPlaceLeft: string;
  tabDocsPlaceRight: string;
  tabDocsPlaceUp: string;
  tabDocsPlaceDown: string;
  tabDocsEdgeLeft: string;
  tabDocsEdgeRight: string;
  tabDocsEdgeUp: string;
  tabDocsEdgeDown: string;
  tabDocsPlaceRefused: string;
  tabDocsFloat: string;
  tabDocsDock: string;
  tabDocsDockLeft: string;
  tabDocsDockRight: string;
  tabDocsDockTop: string;
  tabDocsDockBottom: string;
  tabDocsAutoHide: string;
  tabDocsAutoHideOff: string;
  tabDocsMaximizeWindow: string;
  tabDocsRestoreWindow: string;
  tabDocsCloseWindow: string;
  tabDocsWindow: string;
  tabDocsAreaLeft: string;
  tabDocsAreaRight: string;
  tabDocsAreaTop: string;
  tabDocsAreaBottom: string;
  tabDocsResizeArea: string;
  tabDocsHiddenLeft: string;
  tabDocsHiddenRight: string;
  tabDocsHiddenTop: string;
  tabDocsHiddenBottom: string;
  tabDocsFloated: string;
  tabDocsDocked: string;
  tabDocsDockedBack: string;
  tabDocsAutoHidden: string;
  tabDocsAutoHideShown: string;
  tabDocsSlidOut: string;
  tabDocsWindowClosed: string;
  tabDocsWindowMaximized: string;
  tabDocsWindowRestored: string;
  tabDocsWindowKeys: string;
  tabDocsPlaceDockLeft: string;
  tabDocsPlaceDockRight: string;
  tabDocsPlaceDockTop: string;
  tabDocsPlaceDockBottom: string;
  tabDocsPlaceFloat: string;
  tabDocsNewWindow: string;
  tabDocsWindowToNewWindow: string;
  tabDocsMainWindow: string;
  tabDocsMovedToNewWindow: string;
  tabDocsMovedToMainWindow: string;
  tabDocsNewWindowClosed: string;
  tabDocsWindowBlocked: string;
  tabDocsDocuments: string;
  tabDocsPlaceNewWindow: string;
  tabDocsPlaceInWindow: string;
  tabDocsHide: string;
  tabDocsShowHidden: string;
  tabDocsCloseActive: string;
  tabDocsHideActive: string;
  tabDocsHidden: string;
  tabDocsShown: string;
  back: string;
  navigationMenu: string;
  navigation: string;
  appBarActions: string;
  otpIncomplete: string;
  signatureHere: string;
  signatureUndo: string;
  signatureName: string;
  signatureEmpty: string;
  signatureSigned: string;
  qrCodeLabel: string;
  barcodeLabel: string;
  /** Chart: its name, what a screen reader hears, its empty and failed states, and the table view. */
  chartName: string;
  chartRole: string;
  chartPlot: string;
  chartHelp: string;
  chartValue: string;
  chartEmpty: string;
  chartFailed: string;
  chartLegend: string;
  chartPosition: string;
  chartShowTable: string;
  chartShowChart: string;
  chartResetZoom: string;
  chartTime: string;
  /** Sparkline and Gauge: their names and what a screen reader hears. */
  sparklineName: string;
  sparklineSummary: string;
  gaugeName: string;
  gaugeValueIn: string;
  gaugeMark: string;
  gaugeMarkAt: string;
  barGaugeName: string;
  barGaugeBar: string;
  barGaugeSummary: string;
  chartShare: string;
  chartRange: string;
  chartPrices: string;
  /** BottomSheet, ActionSheet and Drawer: their names when they have no title, the sheet's handle and its heights. `{height}` is filled in. */
  sheetLabel: string;
  sheetHandle: string;
  sheetPeek: string;
  sheetHalf: string;
  sheetFull: string;
  sheetFit: string;
  sheetHeight: string;
  drawerLabel: string;
  /** AppMenu: its name when it has none, its close button, the button that goes back from a page to the list, and the search that finds nothing (`{text}` is filled in). */
  appMenuLabel: string;
  appMenuClose: string;
  appMenuBack: string;
  appMenuNoMatch: string;
  /** RibbonMenu: the name of its tabs when it has none, and the button beside a group's name (`{group}` is filled in). */
  ribbonMenuLabel: string;
  ribbonMenuMore: string;
  /** RibbonMenu's layout button: what it switches to. */
  ribbonMenuSimple: string;
  ribbonMenuClassic: string;
  /** RibbonMenu: the tab picker, the strip that shows the hidden menu, the quick commands and the context menu (`{name}` is filled in). */
  ribbonMenuTabs: string;
  ribbonMenuReveal: string;
  ribbonMenuQuick: string;
  ribbonMenuPin: string;
  ribbonMenuUnpin: string;
  ribbonMenuHide: string;
  ribbonMenuHideGroup: string;
  ribbonMenuMoveEarlier: string;
  ribbonMenuMoveLater: string;
  ribbonMenuMoveGroupEarlier: string;
  ribbonMenuMoveGroupLater: string;
  ribbonMenuShowHidden: string;
  ribbonMenuLayout: string;
  ribbonMenuLayoutClassic: string;
  ribbonMenuLayoutSimple: string;
  ribbonMenuDisplay: string;
  ribbonMenuDisplayAlways: string;
  ribbonMenuDisplayTabs: string;
  ribbonMenuDisplayAuto: string;
  ribbonMenuQuickStart: string;
  ribbonMenuQuickBelow: string;
  ribbonMenuQuickHidden: string;
  ribbonMenuReset: string;
  /** MenuBar: the menu that changes the bar (`{name}` is filled in). */
  menuBarHide: string;
  menuBarMoveLeft: string;
  menuBarMoveRight: string;
  menuBarMoveUp: string;
  menuBarMoveDown: string;
  menuBarShowHidden: string;
  menuBarReset: string;
  menuBarCustomize: string;
  /** What a menu of the user's own is called in the customizer, and the bar as a place to move to. */
  menuBarMenu: string;
  menuBarMenus: string;
  menuBarTop: string;
  /** The customizer of a menu bar (`{name}` is filled in). */
  customizerTitle: string;
  customizerItems: string;
  customizerCommands: string;
  customizerAddTo: string;
  customizerNewGroup: string;
  customizerRename: string;
  customizerDelete: string;
  customizerMoveUp: string;
  customizerMoveDown: string;
  customizerMoveTo: string;
  customizerReset: string;
  customizerResetAll: string;
  customizerName: string;
  /** The customizer's keyboard page (`{keys}` and `{names}` are filled in). */
  customizerKeyboard: string;
  /** The customizer of a flat list (a toolbar): adding, separators, what an item shows. */
  customizerAdd: string;
  customizerNewSeparator: string;
  customizerSeparator: string;
  customizerDisplay: string;
  customizerDisplayIcon: string;
  customizerDisplayText: string;
  customizerDisplayBoth: string;
  /** Toolbar: the menu that changes it (`{name}` is filled in), and its name in menus when it has no label. */
  toolbarHide: string;
  toolbarRemove: string;
  toolbarRemoveSeparator: string;
  toolbarAddSeparator: string;
  toolbarMoveLeft: string;
  toolbarMoveRight: string;
  toolbarMoveUp: string;
  toolbarMoveDown: string;
  toolbarDisplay: string;
  toolbarDisplayIcon: string;
  toolbarDisplayText: string;
  toolbarDisplayBoth: string;
  toolbarShowHidden: string;
  toolbarCustomize: string;
  toolbarReset: string;
  toolbarUnnamed: string;
  /** The name a toolbox's list of tools is read with when it is given none. */
  toolbox: string;
  /** A toolbox's search box: its label (read, not shown) and its placeholder. */
  toolboxSearch: string;
  /** What a toolbox says when no tool matches its search. */
  toolboxNoMatches: string;
  /** MenuBar, RibbonMenu and ContextMenu: sending a command to a toolbar (`{name}` is the toolbar's). */
  menuBarAddToToolbar: string;
  menuBarRemoveFromToolbar: string;
  /** ShortcutEditor, and the names of the kit's own keyboard shortcuts. `{keys}`, `{names}` and `{n}` are filled in. */
  shortcutEditorLabel: string;
  shortcutEditorPressKeys: string;
  shortcutEditorAssign: string;
  shortcutEditorRemoveKeys: string;
  shortcutEditorReset: string;
  shortcutEditorResetAll: string;
  shortcutEditorUsedBy: string;
  shortcutEditorFree: string;
  shortcutEditorChanged: string;
  shortcutEditorOther: string;
  shortcutsTabDocuments: string;
  shortcutsNotifications: string;
  shortcutsMenuBar: string;
  toasterFocusKey: string;
  toasterCloseAll: string;
  menuBarFocusKey: string;
  tabDocsKeyNextTab: string;
  tabDocsKeyPreviousTab: string;
  tabDocsKeyCloseTab: string;
  tabDocsKeyCloseAllTabs: string;
  tabDocsKeyCloseSavedTabs: string;
  tabDocsKeyFocusGroup: string;
  tabDocsKeySplitRight: string;
  tabDocsKeyRecentNext: string;
  tabDocsKeyRecentPrevious: string;
  tabDocsKeyGoBack: string;
  tabDocsKeyGoForward: string;
  tabDocsKeyReopenClosed: string;
  tabDocsKeyKeepOpen: string;
  tabDocsKeyTogglePin: string;
  tabDocsKeyShowOpenList: string;
  tabDocsKeyStripNext: string;
  tabDocsKeyStripPrevious: string;
  tabDocsKeyStripFirst: string;
  tabDocsKeyStripLast: string;
  tabDocsKeyCloseFocusedTab: string;
  tabDocsKeyHide: string;
  tabDocsKeyMoveTabLeft: string;
  tabDocsKeyMoveTabRight: string;
  tabDocsKeyMoveToNextGroup: string;
  tabDocsKeyMoveToPreviousGroup: string;
  tabDocsKeyMoveToGroupLeft: string;
  tabDocsKeyMoveToGroupRight: string;
  tabDocsKeyMoveToGroupUp: string;
  tabDocsKeyMoveToGroupDown: string;
  tabDocsKeyMoveTo: string;
  tabDocsKeyFloat: string;
  tabDocsKeyDock: string;
  tabDocsKeyDockLeft: string;
  tabDocsKeyDockRight: string;
  tabDocsKeyDockTop: string;
  tabDocsKeyDockBottom: string;
  tabDocsKeyToggleAutoHide: string;
  tabDocsKeyNextPart: string;
  tabDocsKeyPreviousPart: string;
  tabDocsKeyMoveWindow: string;
  tabDocsKeyMaximizeWindow: string;
  tabDocsKeyCloseWindow: string;
  tabDocsKeyMoveToNewWindow: string;
  tabDocsKeyMoveToMainWindow: string;
  tabDocsKeyResizeSmaller: string;
  tabDocsKeyResizeLarger: string;
  tabDocsKeyResizeMin: string;
  tabDocsKeyResizeMax: string;
  actionSheetLabel: string;
  /** TabDocumentManager on a tablet and a phone. `{kind}`, `{title}` and `{n}` are filled in. */
  tabDocsPresentation: string;
  tabDocsDesktop: string;
  tabDocsTablet: string;
  tabDocsPhone: string;
  tabDocsPhoneTitle: string;
  tabDocsPhoneCount: string;
  tabDocsPhoneList: string;
  tabDocsPhoneSearch: string;
  tabDocsPhoneTools: string;
  /** Scheduler. `{count}`, `{date}`, `{text}`, `{time}`, `{range}` and `{view}` are filled in. */
  schedulerLabel: string;
  schedulerPrevious: string;
  schedulerNext: string;
  schedulerViews: string;
  schedulerDay: string;
  schedulerWeek: string;
  schedulerWorkWeek: string;
  schedulerMonth: string;
  schedulerTimelineDay: string;
  schedulerTimelineWeek: string;
  schedulerTimelineWorkWeek: string;
  schedulerTimelineMonth: string;
  schedulerAgenda: string;
  schedulerAllDay: string;
  schedulerTimes: string;
  schedulerAppointments: string;
  schedulerMore: string;
  schedulerMoreLabel: string;
  schedulerNoTitle: string;
  schedulerAppointment: string;
  schedulerContinues: string;
  schedulerNow: string;
  schedulerShown: string;
  schedulerViewShown: string;
  schedulerNoAppointments: string;
  schedulerNewAppointment: string;
  schedulerEditAppointment: string;
  schedulerSubject: string;
  schedulerStart: string;
  schedulerEnd: string;
  schedulerDescription: string;
  schedulerSave: string;
  schedulerEdit: string;
  schedulerDelete: string;
  schedulerDeleteConfirm: string;
  schedulerEndBeforeStart: string;
  schedulerAdded: string;
  schedulerDeleted: string;
  schedulerMoved: string;
  schedulerMoving: string;
  schedulerSaveFailed: string;
  schedulerSavedInPart: string;
  schedulerRepeats: string;
  schedulerChanged: string;
  schedulerSeriesEdit: string;
  schedulerSeriesDelete: string;
  schedulerSeriesEditQuestion: string;
  schedulerSeriesDeleteQuestion: string;
  schedulerSeriesOccurrence: string;
  schedulerSeriesFollowing: string;
  schedulerSeriesAll: string;
  schedulerTimeZone: string;
  schedulerSeparateEndZone: string;
  schedulerStartTimeZone: string;
  schedulerEndTimeZone: string;
  schedulerOwnZone: string;
  schedulerInZone: string;
  schedulerBlocked: string;
  schedulerUnavailable: string;
  schedulerMovingNotFree: string;
  schedulerTaken: string;
  schedulerBlockedTime: string;
  schedulerOffHours: string;
  schedulerNotFree: string;
  schedulerImported: string;
  recurrenceRepeat: string;
  recurrenceNever: string;
  recurrenceDaily: string;
  recurrenceWeekly: string;
  recurrenceMonthly: string;
  recurrenceYearly: string;
  recurrenceEvery: string;
  recurrenceDayOne: string;
  recurrenceDayOther: string;
  recurrenceWeekOne: string;
  recurrenceWeekOther: string;
  recurrenceMonthOne: string;
  recurrenceMonthOther: string;
  recurrenceYearOne: string;
  recurrenceYearOther: string;
  recurrenceOn: string;
  recurrenceBy: string;
  recurrenceByMonthDay: string;
  recurrenceByWeekday: string;
  recurrenceMonthDay: string;
  recurrenceNth: string;
  recurrenceWeekday: string;
  recurrenceMonth: string;
  recurrenceEnds: string;
  recurrenceEndNever: string;
  recurrenceEndCount: string;
  recurrenceEndUntil: string;
  recurrenceCount: string;
  recurrenceUntil: string;
  recurrenceFirst: string;
  recurrenceSecond: string;
  recurrenceThird: string;
  recurrenceFourth: string;
  recurrenceLast: string;
  recurrenceSummaryNever: string;
  recurrenceSummaryDaily: string;
  recurrenceSummaryDays: string;
  recurrenceSummaryWeekly: string;
  recurrenceSummaryWeeks: string;
  recurrenceSummaryMonthly: string;
  recurrenceSummaryMonths: string;
  recurrenceSummaryYearly: string;
  recurrenceSummaryYears: string;
  recurrenceSummaryOnDays: string;
  recurrenceSummaryOnDay: string;
  recurrenceSummaryOnLastDay: string;
  recurrenceSummaryOnNth: string;
  recurrenceSummaryOnDate: string;
  recurrenceSummaryOnNthOf: string;
  recurrenceSummaryCount: string;
  recurrenceSummaryUntil: string;
  recurrenceSummaryCustom: string;
  /** The stepper and the wizard. */
  steps: string;
  stepOf: string;
  stepOptional: string;
  stepDone: string;
  stepError: string;
  wizardNext: string;
  wizardPrevious: string;
  wizardFinish: string;
  /** The date range box. */
  rangeStart: string;
  rangeEnd: string;
  rangeOrder: string;
  rangeTooShort: string;
  rangeTooLong: string;
  rangeToday: string;
  rangeYesterday: string;
  rangeLast7: string;
  rangeLast30: string;
  rangeThisMonth: string;
  rangeLastMonth: string;
  /** The file uploader. */
  fileSelect: string;
  fileSelectOne: string;
  fileDrop: string;
  fileDropOne: string;
  fileUpload: string;
  fileTooLarge: string;
  fileTooSmall: string;
  fileWrongType: string;
  fileTooMany: string;
  fileUploading: string;
  fileUploaded: string;
  fileFailed: string;
  fileAborted: string;
  fileAbort: string;
  /** The gallery and the multi-view. */
  gallery: string;
  gallerySlides: string;
  gallerySlideOf: string;
  galleryPrevious: string;
  galleryNext: string;
  galleryChoose: string;
  galleryPlay: string;
  galleryPause: string;
  multiView: string;
  multiViewPageOf: string;
  /** The splitter and the tile view. */
  splitterCollapse: string;
  splitterExpand: string;
  tiles: string;
  /** The resizable and the draggable. */
  move: string;
  sizeNow: string;
  positionNow: string;
  /** The speed dial and the validation summary. */
  actions: string;
  validationSummary: string;
  /** The timeline. */
  timeline: string;
  timelineEarlier: string;
  timelineLater: string;
  /** The sortable and the scroll view. */
  sortableMoved: string;
  scrollPullDown: string;
  scrollRelease: string;
  scrollRefreshing: string;
  /** The markdown view. */
  markdownCopy: string;
  markdownCopied: string;
  markdownTaskDone: string;
  markdownTaskOpen: string;
  /** The chat. `{count}` is filled in. */
  chatLabel: string;
  chatYou: string;
  chatAssistant: string;
  chatSystem: string;
  chatLoadEarlier: string;
  chatLoadFailed: string;
  chatNewMessages: string;
  chatJumpToLatest: string;
  chatSend: string;
  chatStop: string;
  chatPlaceholder: string;
  chatStopped: string;
  chatFailed: string;
  chatThinking: string;
  chatThought: string;
  chatThoughtBrief: string;
  chatSeconds: string;
  chatKilobytes: string;
  chatWorking: string;
  chatStopHint: string;
  chatShowMore: string;
  chatShowLess: string;
  chatTasks: string;
  chatQueuePlaceholder: string;
  chatRemove: string;
  chatAllowTool: string;
  chatAllow: string;
  chatDeny: string;
  chatDenyHint: string;
  chatAllowed: string;
  chatAllowedAlways: string;
  chatDenied: string;
  chatUnanswered: string;
  chatPlan: string;
  chatPlanReady: string;
  chatPlanApprove: string;
  chatPlanKeep: string;
  chatPlanHint: string;
  chatPlanApproved: string;
  chatPlanKept: string;
  chatQuestions: string;
  chatQuestionCount: string;
  chatWaitingAnswer: string;
  chatAnswered: string;
  chatDeclined: string;
  chatAnswer: string;
  chatOther: string;
  chatOtherHint: string;
  chatDecide: string;
  chatPrevious: string;
  chatNext: string;
  chatSubmitAnswers: string;
  chatRequired: string;
  chatWaitingYou: string;
  chatModeHint: string;
  chatModel: string;
  chatThinkingToggle: string;
  chatUsage: string;
  chatAttach: string;
  chatAttachments: string;
  chatCommands: string;
  chatCopy: string;
  chatCopied: string;
  chatEdit: string;
  chatRewind: string;
  chatFork: string;
  chatCancel: string;
  chatRetry: string;
  chatRetryingIn: string;
  chatRetried: string;
  chatCompacted: string;
  /** A footnote's reference, and the link from its note back to it (`{number}` is the footnote's). */
  markdownFootnote: string;
  markdownFootnoteBack: string;
  /** Said to screen readers when a reply ends. */
  chatReplied: string;
  /** The search over the conversation: its box, which result of how many (`{index}`, `{count}`), none, its buttons. */
  chatSearch: string;
  chatSearchCount: string;
  chatSearchNone: string;
  chatSearchPrevious: string;
  chatSearchNext: string;
  /** A long code block: the button that shows all its lines (`{count}`), and the one that folds it again. */
  markdownShowLines: string;
  markdownShowFewer: string;
  /** A reply's actions: another reply in its place, and whether it was good. */
  chatRegenerate: string;
  chatGood: string;
  chatBad: string;
  /** The sources a reply names. */
  chatSources: string;
  /** A file of a message, as a chip that saves it (`{name}`). */
  chatDownload: string;
  /** A form a reply asks the user to fill in: its name, who asks (`{source}`), its buttons, and what the user did. */
  chatForm: string;
  chatFormFrom: string;
  chatFormSubmit: string;
  chatFormDecline: string;
  chatFormCancel: string;
  chatFormDeclined: string;
  chatFormCancelled: string;
  pivotGrandTotal: string;
  pivotTotal: string;
  pivotEmpty: string;
  pivotQuarter: string;
  pivotRange: string;
  pivotCellLabel: string;
  pivotNoValue: string;
  pivotFieldPanel: string;
  pivotFilterFields: string;
  pivotDataFields: string;
  pivotColumnFields: string;
  pivotRowFields: string;
  pivotFieldAreaEmpty: string;
  pivotFieldChipHint: string;
  pivotFieldAscending: string;
  pivotFieldDescending: string;
  pivotFieldMenu: string;
  pivotSortAscending: string;
  pivotSortDescending: string;
  pivotMoveToFilter: string;
  pivotMoveToData: string;
  pivotMoveToColumns: string;
  pivotMoveToRows: string;
  pivotMoveEarlier: string;
  pivotMoveLater: string;
  pivotRemoveField: string;
  pivotFieldMoved: string;
  pivotFieldRemoved: string;
  pivotFieldFiltered: string;
  pivotFilterValues: string;
  pivotFieldChooser: string;
  pivotAllFields: string;
  pivotHeaderMenu: string;
  pivotCellMenu: string;
  pivotExpand: string;
  pivotCollapse: string;
  pivotExpandAll: string;
  pivotCollapseAll: string;
  pivotSortByColumn: string;
  pivotSortByRow: string;
  pivotHideField: string;
  pivotCopiedCell: string;
  pivotCopiedCells: string;
  pivotCopyTooMany: string;
  pivotExport: string;
  pivotExportTo: string;
  pivotExporting: string;
  pivotExported: string;
  pivotExportFailed: string;
  pivotExportCanceled: string;
  pivotExportProgress: string;
  pivotExportCancel: string;
  pivotResizeColumn: string;
  pivotResizingHint: string;
  pivotWidthIs: string;
  /** Diagram: its name, what a screen reader hears it is, and its keys. */
  diagramName: string;
  diagramRole: string;
  diagramHelp: string;
  /** What a screen reader hears a node is, and what it hears as the user works. */
  diagramNode: string;
  diagramNodeIs: string;
  diagramConnectFrom: string;
  diagramConnectTo: string;
  diagramConnectRefused: string;
  diagramConnected: string;
  diagramEdgeIs: string;
  diagramEdgeLabelIs: string;
  diagramMoveEnd: string;
  diagramEndsFixed: string;
  diagramReconnected: string;
  diagramPointIs: string;
  diagramSegmentIs: string;
  diagramNoPoints: string;
  diagramPointAdded: string;
  diagramPointRemoved: string;
  diagramMoved: string;
  diagramDeleted: string;
  diagramPasted: string;
  diagramUndone: string;
  diagramRedone: string;
  /** The diagram's commands, and the heading they are listed under. */
  diagramCommands: string;
  diagramUndo: string;
  diagramRedo: string;
  diagramCut: string;
  diagramCopy: string;
  diagramPaste: string;
  diagramDuplicate: string;
  diagramDelete: string;
  diagramSelectAll: string;
  diagramZoomIn: string;
  diagramZoomOut: string;
  diagramFit: string;
  diagramAlignLeft: string;
  diagramAlignCenter: string;
  diagramAlignRight: string;
  diagramAlignTop: string;
  diagramAlignMiddle: string;
  diagramAlignBottom: string;
  /** The button of a group that collapses and opens it. */
  diagramCollapse: string;
  diagramExpand: string;
  /** The box before a column of a table that shows one ({name}: the column). */
  diagramColumnCheck: string;
  diagramResized: string;
  diagramReshaped: string;
  /** The command that places the nodes, and what a screen reader hears after it. */
  diagramLayout: string;
  diagramLaidOut: string;
  /** A diagram's map: its name, what it is to a screen reader, and how it is used. */
  diagramMapName: string;
  diagramMapRole: string;
  diagramMapHelp: string;
  /** A node's status: in its mark's tip, and said with its name (`{name}`, `{status}`: the status and its text). */
  diagramStatusRunning: string;
  diagramStatusDone: string;
  diagramStatusError: string;
  diagramStatusWaiting: string;
  diagramStatusSkipped: string;
  diagramStatusSaid: string;
  /** A connection without a label, as its status is said (`{source}`, `{target}`: its nodes' names). */
  diagramEdgeName: string;
  /** The command that edits a node's text in place, and the accessible name of its editor (`{name}`: the node's). */
  diagramRename: string;
  diagramTextEditor: string;
  /** ExpressionEditor: the name of its list of words for the caret. */
  expressionEditorSuggestions: string;
  /** ExpressionEditor: the problems of an expression, by their code (`{name}`, `{expected}` … are filled in). */
  expressionProblemUnexpectedEnd: string;
  expressionProblemUnexpectedToken: string;
  expressionProblemUnclosedText: string;
  expressionProblemBadEscape: string;
  expressionProblemBadNumber: string;
  expressionProblemBadDate: string;
  expressionProblemUseSingleEquals: string;
  expressionProblemLambdaOutsideCall: string;
  expressionProblemUnclosedTemplate: string;
  expressionProblemUnknownName: string;
  expressionProblemUnknownField: string;
  expressionProblemUnknownFunction: string;
  expressionProblemArgumentCount: string;
  expressionProblemArgumentType: string;
  expressionProblemOperandType: string;
  expressionProblemNotAList: string;
  expressionProblemNotAnObject: string;
  expressionProblemMayBeNull: string;
  expressionProblemResultType: string;
  expressionProblemNullPath: string;
  expressionProblemDivideByZero: string;
  expressionProblemTypeMismatch: string;
  expressionProblemBadArgument: string;
  expressionProblemStepLimit: string;
  expressionProblemListLimit: string;
  expressionProblemTextLimit: string;
  expressionProblemDepthLimit: string;
  /** ExpressionEditor: the words the problems name, and how they join (`{count}`, `{low}`, `{high}` are filled in). */
  expressionWordValue: string;
  expressionWordName: string;
  expressionWordOperator: string;
  expressionWordOperatorOrEnd: string;
  expressionWordTemporal: string;
  expressionWordLambda: string;
  expressionWordOr: string;
  expressionWordOrMore: string;
  expressionWordBetween: string;
  /** ExpressionEditor: what each function of the library does. */
  expressionFunctionLen: string;
  expressionFunctionUpper: string;
  expressionFunctionLower: string;
  expressionFunctionTrim: string;
  expressionFunctionTrimStart: string;
  expressionFunctionTrimEnd: string;
  expressionFunctionContains: string;
  expressionFunctionStartsWith: string;
  expressionFunctionEndsWith: string;
  expressionFunctionIndexOf: string;
  expressionFunctionSubstring: string;
  expressionFunctionReplace: string;
  expressionFunctionSplit: string;
  expressionFunctionJoin: string;
  expressionFunctionPadStart: string;
  expressionFunctionPadEnd: string;
  expressionFunctionRepeat: string;
  expressionFunctionLeft: string;
  expressionFunctionRight: string;
  expressionFunctionText: string;
  expressionFunctionRound: string;
  expressionFunctionFloor: string;
  expressionFunctionCeil: string;
  expressionFunctionAbs: string;
  expressionFunctionMin: string;
  expressionFunctionMax: string;
  expressionFunctionClamp: string;
  expressionFunctionPow: string;
  expressionFunctionSqrt: string;
  expressionFunctionSign: string;
  expressionFunctionNumber: string;
  expressionFunctionCount: string;
  expressionFunctionIsEmpty: string;
  expressionFunctionFirst: string;
  expressionFunctionLast: string;
  expressionFunctionAt: string;
  expressionFunctionSum: string;
  expressionFunctionAvg: string;
  expressionFunctionMinOf: string;
  expressionFunctionMaxOf: string;
  expressionFunctionFilter: string;
  expressionFunctionMap: string;
  expressionFunctionFind: string;
  expressionFunctionAny: string;
  expressionFunctionAll: string;
  expressionFunctionSortBy: string;
  expressionFunctionDistinct: string;
  expressionFunctionTake: string;
  expressionFunctionSkip: string;
  expressionFunctionGroupBy: string;
  expressionFunctionFlatten: string;
  expressionFunctionConcat: string;
  expressionFunctionRange: string;
  expressionFunctionKeys: string;
  expressionFunctionValues: string;
  expressionFunctionGet: string;
  expressionFunctionHas: string;
  expressionFunctionIf: string;
  expressionFunctionCoalesce: string;
  expressionFunctionBool: string;
  expressionFunctionTypeOf: string;
  expressionFunctionParseJson: string;
  expressionFunctionToJson: string;
  expressionFunctionIsNull: string;
  expressionFunctionNow: string;
  expressionFunctionToday: string;
  expressionFunctionDate: string;
  expressionFunctionDatetime: string;
  expressionFunctionYear: string;
  expressionFunctionMonth: string;
  expressionFunctionDay: string;
  expressionFunctionHour: string;
  expressionFunctionMinute: string;
  expressionFunctionWeekday: string;
  expressionFunctionAddDays: string;
  expressionFunctionAddMonths: string;
  expressionFunctionAddHours: string;
  expressionFunctionAddMinutes: string;
  expressionFunctionDiffDays: string;
  expressionFunctionDiffMinutes: string;
  expressionFunctionStartOfMonth: string;
  expressionFunctionEndOfMonth: string;
  expressionFunctionFormatDate: string;
  expressionFunctionFormat: string;
  /** The name of the HtmlEditor toolbar. */
  htmlEditorToolbar: string;
  /** HtmlEditor: undo the last edit. */
  htmlEditorUndo: string;
  /** HtmlEditor: redo the edit undone. */
  htmlEditorRedo: string;
  /** HtmlEditor: the menu of block styles (paragraph, headings, code block). */
  htmlEditorTextStyle: string;
  /** HtmlEditor: a paragraph. */
  htmlEditorParagraph: string;
  /** HtmlEditor: a heading of a level (`{level}`). */
  htmlEditorHeading: string;
  /** HtmlEditor: a code block. */
  htmlEditorCodeBlock: string;
  /** HtmlEditor: bold text. */
  htmlEditorBold: string;
  /** HtmlEditor: italic text. */
  htmlEditorItalic: string;
  /** HtmlEditor: underlined text. */
  htmlEditorUnderline: string;
  /** HtmlEditor: struck-through text. */
  htmlEditorStrike: string;
  /** HtmlEditor: code in a line. */
  htmlEditorCode: string;
  /** HtmlEditor: subscript text. */
  htmlEditorSubscript: string;
  /** HtmlEditor: superscript text. */
  htmlEditorSuperscript: string;
  /** HtmlEditor: the color of the text. */
  htmlEditorTextColor: string;
  /** HtmlEditor: the color behind the text. */
  htmlEditorBackColor: string;
  /** HtmlEditor: the font of the text. */
  htmlEditorFontFamily: string;
  /** HtmlEditor: the size of the text. */
  htmlEditorFontSize: string;
  /** HtmlEditor: the choice that takes the font off the text, in the list of fonts. */
  htmlEditorDefaultFont: string;
  /** HtmlEditor: the choice that takes the size off the text, in the list of sizes. */
  htmlEditorDefaultSize: string;
  /** HtmlEditor: the button that takes the color off the text, in the color dialog. */
  htmlEditorAutomaticColor: string;
  /** HtmlEditor: the button that takes the color behind the text away, in the color dialog. */
  htmlEditorNoColor: string;
  /** HtmlEditor: a bulleted list. */
  htmlEditorBulletList: string;
  /** HtmlEditor: a numbered list. */
  htmlEditorNumberList: string;
  /** HtmlEditor: a list item one level in. */
  htmlEditorIndent: string;
  /** HtmlEditor: a list item one level out. */
  htmlEditorOutdent: string;
  /** HtmlEditor: the menu of text alignments. */
  htmlEditorAlign: string;
  /** HtmlEditor: text aligned to the left. */
  htmlEditorAlignLeft: string;
  /** HtmlEditor: text centered. */
  htmlEditorAlignCenter: string;
  /** HtmlEditor: text aligned to the right. */
  htmlEditorAlignRight: string;
  /** HtmlEditor: text justified. */
  htmlEditorAlignJustify: string;
  /** HtmlEditor: put in or change a link. */
  htmlEditorLink: string;
  /** HtmlEditor: the address of a link. */
  htmlEditorLinkAddress: string;
  /** HtmlEditor: the text a new link shows. */
  htmlEditorLinkText: string;
  /** HtmlEditor: a link that opens in a new tab. */
  htmlEditorLinkNewTab: string;
  /** HtmlEditor: take a link off its text. */
  htmlEditorLinkRemove: string;
  /** HtmlEditor: an address that cannot be used for a link or an image. */
  htmlEditorBadAddress: string;
  /** HtmlEditor: put in or change an image. */
  htmlEditorImage: string;
  /** HtmlEditor: the address of an image. */
  htmlEditorImageAddress: string;
  /** HtmlEditor: the alternative text of an image. */
  htmlEditorImageAlt: string;
  /** HtmlEditor: the width of an image, in pixels. */
  htmlEditorImageWidth: string;
  /** HtmlEditor: pick an image file. */
  htmlEditorImageFile: string;
  /** HtmlEditor: the menu of table commands. */
  htmlEditorTable: string;
  /** HtmlEditor: put in a table. */
  htmlEditorInsertTable: string;
  /** HtmlEditor: the number of rows of a new table. */
  htmlEditorTableRows: string;
  /** HtmlEditor: the number of columns of a new table. */
  htmlEditorTableColumns: string;
  /** HtmlEditor: the first row of a table as its header. */
  htmlEditorHeaderRow: string;
  /** HtmlEditor: a row put in above the current one. */
  htmlEditorRowAbove: string;
  /** HtmlEditor: a row put in below the current one. */
  htmlEditorRowBelow: string;
  /** HtmlEditor: a column put in before the current one. */
  htmlEditorColumnBefore: string;
  /** HtmlEditor: a column put in after the current one. */
  htmlEditorColumnAfter: string;
  /** HtmlEditor: take out the current row. */
  htmlEditorDeleteRow: string;
  /** HtmlEditor: take out the current column. */
  htmlEditorDeleteColumn: string;
  /** HtmlEditor: take out the table. */
  htmlEditorDeleteTable: string;
  /** HtmlEditor: a quotation. */
  htmlEditorQuote: string;
  /** HtmlEditor: a horizontal line. */
  htmlEditorRule: string;
  /** HtmlEditor: take the formatting off the text. */
  htmlEditorClearFormat: string;
  /** HtmlEditor: show the HTML to edit as text. */
  htmlEditorSource: string;
  /** HtmlEditor: the button that puts in what a dialog describes. */
  htmlEditorInsert: string;
  /** HtmlEditor: the button that applies a change made in a dialog. */
  htmlEditorApply: string;
  /** HtmlEditor ribbon: the tab of the text's formatting. */
  htmlEditorTabHome: string;
  /** HtmlEditor ribbon: the tab of what can be put in. */
  htmlEditorTabInsert: string;
  /** HtmlEditor ribbon: the tab of how the text shows. */
  htmlEditorTabView: string;
  /** HtmlEditor ribbon: the group of undo and redo. */
  htmlEditorGroupHistory: string;
  /** HtmlEditor ribbon: the group of the text's marks. */
  htmlEditorGroupFont: string;
  /** HtmlEditor ribbon: the group of lists, indents and alignment. */
  htmlEditorGroupParagraph: string;
  /** HtmlEditor ribbon: the group of block styles. */
  htmlEditorGroupStyles: string;
  /** HtmlEditor ribbon: the group of links. */
  htmlEditorGroupLinks: string;
  /** HtmlEditor ribbon: the group of images. */
  htmlEditorGroupMedia: string;
  /** HtmlEditor ribbon: the group of quotes and lines. */
  htmlEditorGroupBlocks: string;
  /** HtmlEditor ribbon: the group of what deletes a table's parts. */
  htmlEditorGroupDelete: string;
  /** HtmlEditor ribbon: the group of a table's options. */
  htmlEditorGroupOptions: string;
  /** HtmlEditor: the size shown while an image is resized (`{width}`, `{height}` in pixels). */
  htmlEditorImageSize: string;
  /** HtmlEditor: the name of a handle that resizes the selected image. */
  htmlEditorResizeImage: string;
}
