import type { data } from '@motifx-community/data';
import type { FilterValue } from './filter-value';

/** A header filter's list for one opening: its source, and how its entries map to the values the filter keeps. */
export interface ValueList {
  source: data.DataSource<FilterValue, unknown>;
  /** The entry of a value the filter keeps. */
  toEntry(value: unknown): unknown;
  /** The value the filter keeps for an entry. */
  toValue(entry: unknown): unknown;
  /** Every entry the list offers, without a search. */
  all(): Promise<unknown[]>;
  /**
   * The entries need not cover every row (a component's own entries): every entry chosen still filters, and leaving
   * some out of every entry keeps the rows of those chosen, not every value but those.
   */
  partial?: boolean;
}
