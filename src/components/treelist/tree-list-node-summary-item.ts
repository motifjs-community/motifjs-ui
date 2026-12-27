import type { TreeListNodeSummaryType } from './tree-list-node-summary-type';

/**
 * A summary of the rows below a row, shown in a column of each row that has rows below it, in place of the row's own
 * value. Only the rows the list holds count: those the filter leaves, and on demand those that have loaded (or give the
 * value with `valueField`). Unsaved edits count. The cell is read only.
 */
export interface TreeListNodeSummaryItem<T = any> {
  /** The column whose values are summarized, and that shows the summary. */
  column: string;
  /** How the values are summarized. The default is `'sum'`. */
  summaryType?: TreeListNodeSummaryType;
  /** Counts only the rows with no rows below them. By default, every row below counts, at every level. */
  leavesOnly?: boolean;
  /** For `'custom'`: the value, from the rows below the row (in tree order) and the row itself. */
  calculate?: (rows: readonly T[], row: T) => unknown;
  /**
   * Reads the value from this field of the row instead: one a server works out, which counts the rows that have not
   * loaded. Every row that has or may have rows below it shows it.
   */
  valueField?: string;
  /** How the text reads, with `{0}` for the value, such as `'Σ {0}'`. By default, the value alone. */
  displayFormat?: string;
  /** Writes the text from the value and the value as formatted. */
  customizeText?: (e: { value: unknown; valueText: string }) => string;
}
