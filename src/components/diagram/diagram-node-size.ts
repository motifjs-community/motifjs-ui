import type { DiagramNode } from './diagram-node';

/** The size a node gives, in the diagram's units; a side it does not give it takes from its content. */
export interface DiagramNodeSize {
  width?: number;
  height?: number;
}

/** Gives a node a size: a side without one is taken off, so the node takes it from its content again. */
export function giveSize(node: DiagramNode, size: DiagramNodeSize): void {
  if (size.width === undefined) delete node.width;
  else node.width = size.width;
  if (size.height === undefined) delete node.height;
  else node.height = size.height;
}
