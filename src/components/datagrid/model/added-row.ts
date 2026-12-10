/**
 * A row in the new-row area: added in the grid; it stays there after it is saved, until a refresh. The empty row of
 * `newRow.pinned` is one too, with the id `PINNED_ROW` and no place in the tracker.
 */
export interface AddedRow<T> {
  /** The tracker's id of the row (`+1`, `+2` …). */
  rowId: string;
  row: T;
}
