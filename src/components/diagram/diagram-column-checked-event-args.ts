import type { DiagramNode } from './diagram-node';
import type { DiagramTableColumn } from './diagram-table-column';

/** Occurs after the box of a column of a table was ticked or cleared: its `checked` holds the new state. */
export interface DiagramColumnCheckedEventArgs<N extends DiagramNode = DiagramNode> {
  readonly node: N;
  readonly column: DiagramTableColumn;
  readonly checked: boolean;
  readonly byUser: boolean;
}
