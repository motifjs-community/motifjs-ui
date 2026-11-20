import type { PivotGridField } from './pivot-grid-field';

/**
 * What `calculateCustomSummary` receives, once per step of one cell (or total) over its rows: `'start'` (set the
 * initial `totalValue`), `'calculate'` once per row (add `value` to `totalValue`), and `'finalize'` (adjust
 * `totalValue`, which becomes the cell's value).
 */
export interface PivotGridCustomSummaryInfo<T = any> {
  readonly field: PivotGridField<T>;
  readonly summaryProcess: 'start' | 'calculate' | 'finalize';
  /** With `'calculate'`, the row's value of the field, or the row itself when the field has neither `field` nor `value`. */
  readonly value: unknown;
  /** With `'calculate'`, the row. */
  readonly row: T | undefined;
  totalValue: unknown;
}
