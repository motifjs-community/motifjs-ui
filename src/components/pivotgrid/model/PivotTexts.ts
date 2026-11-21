import type { data } from '@motifx-community/data';
import type { UiStrings } from '../../../core/ui-strings';
import type { CellFormatter } from '../../../parts/table/CellFormatter';
import { shows } from './PivotDisplay';
import type { PivotAxisLevel, PivotFields } from './PivotFields';
import type { PivotLine } from './pivot-line';

type Text = (key: keyof UiStrings, values?: Record<string, unknown>) => string;

/** How a share shows without a format of its field's own. */
const PERCENT: Intl.NumberFormatOptions = { style: 'percent', maximumFractionDigits: 2 };

/**
 * The texts of a pivot: a member by its level's interval and its field's type and format, a total by its member, a
 * value by its data field.
 */
export class PivotTexts<T> {
  private readonly month: Intl.DateTimeFormat;
  private readonly weekday: Intl.DateTimeFormat;

  constructor(
    private readonly fields: PivotFields<T>,
    private readonly formatter: CellFormatter,
    private readonly text: Text,
  ) {
    this.month = new Intl.DateTimeFormat(formatter.locale, { month: 'long' });
    this.weekday = new Intl.DateTimeFormat(formatter.locale, { weekday: 'long' });
  }

  /** A member's text; the grand total's for the root of an axis. */
  member(axis: 'row' | 'column', member: data.PivotMember): string {
    const depth = member.path.length;
    if (!depth) return this.text('pivotGrandTotal');
    const level = (axis === 'row' ? this.fields.rows : this.fields.columns)[depth - 1];
    return level ? this.key(level, member.key) : String(member.key);
  }

  /** The text of a member's total ("Ankara total"), or of the grand total. */
  total(axis: 'row' | 'column', member: data.PivotMember): string {
    return member.path.length ? this.text('pivotTotal', { member: this.member(axis, member) }) : this.text('pivotGrandTotal');
  }

  /**
   * A line as it is read out and copied: its members from the top down (“East › Ankara”), a total, or the grand total;
   * with `measure`, the title of the data field the line shows after them.
   */
  line(axis: 'row' | 'column', line: PivotLine, measure = false): string {
    const path = line.member.path;
    let text = this.member(axis, line.member);
    if (path.length) {
      const levels = axis === 'row' ? this.fields.rows : this.fields.columns;
      const parts = path.map((key, i) => (levels[i] ? this.key(levels[i], key) : String(key)));
      if (line.kind === 'total') parts[parts.length - 1] = this.total(axis, line.member);
      text = parts.join(' › ');
    }
    const field = measure && line.measure >= 0 ? this.fields.data[line.measure] : undefined;
    return field ? `${text} › ${this.fields.title(field)}` : text;
  }

  /** A member's key as its level shows it: a year, a quarter, a month's or a weekday's name, a range, or the value formatted. */
  key(level: PivotAxisLevel<T>, key: unknown): string {
    if (key === null || key === undefined) return this.text('pivotEmpty');
    const { field, interval } = level;
    switch (interval) {
      case undefined:
        return this.formatter.text({ type: field.type, format: field.format }, {}, key);
      case 'year':
      case 'day':
        return String(key);
      case 'quarter':
        return this.text('pivotQuarter', { quarter: key });
      case 'month':
        return this.month.format(new Date(2000, Number(key) - 1, 1));
      case 'dayOfWeek':
        // 2 January 2000 was a Sunday, day 0.
        return this.weekday.format(new Date(2000, 0, 2 + Number(key)));
      case 'date':
        return this.formatter.text({ type: 'date', format: field.format }, {}, key);
      default: {
        const number = (n: number) => this.formatter.text({ type: 'number', format: field.format }, {}, n);
        return this.text('pivotRange', { from: number(Number(key)), to: number(Number(key) + interval) });
      }
    }
  }

  /** What a cell without a value is read as. */
  noValue(): string {
    return this.text('pivotNoValue');
  }

  /** What a member or a value not read yet is read as, in a pivot read in parts. */
  loading(): string {
    return this.text('loading');
  }

  /**
   * A value of a data field as its cell shows it; `''` for none. A count shows as a plain number and a share as a
   * percentage, unless the field has a format; what `calculateSummaryValue` gives, by what it is.
   */
  value(measure: number, value: unknown): string {
    const field = this.fields.data[measure];
    if (!field || value === undefined || value === null || (typeof value === 'number' && Number.isNaN(value))) return '';
    if (field.calculateSummaryValue) {
      const type = typeof value === 'number' ? 'number' : value instanceof Date ? 'date' : null;
      return type ? this.formatter.text({ type, format: field.format }, {}, value) : String(value);
    }
    if (shows(field) === 'percent' && !field.format && typeof value === 'number') return this.formatter.text({ type: 'number', format: PERCENT }, {}, value);
    const summary = field.summaryType ?? 'count';
    const count = summary === 'count' || summary === 'countDistinct';
    if (count && !field.format && typeof value === 'number') return this.formatter.count(value);
    const number = count || summary === 'sum' || summary === 'avg';
    const type = number ? 'number' : (field.type ?? (typeof value === 'number' ? 'number' : value instanceof Date ? 'date' : 'text'));
    return this.formatter.text({ type, format: field.format }, {}, value);
  }

  /**
   * The `Intl` options a value of a data field shows with, as `value` writes it: what a file writes a number or a date
   * with, kept a number or a date. `undefined` for any other value, and where the field's `format` is a function.
   */
  valueFormat(measure: number, value: unknown): { number?: Intl.NumberFormatOptions; date?: Intl.DateTimeFormatOptions } | undefined {
    const field = this.fields.data[measure];
    if (!field || typeof field.format === 'function') return undefined;
    const given = field.format;
    if (value instanceof Date) return { date: (given as Intl.DateTimeFormatOptions | undefined) ?? (field.type === 'datetime' && !field.calculateSummaryValue ? { dateStyle: 'short', timeStyle: 'short' } : { dateStyle: 'short' }) };
    if (typeof value !== 'number' || Number.isNaN(value)) return undefined;
    if (!field.calculateSummaryValue) {
      if (shows(field) === 'percent' && !given) return { number: PERCENT };
      const summary = field.summaryType ?? 'count';
      const number = summary === 'count' || summary === 'countDistinct' || summary === 'sum' || summary === 'avg';
      if (!number && field.type !== undefined && field.type !== 'number') return undefined;
    }
    return { number: (given as Intl.NumberFormatOptions | undefined) ?? {} };
  }
}
