import type { DiagramEdge } from './diagram-edge';
import type { DiagramNode } from './diagram-node';

/** Occurs whenever the selected nodes or connections change. */
export interface DiagramSelectionChangedEventArgs<N extends DiagramNode = DiagramNode, E extends DiagramEdge = DiagramEdge> {
  readonly nodes: readonly N[];
  readonly edges: readonly E[];
  /** `true` when the user selected, `false` when code did. */
  readonly byUser: boolean;
}
