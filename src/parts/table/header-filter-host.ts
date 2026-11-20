import type { UiStrings } from '../../core/ui-strings';
import type { FilterTreeNode } from './filter-tree-node';
import type { ValueList } from './value-list';

/** What a `HeaderFilter` window asks of the component it opens on: texts, the field's filter and its values. */
export interface HeaderFilterHost {
  /** The title of a field, which names the window. */
  title(field: string): string;
  text(key: keyof UiStrings, values?: Record<string, unknown>): string;
  /** A number of rows as the component writes it. */
  count(n: number): string;
  /** The rows the list shows at once. */
  rows(): number;
  /** The values a field's filter keeps, and whether it keeps those (`include`) or every value but those (`exclude`). */
  kept(field: string): { values?: readonly unknown[]; filterType?: 'include' | 'exclude' } | undefined;
  /** Takes a field's value filter away. */
  clearValues(field: string): void;
  setValues(field: string, values: readonly unknown[], filterType: 'include' | 'exclude'): void;
  /** A list of values, or a tree (date parts, ranges in more than one level). */
  kind(field: string): 'list' | 'tree';
  searchable(field: string): boolean;
  /** The list of a field's values, made for one opening. */
  list(field: string): ValueList;
  tree(field: string, signal: AbortSignal): Promise<FilterTreeNode[]>;
}
