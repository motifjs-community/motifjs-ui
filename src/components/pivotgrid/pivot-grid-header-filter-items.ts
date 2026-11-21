import type { PivotGridFilterValue } from './pivot-grid-filter-value';
import type { PivotGridHeaderFilterItemsRequest } from './pivot-grid-header-filter-items-request';

/**
 * Entries of a field's header filter in place of its members: `{ text, value }` items, where a value is a member as
 * `filterValues` takes it or a filter expression (`data.where('amount', '<', 100)`), or a function that returns them.
 */
export type PivotGridHeaderFilterItems<T> =
  | readonly PivotGridFilterValue[]
  | ((request: PivotGridHeaderFilterItemsRequest<T>) => readonly PivotGridFilterValue[] | Promise<readonly PivotGridFilterValue[]>);
