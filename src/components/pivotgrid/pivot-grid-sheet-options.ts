import type { PivotGridLoadPanel } from './pivot-grid-load-panel';

/** How `exportSheet()` collects the pivot. Every field has a default. */
export interface PivotGridSheetOptions {
  /** The file format being written, told in `onExported`. The default is `'xlsx'`. */
  format?: string;
  /** Writes the rows of column headers and the corner. The default is `true`. */
  headers?: boolean;
  /** Called after each part of a pivot read in parts arrives, with the rows read and the rows there are. */
  onProgress?: (loaded: number, total: number) => void;
  /** Stops the export; its promise rejects with an `AbortError`. */
  signal?: AbortSignal;
  /** The panel over the table while the export runs; it shows only after a moment. It is enabled by default. */
  loadPanel?: boolean | PivotGridLoadPanel;
}
