import type { DiagramEdge } from './diagram-edge';
import type { DiagramNode } from './diagram-node';

/** Occurs before nodes and connections are deleted: the connections of the nodes are among `edges`. `cancel` keeps them all. */
export interface DiagramDeletingEventArgs<N extends DiagramNode = DiagramNode, E extends DiagramEdge = DiagramEdge> {
  readonly nodes: readonly N[];
  readonly edges: readonly E[];
  readonly byUser: boolean;
  cancel: boolean;
}
