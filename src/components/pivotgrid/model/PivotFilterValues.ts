import { data } from '@motifx-community/data';
import { BLANK_NODE, type FilterTreeNode } from '../../../parts/table/filter-tree-node';
import type { FilterValue } from '../../../parts/table/filter-value';
import type { ValueList } from '../../../parts/table/value-list';
import { ValueListAdapter } from '../../../parts/table/ValueListAdapter';
import type { PivotGridField } from '../pivot-grid-field';
import type { PivotGridFilterValue } from '../pivot-grid-filter-value';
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
 * what `filterValues` takes: a member's key on the first level, its path below it. A field's `headerFilterItems` take
 * the place of its members, and its `compare` orders them.
 */
export class PivotFilterValues<T> {
  constructor(private readonly from: PivotFilterSource<T>) {}

  kind(field: PivotGridField<T>): 'list' | 'tree' {
    return !field.headerFilterItems && Array.isArray(field.groupInterval) && field.groupInterval.length > 1 ? 'tree' : 'list';
  }

  /** The list of a field's values, made for one opening of its window. */
  list(field: PivotGridField<T>): ValueList {
    if (field.headerFilterItems) return this.ownList(field);
    const level = this.from.fields().levelsOf(field)[0];
    const texts = this.from.texts();
    let entries: Promise<FilterValue[]> | null = null;
    const loader = async ({ search, skip, take, signal }: { search: string; skip: number; take: number; signal: AbortSignal }) => {
      entries ??= this.members(field, signal);
      return slice(await entries, search, skip, take);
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
      if (m.children?.length) out.children = this.ordered(field, m.children).map(node);
      return out;
    };
    return this.ordered(field, result.rows.children ?? []).map(node);
  }

  /** The members of a field's first level over every row, with their texts and rows, in the field's order. */
  private async members(field: PivotGridField<T>, signal: AbortSignal): Promise<FilterValue[]> {
    const level = this.from.fields().levelsOf(field)[0];
    const texts = this.from.texts();
    const result = await this.from.members(field, signal);
    return this.ordered(field, result.rows.children ?? []).map((m) => ({ value: m.key ?? null, text: texts.key(level, m.key), count: m.count }));
  }

  /** Members as the data layer orders them, or by the field's `compare`, those without a value last. */
  private ordered(field: PivotGridField<T>, members: readonly data.PivotMember[]): readonly data.PivotMember[] {
    const compare = field.compare;
    if (!compare) return members;
    return [...members].sort((a, b) => (a.key === null || b.key === null ? (a.key === null ? (b.key === null ? 0 : 1) : -1) : compare(a.key, b.key)));
  }

  /** The entries a field gives itself, by their place in the list; a kept value is found by what it is. */
  private ownList(field: PivotGridField<T>): ValueList {
    const levels = this.from.fields().levelsOf(field);
    const texts = this.from.texts();
    let items: readonly PivotGridFilterValue[] = [];
    let given: Promise<readonly PivotGridFilterValue[]> | null = null;
    const ask = (signal: AbortSignal) => {
      const own = field.headerFilterItems!;
      return (given ??= Promise.resolve(typeof own === 'function' ? own({ field, signal, values: () => this.members(field, signal) }) : own).then((list) => (items = list)));
    };
    // A member reads as the axis writes it, a path as its members from the top; a filter expression has the item's text alone.
    const textOf = (item: PivotGridFilterValue) => {
      if (item.text !== undefined) return item.text;
      if (data.isFilterExpression(item.value)) return '';
      return Array.isArray(item.value) ? item.value.map((key, k) => texts.key(levels[k] ?? levels[0], key)).join(' › ') : texts.key(levels[0], item.value);
    };
    const entryOf = (i: number) => `item:${i}`;
    const placeOf = (entry: unknown) => (typeof entry === 'string' && entry.startsWith('item:') ? Number(entry.slice(5)) : -1);
    const loader = async ({ search, skip, take, signal }: { search: string; skip: number; take: number; signal: AbortSignal }) => {
      const list = await ask(signal);
      return slice(
        list.map((item, i) => ({ value: entryOf(i), text: textOf(item), count: item.count })),
        search,
        skip,
        take,
      );
    };
    const key = (v: unknown) => JSON.stringify(v ?? null);
    const source = new data.DataSource<FilterValue, unknown>({ adapter: new ValueListAdapter(loader, (entry) => (items[placeOf(entry)] ? textOf(items[placeOf(entry)]) : '')), loadMode: 'blocks', pageSize: 100, searchFields: ['text'] });
    return {
      source,
      toEntry: (value) => {
        const at = items.findIndex((item) => key(item.value) === key(value));
        return at < 0 ? undefined : entryOf(at);
      },
      toValue: (entry) => items[placeOf(entry)]?.value,
      all: async () => {
        await ask(new AbortController().signal);
        return items.map((_, i) => entryOf(i));
      },
      partial: true,
    };
  }
}

/** A part of the entries, those whose text holds the search. */
function slice(entries: readonly FilterValue[], search: string, skip: number, take: number): { values: FilterValue[]; total: number } {
  const word = search.trim().toLocaleLowerCase();
  const found = word ? entries.filter((v) => (v.text ?? '').toLocaleLowerCase().includes(word)) : entries;
  return { values: found.slice(skip, skip + take), total: found.length };
}
