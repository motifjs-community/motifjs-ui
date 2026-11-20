/**
 * How values are compared, formatted and edited. `date` is a calendar day; `datetime` is a day and a time,
 * shown, edited and filtered to the minute.
 */
export type ValueType = 'text' | 'number' | 'date' | 'datetime' | 'boolean' | 'list';
