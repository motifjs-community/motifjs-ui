import type { EventArgs } from '@motifx/core';

/**
 * Occurs before the check box of a yes/no cell is checked or unchecked by a click or Space, or the one in its header
 * for every row. `rows` holds the rows that take `value` (with `applyToSelected`, every selected row), `row` the row
 * clicked (`null` from the header) and `previous` its value. Set `cancel = true` to leave them as they are.
 */
export interface GridCellTogglingEventArgs<T> extends EventArgs {
  readonly field: string;
  readonly row: T | null;
  readonly rows: readonly T[];
  readonly value: boolean | null;
  readonly previous: boolean | null;
}
