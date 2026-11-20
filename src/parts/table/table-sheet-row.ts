import type { TableSheetCell } from './table-sheet-cell';

/** A row of a `TableSheet`, one cell per column. */
export interface TableSheetRow<C extends TableSheetCell = TableSheetCell> {
  readonly rowType: 'header' | 'group' | 'data' | 'groupFooter' | 'totalFooter';
  /** The outline level: 0 for the header, the totals and top groups, and one more than the group for its rows. */
  readonly level: number;
  readonly cells: readonly C[];
}
