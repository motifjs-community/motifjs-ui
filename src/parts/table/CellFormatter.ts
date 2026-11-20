import { untracked } from '@motifx/core';
import { data } from '@motifx-community/data';
import { parseNumber } from '../../components/numberbox/number-text';
import type { EditorValue } from './editor-value';
import type { FormatColumn } from './format-column';
import { joinItems, listValues, splitItems } from './cell-list';
import { dateLike } from './date-like';
import { isDateType } from './date-type';
import { optionOf } from './option-of';
import { parseDateText } from './parse-date-text';
import { sameValue } from './same-value';

const pad = (n: number) => String(n).padStart(2, '0');

/** Formats cell values as text and parses them back by column type, using `Intl` in one locale. Also formats record counts. */
export class CellFormatter {
  readonly collator: Intl.Collator;
  private readonly number: Intl.NumberFormat;
  private readonly date: Intl.DateTimeFormat;
  private readonly dateTime: Intl.DateTimeFormat;
  /** Formatters of the columns' own `Intl` options. */
  private readonly own = new WeakMap<object, Intl.NumberFormat | Intl.DateTimeFormat>();

  constructor(
    readonly locale: string,
    private readonly yesNo: () => [string, string],
    private readonly messages: () => { number: string; date: string; other: string } = () => ({ number: '', date: '', other: '' }),
    /** Texts read as yes and as no, besides the yes / no words. */
    private readonly boolTexts: () => [readonly string[], readonly string[]] = () => [['true', '1', 'x', '✓', '✔'], ['false', '0', '']],
    /** The choices of a list column outside a row; `null` while they are on their way. */
    private readonly choicesOf: (col: FormatColumn<any>) => { value: unknown; label: string }[] | null = (col) => (Array.isArray(col.options) ? col.options.map(optionOf) : []),
  ) {
    this.number = new Intl.NumberFormat(locale);
    this.date = new Intl.DateTimeFormat(locale, { dateStyle: 'short' });
    this.dateTime = new Intl.DateTimeFormat(locale, { dateStyle: 'short', timeStyle: 'short' });
    this.collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });
  }

  /** A plain number: record counts, page numbers. */
  count(n: number): string {
    return this.number.format(n);
  }

  /** Display text of a cell; `v` is the value to show (the unsaved edit, when there is one). A list's values are joined. */
  text<T>(col: FormatColumn<T>, row: T | undefined, v: unknown): string {
    if (row === undefined || row === null) return '';
    const format = col.format;
    if (typeof format === 'function') return untracked(() => format(v, row));
    if (col.multiple && Array.isArray(v)) return joinItems(listValues(v).map((x) => this.one(col, x)), this.locale);
    return this.one(col, v);
  }

  /** The text of one value by the column type. */
  private one<T>(col: FormatColumn<T>, v: unknown): string {
    if (data.isEmpty(v)) return '';
    switch (col.type) {
      case 'number':
        return typeof v === 'number' ? this.numberFormat(col).format(v) : String(v);
      case 'date':
      case 'datetime': {
        const d = data.toDate(v);
        return d ? this.dateFormat(col).format(d) : String(v);
      }
      case 'boolean':
        return this.yesNo()[v ? 0 : 1];
      case 'list':
        return this.optionLabel(col, v) ?? String(v);
      default:
        return String(v);
    }
  }

  /** The `Intl` options a number column shows its values with; `undefined` when its `format` is a function. */
  numberOptions<T>(col: FormatColumn<T>): Intl.NumberFormatOptions | undefined {
    if (typeof col.format === 'function') return undefined;
    return (col.format as Intl.NumberFormatOptions | undefined) ?? {};
  }

  /** The `Intl` options a date column shows its values with (the time too for `datetime`); `undefined` when its `format` is a function. */
  dateOptions<T>(col: FormatColumn<T>): Intl.DateTimeFormatOptions | undefined {
    if (typeof col.format === 'function') return undefined;
    return (col.format as Intl.DateTimeFormatOptions | undefined) ?? (col.type === 'datetime' ? { dateStyle: 'short', timeStyle: 'short' } : { dateStyle: 'short' });
  }

  /** A value as plain text in no locale's format: numbers as written in code, dates as `yyyy-mm-dd` (with the time when it has one), `true` / `false`. */
  raw<T>(col: FormatColumn<T>, v: unknown): string {
    if (col.multiple && Array.isArray(v)) return joinItems(listValues(v).map((x) => this.raw({ ...col, multiple: false }, x)), this.locale);
    if (data.isEmpty(v)) return '';
    if (v instanceof Date || (isDateType(col.type) && typeof v === 'number')) {
      const d = data.toDate(v)!;
      const day = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      return d.getHours() || d.getMinutes() || d.getSeconds() ? `${day}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}` : day;
    }
    return typeof v === 'object' ? JSON.stringify(v) : String(v);
  }

  /**
   * Text typed or pasted into a cell, read as the column's value: a number in the locale (or as
   * written in code), a date in the locale's order or ISO (kept in the kind of value `like` is), yes
   * or no, a list option by its text or value. Empty text is no value. A list (`multiple`) is split at the locale's
   * separator and each part read so; empty text is an empty list.
   */
  parse<T>(col: FormatColumn<T>, text: string, like: unknown): EditorValue {
    if (col.multiple) {
      const one = { ...col, multiple: false };
      const sample = Array.isArray(like) ? like[0] : like;
      const values: unknown[] = [];
      for (const part of splitItems(text, this.locale)) {
        const read = this.parse(one, part, sample);
        if (!read.ok) return read;
        values.push(read.value);
      }
      return { ok: true, value: values };
    }
    const plain = text.trim();
    if (plain === '' && col.type !== 'boolean') return { ok: true, value: null };
    switch (col.type) {
      case 'number': {
        const n = parseNumber(plain, this.locale);
        return n === null || Number.isNaN(n) ? { ok: false, message: this.messages().number } : { ok: true, value: n };
      }
      case 'date':
      case 'datetime': {
        const d = parseDateText(plain, this.locale);
        return d ? { ok: true, value: dateLike(d, like, col.type === 'datetime') } : { ok: false, message: this.messages().date };
      }
      case 'boolean': {
        const lower = plain.toLocaleLowerCase(this.locale);
        const [yes, no] = this.yesNo().map((t) => t.toLocaleLowerCase(this.locale));
        const [ownTrue, ownFalse] = this.boolTexts();
        const trueTexts = col.trueTexts ?? ownTrue;
        const falseTexts = col.falseTexts ?? ownFalse;
        const has = (list: readonly string[]) => list.some((t) => t.toLocaleLowerCase(this.locale) === lower);
        if (lower === yes || has(trueTexts)) return { ok: true, value: true };
        if (lower === no || has(falseTexts)) return { ok: true, value: false };
        return { ok: false, message: this.messages().other };
      }
      case 'list': {
        const choices = this.choicesOf(col);
        if (!choices) return { ok: true, value: plain };
        for (const opt of choices) {
          if (this.collator.compare(opt.label, plain) === 0 || String(opt.value) === plain) return { ok: true, value: opt.value };
        }
        return { ok: false, message: this.messages().other };
      }
      default:
        return { ok: true, value: text };
    }
  }

  private numberFormat<T>(col: FormatColumn<T>): Intl.NumberFormat {
    const options = col.format;
    if (!options || typeof options !== 'object') return this.number;
    let f = this.own.get(options);
    if (!f) this.own.set(options, (f = new Intl.NumberFormat(this.locale, options as Intl.NumberFormatOptions)));
    return f as Intl.NumberFormat;
  }

  private dateFormat<T>(col: FormatColumn<T>): Intl.DateTimeFormat {
    const options = col.format;
    if (!options || typeof options !== 'object') return col.type === 'datetime' ? this.dateTime : this.date;
    let f = this.own.get(options);
    if (!f) this.own.set(options, (f = new Intl.DateTimeFormat(this.locale, options as Intl.DateTimeFormatOptions)));
    return f as Intl.DateTimeFormat;
  }

  private optionLabel<T>(col: FormatColumn<T>, v: unknown): string | undefined {
    for (const opt of this.choicesOf(col) ?? []) if (sameValue(opt.value, v)) return opt.label;
    return undefined;
  }
}
