import type { ValueOption } from './value-option';

/** The value and display text of a list option. */
export function optionOf(o: ValueOption): { value: unknown; label: string } {
  return typeof o === 'object' && o !== null ? o : { value: o, label: String(o) };
}
