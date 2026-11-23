import type { DiagramAutoPanHost } from './diagram-auto-pan-host';
import type { DiagramEdge } from './diagram-edge';
import type { DiagramEdgeReshapedEventArgs } from './diagram-edge-reshaped-event-args';
import type { DiagramEdgeReshapingEventArgs } from './diagram-edge-reshaping-event-args';
import type { DiagramPoint } from './diagram-point';
import type { DiagramEdgeView } from './DiagramEdgeView';

/** What `DiagramBends` asks of the connections whose lines it reshapes; it pans the view while a drag nears an edge. */
export interface DiagramBendsHost<E extends DiagramEdge = DiagramEdge> extends DiagramAutoPanHost {
  /** Where the inside of the surface starts on the page. */
  origin(): DiagramPoint;
  /** The step a point snaps to while it is dragged, or `null`. */
  snapStep(): number | null;
  /** The line changed: it is drawn again with the next frame. */
  redraw(view: DiagramEdgeView<E>): void;
  reshaping(e: DiagramEdgeReshapingEventArgs<E>): void;
  reshaped(e: DiagramEdgeReshapedEventArgs<E>): void;
}
