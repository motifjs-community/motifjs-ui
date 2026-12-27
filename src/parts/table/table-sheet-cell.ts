/** A cell of a `TableSheet`. */
export interface TableSheetCell {
  /** The value to write: a number, a `Date`, `true` or `false`, text, or `null` for an empty cell. */
  readonly value: string | number | boolean | Date | null;
  /** The text the component displays for it. */
  readonly text: string;
  /** The `Intl` options of its number, where they are its own rather than its column's (data fields down the rows). */
  readonly numberFormat?: Intl.NumberFormatOptions;
  /** The `Intl` options of its date, where they are its own rather than its column's. */
  readonly dateFormat?: Intl.DateTimeFormatOptions;
  /** Writes it bold in a data row: a total's cell. */
  readonly strong?: boolean;
  /** Levels its text sits in from the start of the cell: a tree row's level, in the tree column. */
  readonly indent?: number;
}
