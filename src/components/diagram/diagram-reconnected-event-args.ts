import type { DiagramConnection } from './diagram-connection';
import type { DiagramEdge } from './diagram-edge';
import type { DiagramEdgeEnd } from './diagram-edge-end';

/** Occurs after an end of a connection moved; the edge's fields say where it is now. */
export interface DiagramReconnectedEventArgs<E extends DiagramEdge = DiagramEdge> {
  readonly edge: E;
  readonly end: DiagramEdgeEnd;
  /** The ends it joined before. */
  readonly previous: DiagramConnection;
}
