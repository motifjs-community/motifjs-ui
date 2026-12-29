import type { ItemField } from './item-field';
import { readItemField } from './read-item-field';

/** Reads the group of an item through `field`; `null` for a list without groups. */
export function groupReader<T>(field: ItemField<T> | undefined): ((item: T) => string | undefined) | null {
  return field === undefined ? null : (item) => (readItemField(item, field, 'group') as string | null | undefined) ?? undefined;
}
