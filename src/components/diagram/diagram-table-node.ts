import type { DiagramNode } from './diagram-node';
import type { DiagramTableColumn } from './diagram-table-column';

/** A node of the built-in `table` kind: its `text` is the table's name. */
export interface DiagramTableNode extends DiagramNode {
  /** Its columns, in order. Changed in place, they are read on `refresh()`. */
  columns: DiagramTableColumn[];
}
