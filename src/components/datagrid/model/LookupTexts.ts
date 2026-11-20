import { Emitter, untracked, type Event as MotifEvent, type IDisposable } from '@motifx/core';
import { data } from '@motifx-community/data';
import { KeyedItems } from '../../../parts/data/KeyedItems';
import type { TextSearch } from '../../../parts/data/text-search';
import type { GridColumn } from '../grid-column';
import type { EditorValue } from '../../../parts/table/editor-value';
import { joinItems, listValues, splitItems } from '../../../parts/table/cell-list';
import { cellValue } from './cell-value';
import type { LookupCell } from './lookup-cell';
import { givenField } from '../../../core/given-field';
import { nothingEntered } from './nothing-entered';
import { readField } from './read-field';

/**
 * The texts of the grid's lookup columns: a cell's key turned into the text of its item, through the
 * shared cache of the column's source (`KeyedItems`). Cells ask for their keys when they are drawn;
 * the keys of a moment go out together, and `onChanged` tells which ones came, so only those cells
 * are drawn again. A text the user chose is remembered for its key (it shows at once, also over
 * `textFrom` after the row is saved).
 */
export class LookupTexts<T> {
  private readonly watched = new Map<KeyedItems<any>, IDisposable>();
  /** Texts the user chose, by column and key. */
  private readonly chosen = new Map<string, Map<string, string>>();
  private readonly changedEmitter = new Emitter<{ items: KeyedItems<any>; keys: readonly string[] | null }>();

  /** Keys of a cache were resolved (`keys`), or everything was cleared (`null`). */
  readonly onChanged: MotifEvent<{ items: KeyedItems<any>; keys: readonly string[] | null }> = this.changedEmitter.event;

  constructor(
    private readonly locale: () => string,
    private readonly texts: { missing: () => string },
  ) {}

  /** The cache of a lookup column's source now (the source may be a tracked function). */
  items(col: GridColumn<T>): KeyedItems<any> | null {
    const lookup = col.lookup;
    if (!lookup) return null;
    const source = readField(lookup, 'dataSource');
    if (!source) return null;
    const items = KeyedItems.of<any>(source, lookup.valueField, lookup.normalizeKey);
    if (lookup.resolve) items.resolve = lookup.resolve;
    if (lookup.batchSize) items.batchSize = lookup.batchSize;
    if (lookup.parallelRequests) items.parallelRequests = lookup.parallelRequests;
    if (lookup.pasteSearchLimit) items.pasteSearchLimit = lookup.pasteSearchLimit;
    if (!this.watched.has(items)) this.watched.set(items, items.onResolved((keys) => this.changedEmitter.fire({ items, keys })));
    return items;
  }

  /** The string a key of the column is kept under: by its cache (`normalizeKey`), else as it is. */
  private keyOf(col: GridColumn<T>, value: unknown): string {
    return this.items(col)?.keyStringOf(value) ?? KeyedItems.keyString(value);
  }

  /** The text of an item: `textField`, else its `text`, else its value. */
  textOf(col: GridColumn<T>, item: unknown): string {
    const field = col.lookup?.textField;
    if (typeof field === 'function') return String(untracked(() => field(item)) ?? '');
    if (field) return String(untracked(() => data.getField(item, field)) ?? '');
    if (item !== null && typeof item === 'object' && 'text' in item) return String(givenField(item, 'text') ?? '');
    const items = this.items(col);
    const value = items ? items.valueOf(item) : item;
    return value === null || value === undefined ? '' : String(value);
  }

  /** How the column's items are searched by text; `entered` holds the values entered in the row. */
  search(col: GridColumn<T>, row: T | null = null, entered: data.RowCheckContext<T> = nothingEntered(row)): TextSearch<any> {
    const lookup = col.lookup!;
    const fields = lookup.searchFields ?? (typeof lookup.textField === 'string' ? [lookup.textField] : []);
    const filter = lookup.filter ? untracked(() => lookup.filter!(row, entered)) : null;
    return { textOf: (item) => this.textOf(col, item), searchFields: fields, filter: filter ?? null, locale: this.locale() };
  }

  /**
   * What a lookup cell shows for `value`: a text the user chose, the row's own text (`textFrom`) while
   * the value is the row's, the item's text, nothing while it loads (the key is requested), or the key
   * itself when the source does not have it. The keys of a list (`multiple`) show their texts joined.
   */
  cell(col: GridColumn<T>, row: T | undefined, value: unknown, edited: boolean, ask = true): LookupCell {
    if (row === undefined || row === null || data.isEmpty(value)) return { text: '', state: 'none' };
    if (Array.isArray(value) && !(col.textFrom && !edited)) return this.listText(col, value, ask);
    const chosen = this.chosen.get(col.field)?.get(this.keyOf(col, value));
    if (chosen !== undefined) return { text: chosen, state: 'found' };
    if (col.textFrom && !edited) {
      const from = col.textFrom;
      const text = untracked(() => (typeof from === 'function' ? from(row) : data.getField(row, from)));
      return { text: text === null || text === undefined ? '' : String(text), state: 'found' };
    }
    return this.keyText(col, value, ask);
  }

  /** What a key shows without a row (a group's key): a text the user chose, the item's text, nothing while it loads, or the key itself when the source does not have it. */
  keyText(col: GridColumn<T>, value: unknown, ask = true): LookupCell {
    if (data.isEmpty(value)) return { text: '', state: 'none' };
    if (Array.isArray(value)) return this.listText(col, value, ask);
    const chosen = this.chosen.get(col.field)?.get(this.keyOf(col, value));
    if (chosen !== undefined) return { text: chosen, state: 'found' };
    const items = this.items(col);
    if (!items) return { text: String(value), state: 'none' };
    const known = items.get(value);
    if (!known) {
      if (ask) void items.request([value]);
      return { text: '', state: 'loading' };
    }
    if (known.state === 'found') return { text: known.text ?? this.textOf(col, known.item), state: 'found' };
    if (known.state === 'missing') return { text: String(value), state: 'missing', hint: this.texts.missing() };
    return { text: '', state: 'loading' };
  }

  /**
   * The texts of a list of keys joined: loading while one of them is, else missing while one of them is not in the
   * source (that one shows itself).
   */
  private listText(col: GridColumn<T>, value: readonly unknown[], ask: boolean): LookupCell {
    const looks = listValues(value).map((v) => this.keyText(col, v, ask));
    if (!looks.length) return { text: '', state: 'none' };
    const text = joinItems(looks.map((l) => l.text), this.locale());
    if (looks.some((l) => l.state === 'loading')) return { text, state: 'loading' };
    if (looks.some((l) => l.state === 'missing')) return { text, state: 'missing', hint: this.texts.missing() };
    return { text, state: looks.some((l) => l.state === 'found') ? 'found' : 'none' };
  }

  /** The text of a key as known now: the one the user chose, the item's, else the key itself. A list's texts are joined. */
  textOfKey(col: GridColumn<T>, value: unknown): string {
    if (data.isEmpty(value)) return '';
    if (Array.isArray(value)) return joinItems(listValues(value).map((v) => this.textOfKey(col, v)), this.locale());
    const chosen = this.chosen.get(col.field)?.get(this.keyOf(col, value));
    if (chosen !== undefined) return chosen;
    const known = this.items(col)?.get(value);
    return known?.state === 'found' ? (known.text ?? this.textOf(col, known.item)) : String(value);
  }

  /** Remembers what the user chose for a key: its item (or its text), for this column and every list of the source; for a list of keys, the items chosen. */
  remember(col: GridColumn<T>, value: unknown, itemOrText: unknown) {
    if (Array.isArray(value)) {
      const items = this.items(col);
      if (!items || !Array.isArray(itemOrText)) return;
      for (const item of itemOrText) this.remember(col, items.valueOf(item), item);
      return;
    }
    if (data.isEmpty(value) || itemOrText === undefined || itemOrText === null) return;
    const text = typeof itemOrText === 'string' ? itemOrText : this.textOf(col, itemOrText);
    let byKey = this.chosen.get(col.field);
    if (!byKey) this.chosen.set(col.field, (byKey = new Map()));
    byKey.set(this.keyOf(col, value), text);
    this.items(col)?.remember(value, itemOrText as object | string);
  }

  /** Whether the source said it does not have the key (a failed request does not count). */
  isMissing(col: GridColumn<T>, value: unknown): boolean {
    if (Array.isArray(value)) return listValues(value).some((v) => this.isMissing(col, v));
    if (data.isEmpty(value) || this.chosen.get(col.field)?.has(this.keyOf(col, value))) return false;
    const known = this.items(col)?.get(value);
    return known?.state === 'missing' && !known.failed;
  }

  /** Asks for the keys of the given rows in the lookup columns (as `valueOf` reads them: by default the unsaved edits left aside); resolves when all of them are known. */
  async load(cols: readonly GridColumn<T>[], rows: readonly T[], valueOf: (row: T, col: GridColumn<T>) => unknown = (row, col) => cellValue(col, row)): Promise<void> {
    const waits: Promise<void>[] = [];
    for (const col of cols) {
      const items = this.items(col);
      if (!items) continue;
      const keys = new Set<unknown>();
      for (const row of rows) {
        for (const value of listValues(valueOf(row, col))) keys.add(value);
      }
      waits.push(items.request(keys));
    }
    await Promise.all(waits);
  }

  /**
   * A pasted or typed text read as a key: the one item whose text it is (case aside), among the items
   * known, else asked from the source. None, or several, is a message. A list (`multiple`) is split at the locale's
   * separator and each part read so.
   */
  parse(col: GridColumn<T>, text: string, row: T | null, entered: data.RowCheckContext<T>, messages: { none: string; several: string }): EditorValue | Promise<EditorValue> {
    if (col.multiple) {
      const one = { ...col, multiple: false };
      const reads = splitItems(text, this.locale()).map((part) => this.parse(one, part, row, entered, messages));
      const join = (all: EditorValue[]): EditorValue => all.find((r) => !r.ok) ?? { ok: true, value: all.map((r) => (r as { value: unknown }).value) };
      return reads.some((r) => r instanceof Promise) ? Promise.all(reads).then(join) : join(reads as EditorValue[]);
    }
    const plain = text.trim();
    if (!plain) return { ok: true, value: null };
    const items = this.items(col);
    if (!items) return { ok: false, message: messages.none };
    const search = this.search(col, row, entered);
    const pick = (found: unknown[]): EditorValue => {
      if (found.length !== 1) return { ok: false, message: found.length ? messages.several : messages.none };
      const value = items.valueOf(found[0]);
      this.remember(col, value, found[0]);
      return { ok: true, value };
    };
    const known = items.findLoadedByText(plain, search);
    if (known.length || items.inMemory) return pick(known);
    return items.findByText(plain, search).then(pick, () => ({ ok: false, message: messages.none }));
  }

  /**
   * How rows in memory read this column for sorting: `sortField`, `textFrom`, the text shown
   * (`lookup.sortBy: 'text'`), else `undefined` (the value). A list (`multiple`) is read as its values, `null` when it
   * has none: the grid compares lists by their texts.
   */
  sortValue(col: GridColumn<T>): ((row: T) => unknown) | undefined {
    if (col.sortField) {
      const field = col.sortField;
      return (row) => data.getField(row, field);
    }
    const from = col.textFrom;
    if (typeof from === 'function') return from;
    if (from) return (row) => data.getField(row, from);
    if (col.multiple) {
      return (row) => {
        const values = listValues(cellValue(col, row));
        return values.length ? values : null;
      };
    }
    if (!this.sortsByText(col)) return col.value;
    return (row) => {
      const value = cellValue(col, row);
      if (data.isEmpty(value)) return null;
      const chosen = this.chosen.get(col.field)?.get(this.keyOf(col, value));
      if (chosen !== undefined) return chosen;
      const known = this.items(col)?.get(value);
      return known?.state === 'found' ? (known.text ?? this.textOf(col, known.item)) : null;
    };
  }

  /** Rows in memory sort this lookup column by the text shown (always for a list of keys): every key of the rows must be known first. */
  sortsByText(col: GridColumn<T>): boolean {
    return !!col.lookup && !col.sortField && !col.textFrom && (!!col.multiple || readField(col.lookup, 'sortBy') === 'text');
  }

  /** The field a server sorts by for this column: `sortField`, the field of `textFrom`, else the column's own. */
  sortFieldOf(col: GridColumn<T>): string {
    return col.sortField ?? (typeof col.textFrom === 'string' ? col.textFrom : col.field);
  }

  /** Forgets the texts of these columns; they are requested again. */
  refresh(cols: readonly GridColumn<T>[]) {
    const seen = new Set<KeyedItems<any>>();
    for (const col of cols) {
      this.chosen.delete(col.field);
      const items = this.items(col);
      if (items && !seen.has(items)) {
        seen.add(items);
        items.clear();
      }
    }
  }

  dispose() {
    for (const sub of this.watched.values()) sub.dispose();
    this.watched.clear();
    this.changedEmitter.dispose();
  }
}
