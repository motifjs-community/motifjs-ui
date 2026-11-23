import type { DiagramNode } from './diagram-node';

/** Occurs when the user starts to resize a node; `cancel` keeps its size. */
export interface DiagramNodeResizingEventArgs<N extends DiagramNode = DiagramNode> {
  readonly node: N;
  cancel: boolean;
}
