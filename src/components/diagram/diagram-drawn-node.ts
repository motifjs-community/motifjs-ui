import type { DiagramNode } from './diagram-node';
import type { DiagramRect } from './diagram-rect';

/** A node on the surface, as `Diagram.drawnNodes` gives it. */
export interface DiagramDrawnNode<N extends DiagramNode = DiagramNode> {
  readonly node: N;
  /** Its place and size in the diagram's units. */
  readonly rect: DiagramRect;
  /** Whether it holds other nodes: a group or a lane. */
  readonly group: boolean;
}
