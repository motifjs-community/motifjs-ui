/** Occurs after an export is written (`exportCsv`, `exportSheet` and the functions that use it). */
export interface PivotGridExportedEventArgs {
  /** `'csv'`, or the format the sheet was collected for (`'xlsx'`, `'pdf'`…). */
  readonly format: string;
  /** The rows of lines written, without the rows of column headers. */
  readonly rows: number;
  /** The CSV text, for `'csv'`. */
  readonly text?: string;
}
