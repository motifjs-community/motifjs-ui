import type { DiagramNode } from './diagram-node';

/** The pointer came over a node or left it: over its content, its ports and its frame alike. */
export interface DiagramNodePointerEventArgs<N extends DiagramNode = DiagramNode> {
  readonly node: N;
  readonly event: PointerEvent;
}
