import type { DiagramEdge } from './diagram-edge';
import type { DiagramNode } from './diagram-node';

/** Occurs after copies were added to `nodes` and `edges` by a paste or a duplicate; they are the selection now. */
export interface DiagramPastedEventArgs<N extends DiagramNode = DiagramNode, E extends DiagramEdge = DiagramEdge> {
  readonly nodes: readonly N[];
  readonly edges: readonly E[];
}
