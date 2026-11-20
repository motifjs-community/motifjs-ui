import type { DateInterval } from './date-interval';

/**
 * How values are grouped in a header filter: for numbers, the size of each range (several sizes make a tree,
 * largest first), and for dates, the deepest level of the year → month → day … tree. `null` lists every value.
 */
export type ValueInterval = number | readonly number[] | DateInterval | null;
