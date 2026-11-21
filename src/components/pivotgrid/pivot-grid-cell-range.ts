/** A data cell as a cell range names it: its row's and its column's members and kinds, and its data field. */
export interface PivotGridCellPoint {
  /** The keys from the top row level down to the cell's row member; empty for the grand total. */
  rowPath: readonly unknown[];
  columnPath: readonly unknown[];
  /** `'member'`, the total of an open member (`'total'`), or `'grand'`; by default `'member'`, `'grand'` for an empty path. */
  rowKind?: 'member' | 'total' | 'grand';
  columnKind?: 'member' | 'total' | 'grand';
  /** Where several data fields run along an axis, the data field's place among them. The default is 0. */
  dataField?: number;
}

/** A rectangle of data cells, from the cell where it started (`from`) to its far corner (`to`). */
export interface PivotGridCellRange {
  from: PivotGridCellPoint;
  to: PivotGridCellPoint;
}
