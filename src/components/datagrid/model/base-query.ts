import type { data } from '@motifx-community/data';

type Source = data.DataSource<any, any>;

export interface BaseQuery {
  readonly filter: data.FilterExpression | null;
  readonly sort: readonly data.SortItem[];
}

/** The query a given source had before a grid added its own filter and sort, by source. */
const BASE_QUERIES = new WeakMap<object, BaseQuery>();

/** Keeps the source's own query, the first time a grid takes the source. */
export function keepBaseQuery(source: Source): BaseQuery {
  let base = BASE_QUERIES.get(source);
  if (!base) BASE_QUERIES.set(source, (base = { filter: source.filter, sort: source.sort }));
  return base;
}

/** The source's own query: as a grid found it, or as it is now when no grid has it. */
export function baseQueryOf(source: Source): BaseQuery {
  return BASE_QUERIES.get(source) ?? { filter: source.filter, sort: source.sort };
}
