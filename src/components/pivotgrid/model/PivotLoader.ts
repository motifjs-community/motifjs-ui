import { data } from '@motifx-community/data';
import type { PivotExpansion } from './PivotExpansion';
import type { PivotFields } from './PivotFields';

const TYPES: Record<string, data.FieldType> = { text: 'string', number: 'number', date: 'date', datetime: 'datetime', boolean: 'boolean' };

/**
 * Loads the pivot of the fields: rows in memory through an `ArrayAdapter` of its own, or a data source's query through
 * its adapter. Where the rows are in the browser every member is computed at once, so opening one only shows it; a
 * server computes the members open, and is asked again when one opens. A new load stops the one before.
 */
export class PivotLoader<T> {
  private running: AbortController | null = null;
  private own: { rows: readonly T[]; key: string; locale: string; adapter: data.ArrayAdapter<T & object, unknown> } | null = null;

  /** Whether the members open are what is loaded: the source's adapter computes pivots. */
  remote(source: data.DataSource<T, any> | null): boolean {
    return !!source && source.adapter.capabilities.pivot === true;
  }

  /** The pivot of `fields` over `rows`, or over `source` when there is one. Rejects with an `AbortError` when a later load starts. */
  load(rows: readonly T[], source: data.DataSource<T, any> | null, fields: PivotFields<T>, expansion: PivotExpansion, locale: string): Promise<data.PivotLoadResult> {
    this.running?.abort();
    const controller = new AbortController();
    this.running = controller;
    const remote = this.remote(source);
    const options: data.PivotLoadOptions<T> = {
      ...fields.options(remote ? expansion.request('row', fields.rows) : true, remote ? expansion.request('column', fields.columns) : true),
      signal: controller.signal,
    };
    const loading = source ? source.loadPivot(options) : this.adapterOf(rows, fields, locale).loadPivot(options);
    return loading.finally(() => {
      if (this.running === controller) this.running = null;
    });
  }

  /** Stops the load under way. */
  stop() {
    this.running?.abort();
    this.running = null;
  }

  dispose() {
    this.stop();
    this.own?.adapter.dispose();
    this.own = null;
  }

  /** The adapter over the rows, with the fields' types; made again when the rows, the types or the locale change. */
  private adapterOf(rows: readonly T[], fields: PivotFields<T>, locale: string): data.ArrayAdapter<T & object, unknown> {
    const types: Record<string, data.FieldType> = {};
    for (const f of fields.fields) if (f.type && TYPES[f.type]) types[fields.nameOf(f)] = TYPES[f.type];
    const key = JSON.stringify(types);
    const own = this.own;
    if (own && own.rows === rows && own.key === key && own.locale === locale) return own.adapter;
    own?.adapter.dispose();
    // The array is read as it is, every load.
    const adapter = new data.ArrayAdapter<T & object, unknown>({ data: () => rows as (T & object)[], fields: types, locale });
    this.own = { rows, key, locale, adapter };
    return adapter;
  }
}
