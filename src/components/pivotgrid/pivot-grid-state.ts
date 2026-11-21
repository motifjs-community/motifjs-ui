import type { PivotGridArea } from './pivot-grid-area';

/**
 * What the user arranged in a pivot: the options of the fields changed over `fields`, and the members open on each
 * axis. Read it from `pivot.state`, store it anywhere, and give it back with `pivot.state = …`; `layoutKey` keeps it in
 * the browser's storage.
 */
export interface PivotGridState {
  /** The fields the user changed, each with the options changed; a field not listed is as `fields` gives it. */
  fields: PivotGridFieldState[];
  /** The members opened or closed on the rows and on the columns. */
  expanded: { row: PivotGridAxisState; column: PivotGridAxisState };
  /**
   * The widths the user gave the columns of no field, in pixels: the column of row headers in the tree layout, the column
   * of data field titles, and the data columns where each shows several data fields or none.
   */
  widths?: { tree?: number; titles?: number; data?: number };
}

/** A field's options the user changed; `null` for one taken away (a field taken out of every area has `area: null`). */
export interface PivotGridFieldState {
  /** The field: its `name`, else its `field`, else its `title`, else its place in `fields`. */
  id: string | number;
  area?: PivotGridArea | null;
  areaIndex?: number | null;
  visible?: boolean | null;
  sortOrder?: 'asc' | 'desc' | null;
  sortBySummaryField?: string | number | null;
  sortBySummaryPath?: readonly unknown[] | null;
  filterValues?: readonly unknown[] | null;
  filterType?: 'include' | 'exclude' | null;
  /** The width of the field's columns the user resized, in pixels. */
  width?: number | null;
}

/** The members of an axis opened or closed: all at once, a level whole, or one by one. */
export interface PivotGridAxisState {
  /** Every member opened (`true`) or closed (`false`) at once, by `expandAll(area)` or `collapseAll(area)`. */
  all?: boolean;
  /** The levels opened or closed whole, by their place from the top (0). */
  levels: { level: number; expanded: boolean }[];
  /** The members opened or closed one by one: their keys from the top level down. */
  members: { path: unknown[]; expanded: boolean }[];
}
