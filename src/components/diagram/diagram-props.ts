import type { Bind, ComponentBase } from '@motifx/core';
import type { ControlProps } from '../../core/control';
import type { DiagramBackground } from './diagram-background';
import type { DiagramConnectedEventArgs } from './diagram-connected-event-args';
import type { DiagramConnectingEventArgs } from './diagram-connecting-event-args';
import type { DiagramConnection } from './diagram-connection';
import type { DiagramDeletedEventArgs } from './diagram-deleted-event-args';
import type { DiagramDeletingEventArgs } from './diagram-deleting-event-args';
import type { DiagramEdgeReshapedEventArgs } from './diagram-edge-reshaped-event-args';
import type { DiagramEdgeReshapingEventArgs } from './diagram-edge-reshaping-event-args';
import type { DiagramNodeToggledEventArgs } from './diagram-node-toggled-event-args';
import type { DiagramColumnCheckedEventArgs } from './diagram-column-checked-event-args';
import type { DiagramHistoryChangedEventArgs } from './diagram-history-changed-event-args';
import type { DiagramLayoutOptions } from './diagram-layout-options';
import type { DiagramMiniMapOptions } from './diagram-mini-map-options';
import type { DiagramNodeKind } from './diagram-node-kind';
import type { DiagramNodeResizedEventArgs } from './diagram-node-resized-event-args';
import type { DiagramNodeResizingEventArgs } from './diagram-node-resizing-event-args';
import type { DiagramPastedEventArgs } from './diagram-pasted-event-args';
import type { DiagramPastingEventArgs } from './diagram-pasting-event-args';
import type { DiagramNodesMovedEventArgs } from './diagram-nodes-moved-event-args';
import type { DiagramNodesMovingEventArgs } from './diagram-nodes-moving-event-args';
import type { DiagramSelectionChangedEventArgs } from './diagram-selection-changed-event-args';
import type { DiagramEdge } from './diagram-edge';
import type { DiagramEdgePath } from './diagram-edge-path';
import type { DiagramNode } from './diagram-node';
import type { DiagramReconnectedEventArgs } from './diagram-reconnected-event-args';
import type { DiagramReconnectingEventArgs } from './diagram-reconnecting-event-args';
import type { DiagramRect } from './diagram-rect';
import type { DiagramViewport } from './diagram-viewport';
import type { DiagramViewportChangedEventArgs } from './diagram-viewport-changed-event-args';

/** Props of `Diagram`. Each prop is also a settable property, and a function is tracked, except the callbacks. */
export interface DiagramProps<N extends DiagramNode = DiagramNode, E extends DiagramEdge = DiagramEdge> extends ControlProps {
  /**
   * The nodes, later ones over earlier ones. Given again, they are matched by `id`: a node that stays keeps its part and
   * only what changed is written. A change made in place is read on `reState()` or `refresh()`.
   */
  nodes?: Bind<N[]>;
  /**
   * The connections, matched by `id` like the nodes. A connection the user draws is added to this array, and an end
   * the user moves is written to its edge: the array and its objects always say what the diagram shows.
   */
  edges?: Bind<E[]>;
  /**
   * The app's kinds of node, by the name a node gives in `kind`: the content of each node of the kind (any control of
   * the kit, made with JSX or in code), its ports, its look, whether it is resized or holds other nodes. A kind of the
   * app's own takes the place of a built-in one of the same name (`group`, `lane`, `note`, `table`, `class`).
   */
  kinds?: Bind<Record<string, DiagramNodeKind<N>>>;
  /** The shape of a connection's line that names none. Default: `'curve'`. */
  edgePath?: Bind<DiagramEdgePath>;
  /** Whether the user draws connections from the ports and moves their ends. Default: `true`. */
  connectable?: Bind<boolean>;
  /** Whether the user drags nodes. Default: `true`. */
  draggable?: Bind<boolean>;
  /** Whether the user selects nodes and connections. Default: `true`. */
  selectable?: Bind<boolean>;
  /** Whether the user deletes the selection with Delete or Backspace. Default: `true`. */
  deletable?: Bind<boolean>;
  /**
   * Shows the diagram as it is: the user selects, pans, zooms and copies, and changes nothing. No node or connection is
   * added, moved, resized, collapsed, reshaped, pasted or deleted, and undo and redo are off. What the app changes in
   * code still changes it. Default: `false`.
   */
  readOnly?: Bind<boolean>;
  /** Snaps dragged nodes to the grid of `gridSize`. Default: `false`. */
  snapToGrid?: Bind<boolean>;
  /** Lines a dragged node up with the others: it snaps to their edges and middles, and guides show it. Default: `true`. */
  guides?: Bind<boolean>;
  /** Keeps the user's steps to undo and redo. Default: `true`. */
  history?: Bind<boolean>;
  /**
   * The component the diagram's commands are held to: their keys work while focus is inside it, and the toolbars and
   * menus inside it that name them run this diagram's. Give the editor that holds the diagram and its toolbar. Default:
   * the diagram.
   */
  commandScope?: Bind<ComponentBase | null>;
  /** The app's own rule for a connection, on top of the diagram's: `false` refuses it. */
  canConnect?: (connection: DiagramConnection) => boolean;
  /** Where the view is. The user's panning and zooming change it; `onViewportChanged` tells each change. */
  viewport?: Bind<DiagramViewport>;
  /** The smallest zoom. Default: `0.1`. */
  minZoom?: Bind<number>;
  /** The largest zoom. Default: `4`. */
  maxZoom?: Bind<number>;
  /** The part of the diagram the view stays over, in the diagram's units. Default: `null`, anywhere. */
  bounds?: Bind<DiagramRect | null>;
  /** The marks on the surface. Default: `'dots'`. */
  background?: Bind<DiagramBackground>;
  /** The step of the grid the marks stand on, in the diagram's units. Default: `20`. */
  gridSize?: Bind<number>;
  /** Whether the user pans the view: a drag of the surface, the middle button, Space and a drag, the wheel, a finger, the arrow keys. Default: `true`. */
  pannable?: Bind<boolean>;
  /** Whether the user zooms: Ctrl and the wheel, two fingers, plus and minus. Default: `true`. */
  zoomable?: Bind<boolean>;
  /** Fits the nodes into view once they are first laid out. Default: `false`. */
  autoFit?: Bind<boolean>;
  /**
   * Places the nodes as `layoutOptions` say once they are first laid out, as a part of showing them (neither a step of
   * the history nor told): for nodes given without places. With `autoFit`, they are fitted into view after. Default:
   * `false`.
   */
  autoLayout?: Bind<boolean>;
  /** How `layout()` without options, `autoLayout` and the diagram's `layout` command place the nodes. Default: layers from the top down. */
  layoutOptions?: Bind<DiagramLayoutOptions>;
  /**
   * A map of the whole diagram in a corner of it: `true`, or where it stands and how large it is. A click on it takes the
   * view there, a drag moves it. Default: `false`.
   */
  miniMap?: Bind<boolean | DiagramMiniMapOptions>;
  /**
   * The most nodes the diagram keeps on the page at once. A diagram of more makes a node when it first comes into view
   * and takes it off the page, its content kept, when it leaves; with more than this in view, it draws a sketch of the
   * nodes and lines until fewer are in view. Default: `400`.
   */
  detailLimit?: Bind<number>;
  /** The accessible name of the diagram. */
  label?: Bind<string>;
  /** Occurs whenever the view moves. */
  onViewportChanged?: (e: DiagramViewportChangedEventArgs) => void;
  /** Occurs before a new connection is added: change the edge it adds, or cancel it. */
  onConnecting?: (e: DiagramConnectingEventArgs<E>) => void;
  /** Occurs after a new connection was added to `edges`. */
  onConnected?: (e: DiagramConnectedEventArgs<E>) => void;
  /** Occurs before an end of a connection moves to another node or port; `cancel` keeps it. */
  onReconnecting?: (e: DiagramReconnectingEventArgs<E>) => void;
  /** Occurs after an end of a connection moved. */
  onReconnected?: (e: DiagramReconnectedEventArgs<E>) => void;
  /** Occurs whenever the selected nodes or connections change. */
  onSelectionChanged?: (e: DiagramSelectionChangedEventArgs<N, E>) => void;
  /** Occurs when the user starts to drag nodes; `cancel` keeps them where they are. */
  onNodesMoving?: (e: DiagramNodesMovingEventArgs<N>) => void;
  /** Occurs after the user dropped the nodes they dragged, or moved them with the keys. */
  onNodesMoved?: (e: DiagramNodesMovedEventArgs<N>) => void;
  /** Occurs before nodes and connections are deleted; `cancel` keeps them. */
  onDeleting?: (e: DiagramDeletingEventArgs<N, E>) => void;
  /** Occurs after nodes and connections were taken out of `nodes` and `edges`. */
  onDeleted?: (e: DiagramDeletedEventArgs<N, E>) => void;
  /** Occurs when the user starts to resize a node; `cancel` keeps its size. */
  onNodeResizing?: (e: DiagramNodeResizingEventArgs<N>) => void;
  /** Occurs after the user resized a node. */
  onNodeResized?: (e: DiagramNodeResizedEventArgs<N>) => void;
  /** Occurs after a node collapsed to its header or opened: a group, or a node of a kind that collapses. */
  onNodeToggled?: (e: DiagramNodeToggledEventArgs<N>) => void;
  /** Occurs after the box of a column of a table was ticked or cleared (see `DiagramTableNode.checkable`). */
  onColumnChecked?: (e: DiagramColumnCheckedEventArgs<N>) => void;
  /** Occurs when the user starts to move, add or remove a point of a connection's line; `cancel` keeps the line. */
  onEdgeReshaping?: (e: DiagramEdgeReshapingEventArgs<E>) => void;
  /** Occurs after the user moved, added or removed points of a connection's line. */
  onEdgeReshaped?: (e: DiagramEdgeReshapedEventArgs<E>) => void;
  /** Occurs before copies are added by a paste or a duplicate; change them, or cancel. */
  onPasting?: (e: DiagramPastingEventArgs<N, E>) => void;
  /** Occurs after copies were added to `nodes` and `edges`. */
  onPasted?: (e: DiagramPastedEventArgs<N, E>) => void;
  /** Occurs whenever the history changes: a step added, undone or redone, or the history cleared. */
  onHistoryChanged?: (e: DiagramHistoryChangedEventArgs<N, E>) => void;
  /** Occurs at most once a frame after nodes moved, changed their size, came, went or were hidden or shown, or the surface changed its size. */
  onContentChanged?: () => void;
}
