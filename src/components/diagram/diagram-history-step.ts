import type { DiagramChange } from './diagram-change';
import type { DiagramEdge } from './diagram-edge';
import type { DiagramNode } from './diagram-node';

/** A step of a diagram's history: what puts the change back, what makes it again, and what it was. */
export interface DiagramHistoryStep<N extends DiagramNode = DiagramNode, E extends DiagramEdge = DiagramEdge> {
  undo(): void;
  redo(): void;
  change: DiagramChange<N, E>;
}
