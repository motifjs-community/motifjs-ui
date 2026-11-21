import type { Bind } from '@motifx/core';
import type { data } from '@motifx-community/data';
import type { ControlProps } from '../../core/control';
import type { UiStrings } from '../../core/ui-strings';
import type { LayoutStorage } from '../datagrid/layout-storage';
import type { PivotGridCellClickEventArgs } from './pivot-grid-cell-click-event-args';
import type { PivotGridCellDblClickEventArgs } from './pivot-grid-cell-dbl-click-event-args';
import type { PivotGridCellContext } from './pivot-grid-cell-context';
import type { PivotGridContentReadyEventArgs } from './pivot-grid-content-ready-event-args';
import type { PivotGridCellSelectionChangedEventArgs } from './pivot-grid-cell-selection-changed-event-args';
import type { PivotGridColumnResizedEventArgs } from './pivot-grid-column-resized-event-args';
import type { PivotGridColumnResizing } from './pivot-grid-column-resizing';
import type { PivotGridContextMenuPreparingEventArgs } from './pivot-grid-context-menu-preparing-event-args';
import type { PivotGridCopyingEventArgs } from './pivot-grid-copying-event-args';
import type { PivotGridDataErrorEventArgs } from './pivot-grid-data-error-event-args';
import type { PivotGridExpandedEventArgs } from './pivot-grid-expanded-event-args';
import type { PivotGridExpandingEventArgs } from './pivot-grid-expanding-event-args';
import type { PivotGridExport } from './pivot-grid-export';
import type { PivotGridExportedEventArgs } from './pivot-grid-exported-event-args';
import type { PivotGridExportingEventArgs } from './pivot-grid-exporting-event-args';
import type { PivotGridField } from './pivot-grid-field';
import type { PivotGridFieldChooser } from './pivot-grid-field-chooser';
import type { PivotGridFieldPanel } from './pivot-grid-field-panel';
import type { PivotGridFieldsChangedEventArgs } from './pivot-grid-fields-changed-event-args';
import type { PivotGridState } from './pivot-grid-state';

/**
 * Props of `PivotGrid`. Each prop is also a settable property, and a function is tracked, except the callbacks and
 * `state`, `layoutKey` and `layoutStorage`, which are read once.
 */
export interface PivotGridProps<T = any> extends ControlProps {
  /** Rows in memory, pivoted in the browser. */
  data?: Bind<readonly T[]>;
  /**
   * A data source: the pivot covers its query (filter, search). Its adapter computes the pivot on the server when it
   * can (`capabilities.pivot`); otherwise the rows are loaded and pivoted in the browser.
   */
  dataSource?: Bind<data.DataSource<T, any> | null>;
  /** The fields and the areas they are in. A new list drops what the user changed in them. */
  fields?: Bind<readonly PivotGridField<T>[]>;
  /** The field panel over the table, where the user moves the fields between the areas and along them. */
  fieldPanel?: Bind<PivotGridFieldPanel>;
  /** The field chooser window, where the user checks fields into the areas and out of them. */
  fieldChooser?: Bind<PivotGridFieldChooser>;
  /**
   * Whether the user selects data cells, and how many ranges: none (the default), one (`'single'`), or several with Ctrl
   * (`'multiple'`). Ctrl+C copies the ranges, and the active cell without them.
   */
  cellSelection?: Bind<'none' | 'single' | 'multiple'>;
  /** What the user arranged, as `state` read it before, laid over `fields` at first. */
  state?: PivotGridState;
  /**
   * Keeps the state (what the user arranged and opened) in the browser's `localStorage` under this name. A pivot made
   * again with the same name takes it back, over `state`.
   */
  layoutKey?: string;
  /** Where `layoutKey` keeps the state: `sessionStorage`, or any object with `getItem`, `setItem` and `removeItem`. The default is `localStorage`. */
  layoutStorage?: LayoutStorage;
  /**
   * The members a part holds on each axis, where the source computes the parts of pivots (`capabilities.pivotWindow`)
   * and the pivot is read as the view reaches it. The default is 100 rows and 40 columns; read at each load.
   */
  partSize?: { rows?: number; columns?: number };
  /** Row headers as a tree in one column, indented by level (`'tree'`), or a column per level (`'tabular'`). The default is `'tree'`. */
  rowHeaderLayout?: Bind<'tree' | 'tabular'>;
  /** Where several data fields run: across the columns, or down the rows. The default is `'column'`. */
  dataFieldArea?: Bind<'column' | 'row'>;
  /** The totals of open row members. The default is `true`. */
  showRowTotals?: Bind<boolean>;
  showColumnTotals?: Bind<boolean>;
  /** The grand total row. The default is `true`; an axis without fields shows its grand total anyway. */
  showRowGrandTotals?: Bind<boolean>;
  showColumnGrandTotals?: Bind<boolean>;
  /** Puts totals before their members' children instead of after them, on rows, columns or both. The default is `'none'`. */
  showTotalsPrior?: Bind<'none' | 'rows' | 'columns' | 'both'>;
  /**
   * `false` leaves out the rows (columns) whose data fields are all empty at the grand total of the other axis, with what
   * is below them. A count or a sum is never empty, so it is about averages, minimums, maximums and custom summaries. The
   * default is `true`.
   */
  showEmptyRows?: Bind<boolean>;
  showEmptyColumns?: Bind<boolean>;
  /** The text of a cell no row falls in. The default is none. */
  emptyText?: Bind<string>;
  /** The height of a row in pixels. By default it follows the design language and the density. */
  rowHeight?: Bind<number>;
  /** Content of a data cell in place of its text, made once per cell and given the cell's context. */
  cellTemplate?: (ctx: PivotGridCellContext<T>) => unknown;
  /** A class name for a data cell, read again whenever its value changes. */
  cellClass?: (ctx: PivotGridCellContext<T>) => string | undefined;
  /** The locale of numbers, dates and the order of texts. The default is the kit's language. */
  locale?: Bind<string>;
  /** Strings of its own over `uiLocale.strings`. */
  texts?: Bind<Partial<UiStrings>>;
  /** The accessible name. */
  label?: Bind<string>;
  /** What the pivot offers to export: a button at the end of the field panel and "Export" in the table's menu. */
  export?: Bind<PivotGridExport | undefined>;
  /** How the user resizes columns: by dragging a header's end, or with "Width" in its menu and the arrow keys. */
  columnResizing?: Bind<PivotGridColumnResizing>;
  /**
   * Lets the text of the column headers and of the corner's titles wrap onto more lines, the rows of column headers as tall
   * as it takes; row headers and cells keep one line. The default is `false`.
   */
  wrapColumnHeaders?: Bind<boolean>;
  onCellClick?: (e: PivotGridCellClickEventArgs<T>) => void;
  onCellDblClick?: (e: PivotGridCellDblClickEventArgs<T>) => void;
  onExpanding?: (e: PivotGridExpandingEventArgs) => void;
  onExpanded?: (e: PivotGridExpandedEventArgs) => void;
  onContentReady?: (e: PivotGridContentReadyEventArgs) => void;
  onDataErrorOccurred?: (e: PivotGridDataErrorEventArgs) => void;
  onFieldsChanged?: (e: PivotGridFieldsChangedEventArgs<T>) => void;
  onContextMenuPreparing?: (e: PivotGridContextMenuPreparingEventArgs<T>) => void;
  onCellSelectionChanged?: (e: PivotGridCellSelectionChangedEventArgs) => void;
  onCopying?: (e: PivotGridCopyingEventArgs) => void;
  onExporting?: (e: PivotGridExportingEventArgs) => void;
  onExported?: (e: PivotGridExportedEventArgs) => void;
  onColumnResized?: (e: PivotGridColumnResizedEventArgs<T>) => void;
}
