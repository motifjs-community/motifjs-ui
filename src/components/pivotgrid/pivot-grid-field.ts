import type { PivotGridArea } from './pivot-grid-area';
import type { PivotGridCustomSummaryInfo } from './pivot-grid-custom-summary-info';
import type { PivotGridGroupInterval } from './pivot-grid-group-interval';
import type { PivotGridHeaderFilterItems } from './pivot-grid-header-filter-items';
import type { PivotGridSummaryCell } from './pivot-grid-summary-cell';
import type { PivotGridSummaryDisplayMode } from './pivot-grid-summary-display-mode';
import type { PivotGridSummaryType } from './pivot-grid-summary-type';

/**
 * A field of the pivot: a value of the rows placed in an area. A row or column field makes a level of members (or
 * several, with a list of intervals), a data field a value in every cell, a filter field only filters.
 *
 * @example
 * { field: 'date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'] }
 * { field: 'amount', type: 'number', area: 'data', summaryType: 'sum', format: { style: 'currency', currency: 'EUR' } }
 */
export interface PivotGridField<T = any> {
  /** The key of the value in the row (a dotted path reads a nested value). */
  field?: string;
  /** The name `fieldOption` finds the field by before its `field` and its `title`: two fields of one `field` need it. */
  name?: string;
  /** Reads the value from the row instead of `field`. Such a field is grouped and summed in memory. */
  value?: (row: T) => unknown;
  /** The text in headers. The default is `field`. */
  title?: string;
  /** The value type, which determines the format and the order of members. The default is `'text'`. */
  type?: 'text' | 'number' | 'date' | 'datetime' | 'boolean';
  /** How values show: `Intl` options for numbers and dates, or a function of the value. */
  format?: Intl.NumberFormatOptions | Intl.DateTimeFormatOptions | ((value: unknown) => string);
  /** The area the field is in. Without one, the field is not used. */
  area?: PivotGridArea;
  /** The place in its area; fields without one follow, in the order of `fields`. */
  areaIndex?: number;
  /** Groups a row or column field's values by a part of a date or by ranges of numbers. */
  groupInterval?: PivotGridGroupInterval;
  /** Orders the members by their values (the default) or by their text. */
  sortBy?: 'value' | 'text';
  /**
   * Orders the members by their keys with this function, as `Array.sort` takes one, instead of by their values or texts;
   * members without a value stay last. `sortOrder: 'desc'` turns it around, `sortBySummaryField` comes before it, and
   * the header filter lists the members in its order too.
   */
  compare?: (a: unknown, b: unknown) => number;
  /** The default is `'asc'`. */
  sortOrder?: 'asc' | 'desc';
  /**
   * Orders the members by a data field's grand total (its `name`, `title`, `field` or place among the data fields)
   * instead of by themselves; members of the same total keep their order.
   */
  sortBySummaryField?: string | number;
  /**
   * With `sortBySummaryField`, orders the members by their values in one member of the other axis instead of by their
   * grand totals: its keys from the top level down (`['East']`, `['East', 'Ankara']`).
   */
  sortBySummaryPath?: readonly unknown[];
  /**
   * Keeps only the rows with these values of the field (`'include'`), or every row but those (`'exclude'`); `null`
   * stands for empty values. A field grouped by an interval keeps members: a value is a member of its first level (a
   * year), a list a member from the first level down (`[2024, 2]`, the second quarter of 2024). A filter expression
   * among them (`data.where('amount', '>', 1000)`) counts the rows it passes as one of the values. It applies in every
   * area, and to a field read with `value` too.
   */
  filterValues?: readonly unknown[];
  /** The default is `'include'`. */
  filterType?: 'include' | 'exclude';
  /**
   * Entries of the field's header filter in place of its members: `{ text, value }` items, where a value is a member as
   * `filterValues` takes it or a filter expression, or a function that returns them (and can start from the members).
   */
  headerFilterItems?: PivotGridHeaderFilterItems<T>;
  /** Opens every member of the field's levels at first (a field with a list of intervals opens all of them). */
  expanded?: boolean;
  /** Shows the totals of the field's open members. The default is `true`; the pivot's `show…Totals` come first. */
  showTotals?: boolean;
  /** The default is `true`; a hidden field takes no part. */
  visible?: boolean;
  /** Whether the user can move the field from area to area and along its area. The default is `true`. */
  allowDragging?: boolean;
  /** Whether the user can turn the order of the field's members around. The default is `true`. */
  allowSorting?: boolean;
  /** Whether the user can choose the values the field keeps, in its header filter. The default is `true`. */
  allowFiltering?: boolean;
  /** Whether the user can resize the field's columns (`columnResizing`). The default is `true`. */
  allowResizing?: boolean;
  /**
   * Whether the user can open and close the field's members: by their headers, Enter and Space, and the menu. The default
   * is `true`; `expanded`, `expandAll`, `collapseAll` and the state open them either way.
   */
  allowExpanding?: boolean;
  /** The width of the field's column of row headers in the tabular layout, or of a data field's cells, in pixels. */
  width?: number;
  /** How a data field sums up its rows. The default is `'count'`. */
  summaryType?: PivotGridSummaryType;
  /** The summary of a `custom` data field, computed in memory. */
  calculateCustomSummary?: (info: PivotGridCustomSummaryInfo<T>) => void;
  /**
   * What a data field shows of its summary: the value (the default), its share of the row's, the column's or the grand
   * total, or of its parent member's value on the rows or the columns, or how far it moved from the member before it
   * along `displayAlong`, as a difference or a share. A share shows as a percentage unless the field has a `format`.
   */
  summaryDisplayMode?: PivotGridSummaryDisplayMode;
  /** The axis a variation looks back along: the column before (`'column'`, the default) or the row before. */
  displayAlong?: 'row' | 'column';
  /**
   * Adds up the values of a data field along the columns or the rows, among the members of one parent; the display mode
   * works on the sums.
   */
  runningTotal?: 'row' | 'column';
  /** What a data field shows, worked out from the cell and the cells around it; `null` shows nothing. */
  calculateSummaryValue?: (cell: PivotGridSummaryCell<T>) => unknown;
}
