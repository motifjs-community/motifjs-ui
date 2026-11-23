import type { DiagramConnection } from './diagram-connection';
import type { DiagramEdge } from './diagram-edge';
import type { DiagramEdgeEnd } from './diagram-edge-end';

/** Occurs before an end of a connection moves to another node or port; `cancel` keeps it. */
export interface DiagramReconnectingEventArgs<E extends DiagramEdge = DiagramEdge> {
  readonly edge: E;
  readonly end: DiagramEdgeEnd;
  /** The ends the connection will join. */
  readonly connection: DiagramConnection;
  cancel: boolean;
}
