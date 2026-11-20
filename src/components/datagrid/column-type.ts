import type { ValueType } from '../../parts/table/value-type';

/**
 * How a column's values are compared, formatted and edited. `date` is a calendar day; `datetime` is a day and a time,
 * shown, edited and filtered to the minute.
 */
export type ColumnType = ValueType;
