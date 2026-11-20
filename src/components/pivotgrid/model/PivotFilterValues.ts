import { data } from '@motifx-community/data';
import { BLANK_NODE, type FilterTreeNode } from '../../../parts/table/filter-tree-node';
import type { FilterValue } from '../../../parts/table/filter-value';
import type { ValueList } from '../../../parts/table/value-list';
import { ValueListAdapter } from '../../../parts/table/ValueListAdapter';
import type { PivotGridField } from '../pivot-grid-field';
import type { PivotFields } from './PivotFields';
import type { PivotTexts } from './PivotTexts';

/** What the values of a field's header filter are read from. */
export interface PivotFilterSource<T> {
  /** The field's members over every row the source's query passes, with their row counts. */
  members(field: PivotGridField<T>, signal: AbortSignal): Promise<data.PivotLoadResult>;
  /** The fields as arranged now. */
  fields(): PivotFields<T>;
  /** The texts of members, as the pivot writes them now. */
  texts(): PivotTexts<T>;
}

/**
 * The values a field's header filter offers: the members of its level over every row, with their row counts, as a
 * list; for a field grouped in more than one level, as a tree (a year over its quarters). A value the filter keeps is
 * what `filterValues` takes: a member's key on the first level, its path below it.
 */
export class PivotFilterValues<T> {
  constructor(private readonly from: PivotFilterSource<T>) {}

  kind(field: PivotGridField<T>): 'list' | 'tree' {
    return Array.isArray(field.groupInterval) && field.groupInterval.length > 1 ? 'tree' : 'list';
  }

  /** The list of a field's values, made for one opening of its window. */
  list(field: PivotGridField<T>): ValueList {
    const level = this.from.fields().levelsOf(field)[0];
    const texts = this.from.texts();
    let entries: Promise<FilterValue[]> | null = null;
    const loader = async ({ search, skip, take, signal }: { search: string; skip: number; take: number; signal: AbortSignal }) => {
      entries ??= this.from.members(field, signal).then((r) => (r.rows.children ?? []).map((m) => ({ value: m.key ?? null, text: texts.key(level, m.key), count: m.count })));
      const word = search.trim().toLocaleLowerCase();
      const found = word ? (await entries).filter((v) => (v.text ?? '').toLocaleLowerCase().includes(word)) : await entries;
      return { values: found.slice(skip, skip + take), total: found.length };
    };
    const source = new data.DataSource<FilterValue, unknown>({ adapter: new ValueListAdapter(loader, (value) => texts.key(level, value)), loadMode: 'blocks', pageSize: 100, searchFields: ['text'] });
    return {
      source,
      toEntry: (value) => (value === undefined ? null : value),
      toValue: (entry) => entry,
      all: async () => (await source.adapter.load({})).rows.map((r) => r.value),
    };
  }

  /** The tree of a field's values: the members of its first level over those of the next, each with its row count. */
  async tree(field: PivotGridField<T>, signal: AbortSignal): Promise<FilterTreeNode[]> {
    const levels = this.from.fields().levelsOf(field);
    const texts = this.from.texts();
    const result = await this.from.members(field, signal);
    const node = (m: data.PivotMember): FilterTreeNode => {
      const top = m.path.length === 1;
      const value = top ? (m.key ?? null) : [...m.path];
      // The tree keeps a node under what its value reads as, the way the window finds a kept value.
      const out: FilterTreeNode = { id: value === null ? BLANK_NODE : String(value), value, text: texts.key(levels[m.path.length - 1], m.key), count: m.count };
      if (m.children?.length) out.children = m.children.map(node);
      return out;
    };
    return (result.rows.children ?? []).map(node);
  }
}
