import type { DiagramEdge } from './diagram-edge';

/** Occurs after a new connection was added to `edges`. */
export interface DiagramConnectedEventArgs<E extends DiagramEdge = DiagramEdge> {
  readonly edge: E;
  readonly byUser: boolean;
}
