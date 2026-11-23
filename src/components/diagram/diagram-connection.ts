/** The two ends a connection joins: nodes by `id`, and their ports. */
export interface DiagramConnection {
  source: string;
  sourcePort?: string;
  target: string;
  targetPort?: string;
}
