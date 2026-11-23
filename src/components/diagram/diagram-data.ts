import type { DiagramEdge } from './diagram-edge';
import type { DiagramNode } from './diagram-node';
import type { DiagramViewport } from './diagram-viewport';

/** What `Diagram.save` gives and `Diagram.load` takes: plain data, which `JSON.stringify` writes as it is. */
export interface DiagramData<N extends DiagramNode = DiagramNode, E extends DiagramEdge = DiagramEdge> {
  /** The version of the form of the data; `save` writes `1`. */
  version?: number;
  nodes: N[];
  edges?: E[];
  /** The view: where it was, for a load that shows the diagram as it was saved. */
  viewport?: DiagramViewport;
}
