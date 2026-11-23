import type { DiagramNode } from './diagram-node';
import type { DiagramTableColumn } from './diagram-table-column';

/** A node of the built-in `table` kind: its `text` is the table's name. */
export interface DiagramTableNode extends DiagramNode {
  /** Its columns, in order. Changed in place, they are read on `refresh()`. */
  columns: DiagramTableColumn[];
  /**
   * Shows a box before each column, which the user ticks and clears, as one is chosen for a query; the column's `checked`
   * holds it, and `onColumnChecked` tells it.
   */
  checkable?: boolean;
}
