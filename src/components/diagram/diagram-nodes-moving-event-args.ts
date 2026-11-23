import type { DiagramNode } from './diagram-node';

/** Occurs when the user starts to drag nodes; `cancel` keeps them where they are. */
export interface DiagramNodesMovingEventArgs<N extends DiagramNode = DiagramNode> {
  readonly nodes: readonly N[];
  cancel: boolean;
}
