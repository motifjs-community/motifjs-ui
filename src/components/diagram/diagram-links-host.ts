import type { DiagramAutoPanHost } from './diagram-auto-pan-host';
import type { DiagramConnectedEventArgs } from './diagram-connected-event-args';
import type { DiagramConnectingEventArgs } from './diagram-connecting-event-args';
import type { DiagramConnection } from './diagram-connection';
import type { DiagramEdge } from './diagram-edge';
import type { DiagramEdgePath } from './diagram-edge-path';
import type { DiagramEdgeReshapedEventArgs } from './diagram-edge-reshaped-event-args';
import type { DiagramEdgeReshapingEventArgs } from './diagram-edge-reshaping-event-args';
import type { DiagramNode } from './diagram-node';
import type { DiagramPointerAct } from './diagram-node-host';
import type { DiagramNodeView } from './DiagramNodeView';
import type { DiagramPoint } from './diagram-point';
import type { DiagramReconnectedEventArgs } from './diagram-reconnected-event-args';
import type { DiagramReconnectingEventArgs } from './diagram-reconnecting-event-args';
import type { DiagramViewport } from './diagram-viewport';

/** What `DiagramLinks` asks of the diagram whose connections it draws; it pans the view while a drag nears an edge. */
export interface DiagramLinksHost<N extends DiagramNode = DiagramNode, E extends DiagramEdge = DiagramEdge> extends DiagramAutoPanHost {
  /** A click on a connection, which selects it. */
  edgeClicked(edge: E, e: MouseEvent): void;
  /** What else the pointer did on a connection: a double click, a right click, or it came over the line or left it. */
  edgeTold(what: Exclude<DiagramPointerAct, 'click'>, edge: E, e: MouseEvent): void;
  /** The connections: the array the diagram was given, which a new connection is added to. */
  edges(): E[];
  view(id: string): DiagramNodeView<N> | undefined;
  /** The node a connection to `id` is drawn to: the node, or the collapsed group it is hidden in. */
  shown(id: string): DiagramNodeView<N> | undefined;
  views(): Iterable<DiagramNodeView<N>>;
  viewport(): DiagramViewport;
  /** Where the inside of the surface starts on the page. */
  origin(): DiagramPoint;
  /** The shape of a line that names none. */
  shape(): DiagramEdgePath;
  connectable(): boolean;
  /** The app's own rule for a connection. */
  allows(connection: DiagramConnection): boolean;
  connecting(e: DiagramConnectingEventArgs<E>): void;
  connected(e: DiagramConnectedEventArgs<E>): void;
  reconnecting(e: DiagramReconnectingEventArgs<E>): void;
  reconnected(e: DiagramReconnectedEventArgs<E>): void;
  /** The step a point of a line snaps to while it is dragged, or `null`. */
  snapStep(): number | null;
  reshaping(e: DiagramEdgeReshapingEventArgs<E>): void;
  reshaped(e: DiagramEdgeReshapedEventArgs<E>): void;
  /** Asks for a draw with the next frame, where the lines marked to draw are drawn. */
  askDraw(): void;
  /** A node moved or changed its size, or the nodes were read again: what the diagram shows changed. */
  nodesMoved(): void;
}
