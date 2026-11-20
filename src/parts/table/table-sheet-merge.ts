/** Merged cells of a `TableSheet`. */
export interface TableSheetMerge {
  /** The first row, an index into `rows`. */
  readonly row: number;
  /** The first column, an index into `columns`. */
  readonly column: number;
  readonly rows: number;
  readonly columns: number;
}
