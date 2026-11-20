/** A cell of a `TableSheet`. */
export interface TableSheetCell {
  /** The value to write: a number, a `Date`, `true` or `false`, text, or `null` for an empty cell. */
  readonly value: string | number | boolean | Date | null;
  /** The text the component displays for it. */
  readonly text: string;
}
