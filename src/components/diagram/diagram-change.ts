import type { DiagramEdge } from './diagram-edge';
import type { DiagramNode } from './diagram-node';

/**
 * What a step of the history did: nodes moved or resized, a node collapsed, a connection made, moved or its line
 * reshaped, items deleted or pasted, the nodes laid out, a node's text edited in place, or a change the app made
 * (`Diagram.record`).
 */
export interface DiagramChange<N extends DiagramNode = DiagramNode, E extends DiagramEdge = DiagramEdge> {
  readonly kind: 'move' | 'resize' | 'collapse' | 'connect' | 'reconnect' | 'reshape' | 'delete' | 'paste' | 'layout' | 'text' | 'edit';
  readonly nodes: readonly N[];
  readonly edges: readonly E[];
}
