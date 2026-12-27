import type { GroupItemEntry } from './group-item-entry';

/**
 * The places of an arranged list, the way they show: grouped rows (`GroupView`) or a tree's open rows (`TreeRows`).
 * Its data rows are numbered by their index among the rows in the list's own order (group order, tree order), which is
 * not the source's.
 */
export interface RowPlaces {
  /** Places in the list. */
  readonly size: number;
  /** Data rows, those a closed group or row hides too. */
  readonly rowCount: number;
  /** Data rows that show: not those a closed group or row hides. */
  readonly shownRowCount: number;
  /** What sits at place `i`, or `null` past the end. */
  itemAt(i: number): GroupItemEntry | null;
  /** The place of a data row, or -1 while it is hidden. */
  placeOfRow(d: number): number;
  /** Where a data row shows: its own place, else the place of the closed row or group that hides it. */
  shownPlaceOfRow(d: number): number;
  /** The data rows shown at places `first` to `end - 1`, as runs `[from, to)`. */
  rowsBetween(first: number, end: number): [number, number][];
}
