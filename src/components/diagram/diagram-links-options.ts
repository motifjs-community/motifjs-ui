/** Which connections of a node `edgesOf` and `nodesOf` take. */
export interface DiagramLinksOptions {
  /** `'in'`: those that end at the node; `'out'`: those that start at it. Default: `'both'`. */
  direction?: 'in' | 'out' | 'both';
  /** Only those at this port of the node, by its `id`; a connection that names no port at the node is at none. */
  port?: string;
}
