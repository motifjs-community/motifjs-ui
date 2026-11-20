import type { ValueType } from './value-type';

/** A column of dates: calendar days (`date`), or days with a time (`datetime`). */
export function isDateType(type: ValueType | undefined): type is 'date' | 'datetime' {
  return type === 'date' || type === 'datetime';
}
