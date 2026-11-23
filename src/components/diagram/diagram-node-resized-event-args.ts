import type { DiagramNode } from './diagram-node';
import type { DiagramRect } from './diagram-rect';

/** Occurs after the user resized a node: its `x`, `y`, `width` and `height` hold the new place and size. */
export interface DiagramNodeResizedEventArgs<N extends DiagramNode = DiagramNode> {
  readonly node: N;
  readonly from: DiagramRect;
  readonly to: DiagramRect;
}
