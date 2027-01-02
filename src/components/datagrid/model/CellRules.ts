import { untracked } from '@motifx/core';
import { data } from '@motifx-community/data';
import type { UiStrings } from '../../../core/ui-strings';
import { checkRules } from '../../../parts/validation/check-rules';
import type { ValidationRule } from '../../../parts/validation/validation-rule';
import type { GridColumn } from '../grid-column';
import type { GridValidationRule } from '../grid-validation-rule';
import { emptyCell } from '../../../parts/table/cell-list';
import { sameValue } from '../../../parts/table/same-value';
import { readField } from './read-field';

/** Rules an empty value passes unless they say otherwise. */
const PASS_EMPTY = new Set<string>(['numeric', 'range', 'pattern', 'email']);

const COMPARE: Record<string, (a: any, b: any) => boolean> = {
  '==': (a, b) => a == b,
  '!=': (a, b) => a != b,
  '===': (a, b) => a === b,
  '!==': (a, b) => a !== b,
  '<': (a, b) => a < b,
  '<=': (a, b) => a <= b,
  '>': (a, b) => a > b,
  '>=': (a, b) => a >= b,
};

interface Checked {
  value: unknown;
  round: number;
  message: string;
  always: boolean;
  /** Times it was asked again because another value of the row changed, since a save began to wait for the row. */
  again: number;
}

/** How often a value is checked again while a save waits, because others of its row change. It only stops a rule that writes another value each time it is asked; a user who keeps changing the row meanwhile does not get there. */
const MAX_AGAIN = 10;

const textOf = (v: unknown) => (v === null || v === undefined ? '' : String(v));

function isNumeric(v: unknown): boolean {
  if (typeof v === 'number') return Number.isFinite(v);
  return typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v));
}

/**
 * The columns' `validationRules`, checked with the kit's `checkRules`. A result is kept per row and
 * field with the value it was found for: the same value is not checked again, except by a rule that
 * asks for it (`reevaluate`, `compare`), which runs once per check of the row (`round`).
 */
export class CellRules<T> {
  /** Grows with each check of a row the user or the code starts. */
  round = 0;
  private readonly results = new Map<string, Map<string, Checked>>();
  /** Checks still running, so the same value is not checked twice at once. */
  private readonly running = new Map<string, Map<string, { value: unknown; round: number; again: number; done: Promise<string> }>>();

  constructor(private readonly text: (key: keyof UiStrings) => string) {}

  has(col: GridColumn<T>): boolean {
    return !!col.validationRules?.length;
  }

  /** A rule waits for a promise: the cell shows that it is busy meanwhile. */
  waits(col: GridColumn<T>): boolean {
    return !!col.validationRules?.some((r) => r.type === 'async');
  }

  /** A column that must be filled in: a `required` rule. */
  requires(col: GridColumn<T>): boolean {
    return !!col.validationRules?.some((r) => r.type === 'required');
  }

  /** The message found for this value (`''`: it passed), or `undefined` when it has to be checked. */
  known(rowId: string, col: GridColumn<T>, value: unknown): string | undefined {
    const found = this.results.get(rowId)?.get(col.field);
    if (!found || !sameValue(found.value, value) || (found.always && found.round !== this.round)) return undefined;
    return found.message;
  }

  /** Checks the value against the column's rules: the ones in order, then the `async` ones together. A check of the same value still running is shared. */
  check(rowId: string, col: GridColumn<T>, value: unknown, row: T, context: data.RowCheckContext<T>): Promise<string> {
    let byField = this.running.get(rowId);
    const same = byField?.get(col.field);
    if (same && sameValue(same.value, value) && (same.round >= 0 || !this.always(col))) {
      same.round = this.round;
      return same.done;
    }
    if (!byField) this.running.set(rowId, (byField = new Map()));
    const before = same ?? this.results.get(rowId)?.get(col.field);
    const again = before && before.round < 0 && sameValue(before.value, value) ? before.again + 1 : 0;
    const run = { value, round: this.round, again, done: Promise.resolve('') };
    run.done = this.checkNow(col, value, row, context).then((message) => {
      // A later check has started, or the column has other rules: this answer says nothing of the value now.
      if (byField.get(col.field) !== run) return '';
      byField.delete(col.field);
      this.keep(rowId, col, run, message);
      return message;
    });
    byField.set(col.field, run);
    return run.done;
  }

  /** Drops what was found for a row, or for every row. */
  forget(rowId?: string) {
    if (rowId === undefined) {
      this.results.clear();
      this.running.clear();
    } else {
      this.results.delete(rowId);
      this.running.delete(rowId);
    }
  }

  /** Another value of the row changed: the rules that run on every check of the row (`compare`, `reevaluate`) are asked again before it is sent. */
  otherChanged(rowId: string, field: string) {
    for (const byField of [this.results.get(rowId), this.running.get(rowId)]) {
      for (const [other, found] of byField ?? []) if (other !== field && found.again < MAX_AGAIN) found.round = -1;
    }
  }

  /** A save begins to wait for the row: its values may be checked again as often as before, and one that reached its limit is not known any more. */
  waitStarts(rowId: string) {
    for (const byField of [this.results.get(rowId), this.running.get(rowId)]) {
      for (const found of byField?.values() ?? []) {
        if (found.again >= MAX_AGAIN) found.round = -1;
        found.again = 0;
      }
    }
  }

  /** A column has other rules now: what the ones before found goes, and what they still have to answer is not taken. */
  rulesChanged(field: string) {
    for (const byField of [...this.results.values(), ...this.running.values()]) byField.delete(field);
  }

  /** A rule of the column runs on every round, not only for a new value. */
  private always(col: GridColumn<T>): boolean {
    return !!col.validationRules?.some((r) => r.type === 'compare' || (r.type === 'async' ? r.reevaluate !== false : 'reevaluate' in r && !!r.reevaluate));
  }

  private keep(rowId: string, col: GridColumn<T>, { value, round, again }: { value: unknown; round: number; again: number }, message: string) {
    let byField = this.results.get(rowId);
    if (!byField) this.results.set(rowId, (byField = new Map()));
    byField.set(col.field, { value, round, message, always: this.always(col), again });
  }

  private async checkNow(col: GridColumn<T>, value: unknown, row: T, context: data.RowCheckContext<T>): Promise<string> {
    const rules = col.validationRules ?? [];
    let message = '';
    for (const rule of rules) {
      if (rule.type === 'async') continue;
      message = await this.one(rule, value, row, context, col);
      if (message) break;
    }
    if (!message) {
      const found = await Promise.all(rules.filter((r) => r.type === 'async').map((r) => this.one(r, value, row, context, col)));
      message = found.find(Boolean) ?? '';
    }
    return message;
  }

  private async one(rule: GridValidationRule<T>, value: unknown, row: T, context: data.RowCheckContext<T>, col: GridColumn<T>): Promise<string> {
    const trims = (rule.type === 'required' || rule.type === 'stringLength') && rule.trim !== false;
    const shown = trims && typeof value === 'string' ? value.trim() : value;
    const empty = emptyCell(shown);
    if (rule.type === 'required') return this.run(shown, { type: 'required', message: this.message(rule, 'required') }, empty);
    if (empty && (rule.ignoreEmptyValue ?? PASS_EMPTY.has(rule.type))) return '';
    switch (rule.type) {
      case 'numeric':
        return this.run(value, { type: 'custom', ignoreEmpty: false, check: isNumeric, message: this.message(rule, 'gridInvalidNumber') }, false);
      case 'range':
        if (empty) return readField(rule, 'message') ?? this.text('invalid');
        return this.run(value, { type: 'range', min: rule.min, max: rule.max, message: rule.message }, false);
      case 'stringLength':
        return this.run(textOf(shown), { type: 'length', min: rule.min, max: rule.max, message: rule.message }, false);
      case 'pattern': {
        const pattern = () => {
          const p = readField(rule, 'pattern');
          return typeof p === 'string' ? new RegExp(p) : p;
        };
        return this.run(textOf(value), { type: 'pattern', pattern, message: this.message(rule, 'invalidFormat') }, false);
      }
      case 'email':
        return this.run(textOf(value), { type: 'email', message: this.message(rule, 'invalidEmail') }, false);
      case 'compare': {
        const same = COMPARE[rule.comparisonType ?? '=='] ?? COMPARE['=='];
        return this.run(value, { type: 'custom', ignoreEmpty: false, check: (v) => same(v, untracked(() => rule.comparisonTarget(row, context))), message: this.message(rule, 'noMatch') }, false);
      }
      case 'custom':
        return this.run(value, { type: 'custom', ignoreEmpty: false, check: (v) => untracked(() => rule.validationCallback({ value: v, row, context, column: col, rule })), message: this.message(rule, 'invalid') }, false);
      case 'async': {
        const check = async (v: unknown) => {
          try {
            const result = await untracked(() => rule.validationCallback({ value: v, row, context, column: col, rule }));
            if (result && typeof result === 'object') return result.isValid ? true : result.message || false;
            return result;
          } catch (error) {
            return typeof error === 'string' ? error || false : (error as Error | undefined)?.message || false;
          }
        };
        return this.run(value, { type: 'custom', ignoreEmpty: false, check, message: this.message(rule, 'invalid') }, false);
      }
    }
  }

  /** The rule's own message, else the grid's text (its `texts`, then `uiLocale`). */
  private message(rule: GridValidationRule<T>, key: keyof UiStrings): () => string {
    return () => readField(rule, 'message') ?? this.text(key);
  }

  private async run(value: unknown, rule: ValidationRule<any>, empty: boolean): Promise<string> {
    const failed = await checkRules(value, [rule], empty);
    return failed ? failed() : '';
  }
}
