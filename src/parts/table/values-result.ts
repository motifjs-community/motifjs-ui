import type { FilterValue } from './filter-value';

/** A part of a header filter's values, and their total count. */
export interface ValuesResult {
  values: FilterValue[];
  total: number;
}
