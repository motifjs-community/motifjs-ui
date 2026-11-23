import type { DiagramNode } from './diagram-node';
import type { DiagramNodeMove } from './diagram-node-move';

/** Occurs after the user dropped the nodes they dragged; their `x` and `y` hold the new places. */
export interface DiagramNodesMovedEventArgs<N extends DiagramNode = DiagramNode> {
  readonly moves: readonly DiagramNodeMove<N>[];
}
