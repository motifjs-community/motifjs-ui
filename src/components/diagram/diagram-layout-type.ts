/**
 * How `Diagram.layout` places the nodes: in layers that the connections run across (`layered`), as a tree under the
 * nodes no connection comes into (`tree`), or in rows (`grid`).
 */
export type DiagramLayoutType = 'layered' | 'tree' | 'grid';
