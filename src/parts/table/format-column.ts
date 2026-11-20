import type { ValueOption } from './value-option';
import type { ValueType } from './value-type';

/** What `CellFormatter` reads of a column: its type, its format, and the texts and choices of its values. */
export interface FormatColumn<T> {
  type?: ValueType;
  format?: ((value: unknown, row: T) => string) | Intl.NumberFormatOptions | Intl.DateTimeFormatOptions;
  /** The cell holds a list of values. */
  multiple?: boolean;
  /** The choices of a `list` column; a function gives them per row, which the formatter does not read. */
  options?: readonly ValueOption[] | ((...args: never[]) => unknown);
  /** Texts read as yes and as no. */
  trueTexts?: readonly string[];
  falseTexts?: readonly string[];
}
