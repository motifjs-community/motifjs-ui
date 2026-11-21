import type { EventArgs } from '@motifx/core';
import type { PivotGrid } from './PivotGrid';
import type { PivotGridExportOptions } from './pivot-grid-export-options';

/**
 * Occurs before an export starts (`exportCsv`, `exportTo`, the export button, "Export" in the menu). For `'csv'`, change
 * `options` or set `cancel = true`. For a format the pivot does not write, write it here:
 * `exportPivotGrid({ component: e.component, worksheet })` of `@motifx-community/ui/excel` for `'xlsx'`, of
 * `@motifx-community/ui/pdf` for `'pdf'`.
 */
export interface PivotGridExportingEventArgs extends EventArgs {
  /** `'csv'`, or the format asked for (`'xlsx'`, `'pdf'`…). */
  readonly format: 'csv' | 'xlsx' | 'pdf' | (string & {});
  /** The pivot. */
  readonly component: PivotGrid<any>;
  /** How the CSV is written. */
  options: PivotGridExportOptions;
}
