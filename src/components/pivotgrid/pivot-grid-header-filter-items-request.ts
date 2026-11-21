import type { PivotGridField } from './pivot-grid-field';
import type { PivotGridFilterValue } from './pivot-grid-filter-value';

/** What a field's `headerFilterItems` function receives. */
export interface PivotGridHeaderFilterItemsRequest<T> {
  field: PivotGridField<T>;
  signal: AbortSignal;
  /** Returns the members the header filter would list without the function, with their texts and rows. */
  values(): Promise<PivotGridFilterValue[]>;
}
