/** The panel over the table while an export runs: its text, its progress and a button that stops it. */
export interface PivotGridLoadPanel {
  /** Enables the panel. The default is `true`. */
  enabled?: boolean;
  /** The panel's text. The default is the `pivotExporting` text of `uiLocale`. */
  text?: string;
  /** Shows "1,000 of 25,000 rows" after the text, while a pivot read in parts is read. The default is `true`. */
  showProgress?: boolean;
  /** Shows a button that stops the export (its promise rejects with an `AbortError`). The default is `true`. */
  cancelButton?: boolean;
}
