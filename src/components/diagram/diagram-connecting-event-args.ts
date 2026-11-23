import type { DiagramConnection } from './diagram-connection';
import type { DiagramEdge } from './diagram-edge';

/** Occurs before a new connection is added: change the fields of `edge` it adds, or `cancel` it. */
export interface DiagramConnectingEventArgs<E extends DiagramEdge = DiagramEdge> {
  readonly connection: DiagramConnection;
  edge: E;
  readonly byUser: boolean;
  cancel: boolean;
}
