import type { PivotGridField } from './pivot-grid-field';

/**
 * A column of the table as its width is kept: a row field's column of row headers (the tabular layout), the one column
 * of row headers of the tree layout, the column of data field titles (several data fields down the rows), or the data
 * columns of a data field; the data columns of no field where each shows several data fields, or none. A column is as
 * wide as the user made it, else as its field's `width`; what the user made is kept in the state (a field's `width` in
 * its entry, the others' in `widths`).
 */
export type PivotGridColumn<T = any> =
  | { readonly area: 'row'; readonly field: PivotGridField<T> }
  | { readonly area: 'tree' }
  | { readonly area: 'titles' }
  | { readonly area: 'data'; readonly field?: PivotGridField<T> };
