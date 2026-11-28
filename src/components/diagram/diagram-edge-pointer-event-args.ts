import type { DiagramEdge } from './diagram-edge';

/** The pointer came over a connection or left it: its line, its marks and its labels alike. */
export interface DiagramEdgePointerEventArgs<E extends DiagramEdge = DiagramEdge> {
  readonly edge: E;
  readonly event: PointerEvent;
}
