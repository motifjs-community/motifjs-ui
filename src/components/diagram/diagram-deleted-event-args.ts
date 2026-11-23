import type { DiagramEdge } from './diagram-edge';
import type { DiagramNode } from './diagram-node';

/** Occurs after nodes and connections were taken out of `nodes` and `edges`. */
export interface DiagramDeletedEventArgs<N extends DiagramNode = DiagramNode, E extends DiagramEdge = DiagramEdge> {
  readonly nodes: readonly N[];
  readonly edges: readonly E[];
  readonly byUser: boolean;
}
