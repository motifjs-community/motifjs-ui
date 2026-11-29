/** A column of a `TableSheet`, in display order. */
export interface TableSheetColumn {
  readonly title: string;
  /** The column's width on screen, in pixels. */
  readonly width: number;
  readonly align: 'start' | 'center' | 'end';
  /** The text of its cells wraps onto more lines (a grid column's `wrap`). */
  readonly wrap?: boolean;
  /** The `Intl` options of its numbers, or `undefined` for a non-number column or a `format` function. */
  readonly numberFormat?: Intl.NumberFormatOptions;
  /** The `Intl` options of its dates, or `undefined` for a non-date column or a `format` function. */
  readonly dateFormat?: Intl.DateTimeFormatOptions;
}
