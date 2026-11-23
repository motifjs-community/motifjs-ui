import type { DiagramEdge } from './diagram-edge';

/** Occurs when the user starts to move, add or remove a point of a connection's line; `cancel` keeps the line as it is. */
export interface DiagramEdgeReshapingEventArgs<E extends DiagramEdge = DiagramEdge> {
  readonly edge: E;
  cancel: boolean;
}
