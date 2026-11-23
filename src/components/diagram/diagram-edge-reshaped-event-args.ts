import type { DiagramEdge } from './diagram-edge';
import type { DiagramPoint } from './diagram-point';

/** Occurs after the user moved, added or removed points of a connection's line: its `points` hold the new ones. */
export interface DiagramEdgeReshapedEventArgs<E extends DiagramEdge = DiagramEdge> {
  readonly edge: E;
  /** The points it had before; `undefined` when it had none. */
  readonly previous: readonly DiagramPoint[] | undefined;
}
