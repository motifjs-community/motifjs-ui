import type { DiagramEdge } from './diagram-edge';
import type { DiagramNode } from './diagram-node';

/** A change the app made, for `Diagram.record`: what puts it back, what makes it again, and what it changed. */
export interface DiagramEdit<N extends DiagramNode = DiagramNode, E extends DiagramEdge = DiagramEdge> {
  undo(): void;
  redo(): void;
  /** The nodes and the connections it changed, which `onHistoryChanged` tells. */
  nodes?: readonly N[];
  edges?: readonly E[];
}
