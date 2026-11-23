import type { DiagramEdge } from './diagram-edge';
import type { DiagramNode } from './diagram-node';

/**
 * Occurs before copies are added by a paste or a duplicate: they are new objects with new ids, a step of the grid away.
 * Change their fields (an id of the app's own), or `cancel` the paste.
 */
export interface DiagramPastingEventArgs<N extends DiagramNode = DiagramNode, E extends DiagramEdge = DiagramEdge> {
  readonly nodes: readonly N[];
  readonly edges: readonly E[];
  cancel: boolean;
}
