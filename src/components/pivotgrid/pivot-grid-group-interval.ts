import type { data } from '@motifx-community/data';

/**
 * How a row or column field groups its values: a part of a date (`'year'`, `'quarter'`, `'month'`, `'day'`,
 * `'dayOfWeek'`, `'date'`), ranges of numbers of a width, or a list of them, which makes one level per entry, the
 * largest first (`['year', 'quarter', 'month']`).
 */
export type PivotGridGroupInterval = data.PivotInterval | readonly data.PivotInterval[];
