import { createSignal, Emitter, errorHandler, reactive, type Bind, type Component, type ComponentBase, type Event as MotifEvent, type IBaseProp } from '@motifx/core';
import { writeClipboard } from '../../core/clipboard';
import type { Command } from '../../core/command';
import { commands } from '../../core/command-registry';
import { Control } from '../../core/control';
import { part, removePart } from '../../core/draw-parts';
import { focusInTextField, holdsFocus } from '../../core/focus';
import { boxOf, canMeasure, everyFrame, lengthOf, measure, measureNow, onLayout, probeLengths, rectOf, styleOf, type Size } from '../../core/measure';
import { onLanguage } from '../../core/on-language';
import { onReState } from '../../core/on-re-state';
import { orderControls } from '../../core/order-controls';
import { css, kept, mark, put, text } from '../../core/part-writes';
import type { UiStrings } from '../../core/ui-strings';
import { uiLocale } from '../../core/ui-locale';
import { onDocument } from '../../core/window-events';
import { svgComponent } from '../../parts/chart/svg-parts';
import { TextBox } from '../textbox/TextBox';
import type { DiagramAlignment } from './diagram-alignment';
import type { DiagramBackground } from './diagram-background';
import type { DiagramChange } from './diagram-change';
import type { DiagramNodeToggledEventArgs } from './diagram-node-toggled-event-args';
import type { DiagramColumnCheckedEventArgs } from './diagram-column-checked-event-args';
import type { DiagramTableNode } from './diagram-table-node';
import type { DiagramHistoryChangedEventArgs } from './diagram-history-changed-event-args';
import { builtInKinds } from './diagram-kinds';
import type { DiagramLinksOptions } from './diagram-links-options';
import type { DiagramNodeStatus } from './diagram-node-status';
import type { DiagramNodeKind } from './diagram-node-kind';
import type { DiagramNodeResizedEventArgs } from './diagram-node-resized-event-args';
import type { DiagramNodeResizingEventArgs } from './diagram-node-resizing-event-args';
import type { DiagramHistoryStep } from './diagram-history-step';
import type { DiagramPastedEventArgs } from './diagram-pasted-event-args';
import type { DiagramPastingEventArgs } from './diagram-pasting-event-args';
import { DiagramHistory } from './DiagramHistory';
import type { DiagramCenterOptions } from './diagram-center-options';
import type { DiagramConnectedEventArgs } from './diagram-connected-event-args';
import type { DiagramConnectingEventArgs } from './diagram-connecting-event-args';
import type { DiagramConnection } from './diagram-connection';
import type { DiagramData } from './diagram-data';
import type { DiagramDeletedEventArgs } from './diagram-deleted-event-args';
import type { DiagramDeletingEventArgs } from './diagram-deleting-event-args';
import type { DiagramDrawnNode } from './diagram-drawn-node';
import type { DiagramEdgeClickEventArgs } from './diagram-edge-click-event-args';
import type { DiagramEdgePointerEventArgs } from './diagram-edge-pointer-event-args';
import type { DiagramEdgeReshapedEventArgs } from './diagram-edge-reshaped-event-args';
import type { DiagramEdgeReshapingEventArgs } from './diagram-edge-reshaping-event-args';
import type { DiagramEdge } from './diagram-edge';
import type { DiagramEdit } from './diagram-edit';
import type { DiagramEdgeEnd } from './diagram-edge-end';
import type { DiagramEdgePath } from './diagram-edge-path';
import { diagramCanvas, diagramImage, type DiagramImageSource } from './diagram-export';
import type { DiagramExportOptions } from './diagram-export-options';
import type { DiagramFitOptions } from './diagram-fit-options';
import { planLayout, type LayoutLink } from './diagram-layout';
import type { DiagramLayoutDirection } from './diagram-layout-direction';
import type { DiagramLayoutOptions } from './diagram-layout-options';
import type { DiagramMiniMapOptions } from './diagram-mini-map-options';
import type { DiagramLineLook } from './diagram-line-look';
import type { DiagramNode } from './diagram-node';
import type { DiagramNodeClickEventArgs } from './diagram-node-click-event-args';
import type { DiagramNodeHost, DiagramPointerAct } from './diagram-node-host';
import type { DiagramNodeMove } from './diagram-node-move';
import type { DiagramNodePointerEventArgs } from './diagram-node-pointer-event-args';
import { giveSize, type DiagramNodeSize } from './diagram-node-size';
import type { DiagramNodesMovedEventArgs } from './diagram-nodes-moved-event-args';
import type { DiagramNodesMovingEventArgs } from './diagram-nodes-moving-event-args';
import { sidesOf, turnsSquare } from './diagram-paths';
import type { DiagramPoint } from './diagram-point';
import type { DiagramProps } from './diagram-props';
import type { DiagramReconnectedEventArgs } from './diagram-reconnected-event-args';
import type { DiagramReconnectingEventArgs } from './diagram-reconnecting-event-args';
import type { DiagramRect } from './diagram-rect';
import type { DiagramSelection } from './diagram-selection';
import type { DiagramSelectionChangedEventArgs } from './diagram-selection-changed-event-args';
import type { DiagramSide } from './diagram-side';
import type { DiagramTextChangedEventArgs } from './diagram-text-changed-event-args';
import type { DiagramTextChangingEventArgs } from './diagram-text-changing-event-args';
import type { DiagramTextEditingEventArgs } from './diagram-text-editing-event-args';
import type { DiagramViewport } from './diagram-viewport';
import type { DiagramViewportChangedEventArgs } from './diagram-viewport-changed-event-args';
import type { DiagramViewportOptions } from './diagram-viewport-options';
import { DiagramDragging } from './DiagramDragging';
import type { DiagramEdgeView } from './DiagramEdgeView';
import { DiagramGrid } from './DiagramGrid';
import { DiagramLinks } from './DiagramLinks';
import { DiagramMap } from './DiagramMap';
import { DiagramNodeView, statusWords } from './DiagramNodeView';
import { DiagramOverview } from './DiagramOverview';
import { DiagramPanning } from './DiagramPanning';

const OWN = [
  'nodes',
  'edges',
  'kinds',
  'edgePath',
  'connectable',
  'draggable',
  'selectable',
  'deletable',
  'readOnly',
  'snapToGrid',
  'guides',
  'history',
  'textEditable',
  'commandScope',
  'minZoom',
  'maxZoom',
  'bounds',
  'background',
  'gridSize',
  'pannable',
  'zoomable',
  'autoFit',
  'autoLayout',
  'layoutOptions',
  'miniMap',
  'detailLimit',
  'label',
] as const;
const ORIGIN: DiagramViewport = { x: 0, y: 0, zoom: 1 };
/** One step of plus and minus, of `zoomIn` and of `zoomOut`. */
const ZOOM_STEP = 1.2;
/** How far an arrow key pans, in pixels; with Shift four times as far. */
const KEY_STEP = 40;
/** The room `fit` keeps around the nodes, in pixels. */
const FIT_PADDING = 32;
/** The size a node not laid out yet is taken to have, in a large diagram, while no node of its kind was laid out. */
const LIKELY_SIZE: Size = { width: 140, height: 40 };
/** How far beyond the view a large diagram puts nodes on the page, as a share of the larger side of the view; twice as far it takes them off. */
const NEAR = 0.25;
/** The most nodes a large diagram makes in a frame: a view that shows many fills in over a few frames, those in view first. */
const MOST_MADE = 200;
/** The room a layout leaves between two nodes side by side, and between two layers, in the diagram's units. */
const NODE_GAP = 40;
const LAYER_GAP = 80;
/** The side a connection leaves its source by in a layout's direction, and the side it comes into its target by. */
const FORWARD: Record<DiagramLayoutDirection, DiagramSide> = { down: 'bottom', up: 'top', right: 'right', left: 'left' };
const BACKWARD: Record<DiagramLayoutDirection, DiagramSide> = { down: 'top', up: 'bottom', right: 'left', left: 'right' };
/** Lengths the geometry is drawn with, from the design language: a cross's arms, the lines' marks, the corners and way out of a step, how near a port snaps. */
const CROSS = 'var(--_diagram-grid-cross-size)';
const MARKER = 'var(--_diagram-marker-size)';
const CORNER = 'var(--_diagram-edge-corner)';
const STEP_GAP = 'var(--_diagram-edge-step-gap)';
const REACH = 'var(--_diagram-connect-reach)';
/** The design language's normal motion, which a glide of the view takes: languages write it in seconds or milliseconds. */
const MOTION = '--mx-motion-duration-normal';
/** What the diagram writes on the clipboard: its copies are JSON of this type, so a paste knows them from other text. */
const CLIPBOARD_TYPE = 'mx-diagram';
/** The version of the form of what `save` writes. */
const DATA_VERSION = 1;

/** The nodes and connections copied last in this page, for a paste from a menu (a page may not read the clipboard). */
let copied: { nodes: DiagramNode[]; edges: DiagramEdge[] } | null = null;
/** Whether anything was copied, for the paste commands of every diagram of the page. */
const clipboardState = reactive({ filled: false });

/** The copies a text on the clipboard holds, when a diagram wrote it; `null` for any other text. */
function readCopies(text: string): { nodes: DiagramNode[]; edges: DiagramEdge[] } | null {
  if (!text.includes(CLIPBOARD_TYPE)) return null;
  try {
    const data = JSON.parse(text) as { type?: string; nodes?: unknown; edges?: unknown };
    if (data.type !== CLIPBOARD_TYPE || !Array.isArray(data.nodes) || !Array.isArray(data.edges)) return null;
    return { nodes: data.nodes as DiagramNode[], edges: data.edges as DiagramEdge[] };
  } catch {
    return null;
  }
}

/** An id like `base` that is not among `taken`, which it joins: `base-copy`, then `base-copy-2` and on. */
function freeId(base: string, taken: Set<string>): string {
  let id = `${base}-copy`;
  for (let n = 2; taken.has(id); n++) id = `${base}-copy-${n}`;
  taken.add(id);
  return id;
}

/**
 * Nodes and the connections between them on a surface the user pans and zooms. The diagram is only the surface: the
 * app adds its own toolbars and menus and calls the diagram's methods. Nodes are matched by `id`, so a node given again
 * keeps its part and only what changed is written.
 *
 * @example
 * <Diagram autoFit nodes={[{ id: 'a', x: 0, y: 0, text: 'Start' }, { id: 'b', x: 240, y: 0, text: 'End' }]} />
 */
export class Diagram<N extends DiagramNode = DiagramNode, E extends DiagramEdge = DiagramEdge> extends Control<HTMLDivElement, DiagramProps<N, E>> {
  /** The layer that moves and scales with the view: the connections, their labels, and the nodes over them. */
  readonly viewLayer: Component<HTMLDivElement>;
  readonly edgeLayer: Component<SVGSVGElement>;
  readonly labelLayer: Component<HTMLDivElement>;
  readonly nodeLayer: Component<HTMLDivElement>;
  /** Over the nodes: the handles of the selected connections' ends, and the guides a dragged node lines up with. */
  readonly handleLayer: Component<HTMLDivElement>;
  private readonly guideLayer: Component<SVGSVGElement>;
  private readonly guideLine: Component<SVGPathElement>;
  /** Says to a screen reader what the user did. */
  private readonly live: Component<HTMLSpanElement>;
  private readonly steps = new DiagramHistory<N, E>();
  /** The node the keys are on, and the node a connection made with the keys starts at, by `id`. */
  private active: string | null = null;
  private connectingFrom: string | null = null;
  /** The end of a connection the keys move, by the connection's `id`, and the node the keys come back to. */
  private keyMove: { edge: string; end: DiagramEdgeEnd; home: string } | null = null;
  /** The place of the selected line the keys are on, a point of its own or a run of a right-angled line, by its order along it. */
  private keyBend: { edge: string; index: number } | null = null;
  /** How many times the same copies were pasted: each paste lands a step farther. */
  private pastes = { of: '', count: 0 };
  /**
   * What the diagram's commands read to be on or off; reactive, for the menus and toolbars that name them. `typing`
   * while focus is in a text field of a node.
   */
  private readonly commandState = reactive({ canUndo: false, canRedo: false, selected: false, nodesSelected: 0, typing: false });
  /** What takes the diagram's commands away. */
  private readonly commandStops: (() => void)[] = [];
  /** The app's own rule for a connection the user draws or `connect` makes, on top of the diagram's. */
  canConnect: ((connection: DiagramConnection) => boolean) | null = null;
  private readonly grid: DiagramGrid;
  private readonly panning: DiagramPanning;
  private readonly links: DiagramLinks<N, E>;
  private readonly dragging: DiagramDragging<N>;
  private readonly views = new Map<string, DiagramNodeView<N>>();
  /** The parts of the nodes, in the order of `nodes`, and in the order they lie: groups under the nodes in them. */
  private shown: DiagramNodeView<N>[] = [];
  private ordered: DiagramNodeView<N>[] = [];
  /** Set when nodes moved, came, went or were hidden, or the surface changed its size: told once the frame is drawn. */
  private contentMoved = false;
  /** Set when nodes were laid out since the last frame. */
  private sizedSince = false;
  /**
   * A large diagram (more nodes than `detailLimit`) puts on the page only the nodes and lines in view; `far` while more
   * nodes than that are in view and a sketch stands for them; `culled` while not every node is on the page.
   */
  private lazy = false;
  private far = false;
  private culled = false;
  /** Set while every node of a large diagram is put on the page to be laid out, for a layout that needs their sizes. */
  private measuringAll = false;
  private readonly overview: DiagramOverview;
  private overviewDirty = true;
  /** The sizes of the nodes laid out so far, by kind, for the size of a node not laid out yet; each node counted once. */
  private readonly kindSizes = new Map<string, { width: number; height: number; count: number }>();
  private readonly counted = new WeakSet<DiagramNodeView<N>>();
  /** The lengths of the look as last read, for lines drawn at once (an image). */
  private look: { cross: number; line: DiagramLineLook; reach: number } | null = null;
  private readonly contentChangedEmitter = new Emitter<void>();
  /** The selected nodes and connections, by `id`. */
  private readonly chosen = { nodes: new Set<string>(), edges: new Set<string>() };
  private readonly viewportChangedEmitter = new Emitter<DiagramViewportChangedEventArgs>();
  private readonly connectingEmitter = new Emitter<DiagramConnectingEventArgs<E>>();
  private readonly connectedEmitter = new Emitter<DiagramConnectedEventArgs<E>>();
  private readonly reconnectingEmitter = new Emitter<DiagramReconnectingEventArgs<E>>();
  private readonly reconnectedEmitter = new Emitter<DiagramReconnectedEventArgs<E>>();
  private readonly selectionChangedEmitter = new Emitter<DiagramSelectionChangedEventArgs<N, E>>();
  private readonly nodesMovingEmitter = new Emitter<DiagramNodesMovingEventArgs<N>>();
  private readonly nodesMovedEmitter = new Emitter<DiagramNodesMovedEventArgs<N>>();
  private readonly deletingEmitter = new Emitter<DiagramDeletingEventArgs<N, E>>();
  private readonly deletedEmitter = new Emitter<DiagramDeletedEventArgs<N, E>>();
  private readonly nodeResizingEmitter = new Emitter<DiagramNodeResizingEventArgs<N>>();
  private readonly nodeResizedEmitter = new Emitter<DiagramNodeResizedEventArgs<N>>();
  private readonly nodeToggledEmitter = new Emitter<DiagramNodeToggledEventArgs<N>>();
  private readonly columnCheckedEmitter = new Emitter<DiagramColumnCheckedEventArgs<N>>();
  private readonly edgeReshapingEmitter = new Emitter<DiagramEdgeReshapingEventArgs<E>>();
  private readonly edgeReshapedEmitter = new Emitter<DiagramEdgeReshapedEventArgs<E>>();
  /** The points of the lines whose two nodes are moving, as they were when the move began, and where the source node stood. */
  private carried: { edge: E; points: DiagramPoint[]; x: number; y: number }[] = [];
  /** The kinds every diagram knows, under the app's own. */
  private readonly builtIn: Record<string, DiagramNodeKind<N>> = builtInKinds<N>(
    (node) => this.collapse(node.id, !node.collapsed, true),
    (node, column, checked) => this.checkColumn(node.id, column, checked, true),
  );
  /** Counts the changes of the connections, so `edgesOf` and `nodesOf` read in a getter follow them. */
  private readonly linksRead = createSignal(0);
  /** The node of a text: what a node without a kind, or of a kind nobody knows, is. */
  private readonly plainKind: DiagramNodeKind<N> = {};
  private readonly pastingEmitter = new Emitter<DiagramPastingEventArgs<N, E>>();
  private readonly pastedEmitter = new Emitter<DiagramPastedEventArgs<N, E>>();
  private readonly historyChangedEmitter = new Emitter<DiagramHistoryChangedEventArgs<N, E>>();
  private readonly nodeClickEmitter = new Emitter<DiagramNodeClickEventArgs<N>>();
  private readonly nodeDblClickEmitter = new Emitter<DiagramNodeClickEventArgs<N>>();
  private readonly nodeMenuEmitter = new Emitter<DiagramNodeClickEventArgs<N>>();
  private readonly nodeMenu = heard(this.nodeMenuEmitter);
  private readonly nodePointerEnterEmitter = new Emitter<DiagramNodePointerEventArgs<N>>();
  private readonly nodePointerLeaveEmitter = new Emitter<DiagramNodePointerEventArgs<N>>();
  private readonly edgeClickEmitter = new Emitter<DiagramEdgeClickEventArgs<E>>();
  private readonly edgeDblClickEmitter = new Emitter<DiagramEdgeClickEventArgs<E>>();
  private readonly edgeMenuEmitter = new Emitter<DiagramEdgeClickEventArgs<E>>();
  private readonly edgeMenu = heard(this.edgeMenuEmitter);
  private readonly edgePointerEnterEmitter = new Emitter<DiagramEdgePointerEventArgs<E>>();
  private readonly edgePointerLeaveEmitter = new Emitter<DiagramEdgePointerEventArgs<E>>();
  private readonly textEditingEmitter = new Emitter<DiagramTextEditingEventArgs<N>>();
  private readonly textChangingEmitter = new Emitter<DiagramTextChangingEventArgs<N>>();
  private readonly textChangedEmitter = new Emitter<DiagramTextChangedEventArgs<N>>();
  /** What every node's part asks of the diagram and tells it: one object for all the nodes, however many. */
  private readonly nodeHost: DiagramNodeHost<N> = {
    // A kind knows its nodes, not the type of the connections: it sees them as plain ones.
    diagram: this as unknown as Diagram<N>,
    kindOf: (n) => this.kindOf(n),
    isSelected: (v) => this.chosen.nodes.has(v.node.id),
    estimate: (v) => this.estimate(v),
    sized: (v) => {
      this.noteSize(v);
      this.links.nodeChanged(v.node.id);
      // Whether a layout or a fit waits no more is seen once a frame, not once a node: thousands come together.
      this.sizedSince = true;
      this.askDraw();
    },
    // A press on a port draws a connection, on the node it drags or selects; with Space held the surface pans.
    pressed: (v, port, e, drags) => {
      if (this.panning.isSpaceHeld) return;
      if (port) {
        if (this.connectable && this.changeable && v.node.connectable !== false) this.links.startConnect(v, port, e);
      } else this.dragging.nodePressed(v, e, drags);
    },
    resizePressed: (v, side, e) => {
      if (!this.panning.isSpaceHeld) this.dragging.resizePressed(v, side, e);
    },
    told: (what, v, e) => this.nodeTold(what, v, e),
  };
  /** When the Menu key or Shift+F10 last opened the app's menu: the `contextmenu` event the browser sends after it stays its own. */
  private menuKeyAt = -Infinity;
  /** The node whose text is edited in place, and its editor, while it is. */
  private editing: { view: DiagramNodeView<N>; editor: TextBox } | null = null;
  /** The size of the surface, from its size observer; 0 until it is laid out. */
  private room: Size = { width: 0, height: 0 };
  /** The view last told: a change is told from it. */
  private toldViewport: DiagramViewport = ORIGIN;
  /** Set while the user's own pan or zoom is stored, for `byUser`. */
  private movingByUser = false;
  private stopGlide: (() => void) | null = null;
  /** A fit asked for before its nodes and the surface were laid out, made once they are. */
  private pendingFit: DiagramFitOptions | null = null;
  private fitted = false;
  /** A layout asked for before its nodes were laid out, made once they are; whether a layout was made, so `autoLayout` makes none. */
  private pendingLayout: DiagramLayoutOptions | null = null;
  private laidOut = false;
  /** The map `miniMap` shows in a corner, while it shows one. */
  private map: DiagramMap | null = null;
  /** Ends the glide of the nodes to the places of a layout at once, with the nodes in their places. */
  private finishLayout: (() => void) | null = null;

  constructor(props?: IBaseProp<DiagramProps<N, E>>) {
    super('div', props);
    const own = (this.props ?? {}) as DiagramProps<N, E>;
    this.class.add('mx-diagram');
    this.attr.add({ role: 'group' });
    put(this, 'tabindex', '0');
    this.grid = new DiagramGrid(this);
    this.viewLayer = part<HTMLDivElement>(this, 'div', 'mx-diagram__view');
    this.edgeLayer = svgComponent(this.viewLayer, 'svg', 'mx-diagram__edges');
    this.edgeLayer.attr.add({ 'aria-hidden': 'true', focusable: 'false' });
    this.labelLayer = part<HTMLDivElement>(this.viewLayer, 'div', 'mx-diagram__labels');
    this.nodeLayer = part<HTMLDivElement>(this.viewLayer, 'div', 'mx-diagram__nodes');
    this.handleLayer = part<HTMLDivElement>(this.viewLayer, 'div', 'mx-diagram__handles');
    this.guideLayer = svgComponent(this.viewLayer, 'svg', 'mx-diagram__guides');
    this.guideLayer.attr.add({ 'aria-hidden': 'true', focusable: 'false' });
    this.guideLine = svgComponent(this.guideLayer, 'path', 'mx-diagram__guide');
    this.overview = new DiagramOverview(this.viewLayer);
    this.live = part<HTMLSpanElement>(this, 'span', 'mx-sr-only');
    this.live.attr.add({ 'aria-live': 'polite' });
    this.canConnect = own.canConnect ?? null;
    this.panning = new DiagramPanning(this, {
      viewport: () => this.viewport,
      room: () => this.room,
      pannable: () => this.pannable && this.isEnabled,
      zoomable: () => this.zoomable && this.isEnabled,
      fromNode: (e) => this.nodeLayer.motif.isEventFrom(e) || this.handleLayer.motif.isEventFrom(e) || this.links.took(e) || this.dragging.busy,
      zoomed: (from, zoom, at) => this.zoomed(from, zoom, at),
      move: (viewport) => this.moveView(viewport, true),
      stop: () => this.stopMotion(),
    });
    this.links = new DiagramLinks<N, E>(this, this.edgeLayer, this.labelLayer, this.handleLayer, {
      edges: () => this.ownEdges(),
      view: (id) => this.views.get(id),
      shown: (id) => this.shownView(id),
      views: () => this.views.values(),
      viewport: () => this.viewport,
      room: () => this.room,
      move: (viewport) => this.moveView(viewport, true),
      origin: () => this.origin(),
      shape: () => this.edgePath,
      connectable: () => this.connectable && this.changeable,
      allows: (connection) => this.canConnect?.(connection) ?? true,
      connecting: (e) => this.connectingEmitter.fire(e),
      connected: (e) => {
        this.recordConnect(e.edge);
        this.connectedEmitter.fire(e);
      },
      reconnecting: (e) => this.reconnectingEmitter.fire(e),
      reconnected: (e) => {
        this.recordReconnect(e.edge, e.previous);
        this.reconnectedEmitter.fire(e);
      },
      snapStep: () => (this.snapToGrid && this.gridSize > 0 ? this.gridSize : null),
      reshaping: (e) => this.edgeReshapingEmitter.fire(e),
      reshaped: (e) => {
        this.recordReshape(e.edge, e.previous);
        this.edgeReshapedEmitter.fire(e);
      },
      edgeClicked: (edge, e) => this.edgeClicked(edge, e),
      edgeTold: (what, edge, e) => this.edgeTold(what, edge, e),
      askDraw: () => this.askDraw(),
      nodesMoved: () => {
        this.contentMoved = true;
        this.overviewDirty = true;
        this.askDraw();
      },
    });
    this.dragging = new DiagramDragging<N>(this, {
      viewport: () => this.viewport,
      room: () => this.room,
      move: (viewport) => this.moveView(viewport, true),
      origin: () => this.origin(),
      views: () => this.views.values(),
      canDrag: (view) => this.canMove(view),
      canSelect: (view) => this.selectable && this.isEnabled && view.node.selectable !== false,
      selectable: () => this.selectable && this.isEnabled,
      isSelected: (view) => this.chosen.nodes.has(view.node.id),
      selectedViews: () => this.nodes.filter((n) => this.chosen.nodes.has(n.id)).map((n) => this.views.get(n.id)!).filter((v) => !!v),
      selection: () => ({ nodes: [...this.chosen.nodes], edges: [...this.chosen.edges] }),
      select: (nodes, edges) => this.choose(nodes, edges, true),
      snapStep: () => (this.snapToGrid && this.gridSize > 0 ? this.gridSize : null),
      guides: () => this.guides,
      drawGuides: (path) => {
        put(this.guideLine, 'd', path);
        kept(this.guideLine, path !== null);
      },
      moving: (nodes) => this.startMoving(nodes),
      placed: (view) => {
        this.carry(view.node);
        this.links.nodeChanged(view.node.id);
      },
      moved: (moves) => this.movedNodes(moves),
      descendants: (view) => this.descendantsOf(view.node.id),
      dropTarget: (view, moving) => this.groupUnder(view, moving),
      canResize: (view) => this.canMove(view) && view.isResizable,
      resizing: (node) => this.startResizing(node),
      resized: (node, from, to, given) => this.resizedNode(node, from, to, given),
    });
    kept(this.guideLine, false);

    for (const name of OWN) if (own[name] !== undefined) this.bindProperty(name, own[name]);
    if (own.viewport !== undefined) this.assignProperty('viewport', own.viewport, (v) => this.limit(v));
    if (own.onViewportChanged) this.onViewportChanged(own.onViewportChanged);
    if (own.onConnecting) this.onConnecting(own.onConnecting);
    if (own.onConnected) this.onConnected(own.onConnected);
    if (own.onReconnecting) this.onReconnecting(own.onReconnecting);
    if (own.onReconnected) this.onReconnected(own.onReconnected);
    if (own.onSelectionChanged) this.onSelectionChanged(own.onSelectionChanged);
    if (own.onNodesMoving) this.onNodesMoving(own.onNodesMoving);
    if (own.onNodesMoved) this.onNodesMoved(own.onNodesMoved);
    if (own.onDeleting) this.onDeleting(own.onDeleting);
    if (own.onDeleted) this.onDeleted(own.onDeleted);
    if (own.onNodeResizing) this.onNodeResizing(own.onNodeResizing);
    if (own.onNodeResized) this.onNodeResized(own.onNodeResized);
    if (own.onNodeToggled) this.onNodeToggled(own.onNodeToggled);
    if (own.onColumnChecked) this.onColumnChecked(own.onColumnChecked);
    if (own.onEdgeReshaping) this.onEdgeReshaping(own.onEdgeReshaping);
    if (own.onEdgeReshaped) this.onEdgeReshaped(own.onEdgeReshaped);
    if (own.onPasting) this.onPasting(own.onPasting);
    if (own.onPasted) this.onPasted(own.onPasted);
    if (own.onHistoryChanged) this.onHistoryChanged(own.onHistoryChanged);
    if (own.onContentChanged) this.onContentChanged(own.onContentChanged);
    if (own.onNodeClick) this.onNodeClick(own.onNodeClick);
    if (own.onNodeDblClick) this.onNodeDblClick(own.onNodeDblClick);
    if (own.onNodeContextMenu) this.onNodeContextMenu(own.onNodeContextMenu);
    if (own.onNodePointerEnter) this.onNodePointerEnter(own.onNodePointerEnter);
    if (own.onNodePointerLeave) this.onNodePointerLeave(own.onNodePointerLeave);
    if (own.onEdgeClick) this.onEdgeClick(own.onEdgeClick);
    if (own.onEdgeDblClick) this.onEdgeDblClick(own.onEdgeDblClick);
    if (own.onEdgeContextMenu) this.onEdgeContextMenu(own.onEdgeContextMenu);
    if (own.onEdgePointerEnter) this.onEdgePointerEnter(own.onEdgePointerEnter);
    if (own.onEdgePointerLeave) this.onEdgePointerLeave(own.onEdgePointerLeave);
    if (own.onTextEditing) this.onTextEditing(own.onTextEditing);
    if (own.onTextChanging) this.onTextChanging(own.onTextChanging);
    if (own.onTextChanged) this.onTextChanged(own.onTextChanged);
    // A diagram given no connections keeps an array of its own, which the user's connections go into.
    if (own.edges === undefined) this.changeProperty('edges', []);
    this.toldViewport = this.viewport;

    this.observeProperty('nodes', () => this.nodesChanged());
    this.observeProperty('kinds', () => this.kindsChanged());
    this.observeProperty('edges', () => this.edgesChanged());
    this.observeProperty('edgePath', () => this.links.nodesChanged());
    this.observeProperty('connectable', () => {
      mark(this, 'data-connectable', this.connectable && !this.readOnly);
      this.askDraw();
    });
    this.observeProperty('draggable', () => {
      for (const view of this.views.values()) view.markMovable(this.canMove(view));
    });
    this.observeProperty('readOnly', () => {
      mark(this, 'data-connectable', this.connectable && !this.readOnly);
      for (const view of this.views.values()) view.markMovable(this.canMove(view));
      // A connection or a move of an end begun with the keys stops, and an edit of a text: they would change the diagram.
      if (this.readOnly) {
        this.stopKeyConnect();
        this.stopKeyMove();
        this.setKeyBend(null);
        this.stopEditing(false);
      }
      this.askDraw();
    });
    this.observeProperty('selectable', () => {
      if (!this.selectable) this.choose([], [], false);
    });
    this.observeProperty('viewport', () => this.viewportChanged());
    for (const name of ['minZoom', 'maxZoom', 'bounds'] as const) this.observeProperty(name, () => this.moveView(this.viewport, false));
    this.observeProperty<DiagramBackground | undefined>('background', () => {
      put(this, 'data-background', this.background);
      this.askDraw();
    });
    this.observeProperty('gridSize', () => this.askDraw());
    for (const name of ['pannable', 'zoomable'] as const) this.observeProperty(name, () => mark(this, 'data-fixed', !this.pannable && !this.zoomable));
    this.observeProperty('autoFit', () => this.fitIfReady());
    this.observeProperty('autoLayout', () => this.layoutIfReady());
    this.observeProperty('miniMap', () => this.drawMiniMap());
    this.observeProperty('detailLimit', () => {
      this.lazy = this.nodes.length > this.detailLimit;
      this.askDraw();
    });
    this.observeProperty('history', () => {
      if (!this.history) this.clearHistory();
    });
    this.observeProperty('label', () => this.writeLabel());
    onLanguage(this, () => {
      this.writeLabel();
      for (const view of this.views.values()) view.draw();
    });
    this.observeProperty('commandScope', () => this.addCommands());
    // The keys of the clipboard come as the browser's own events, which may write to it and read from it.
    this.motif.setDisposable(onDocument(this, 'copy', (e) => this.clipboardEvent(e, 'copy')));
    this.motif.setDisposable(onDocument(this, 'cut', (e) => this.clipboardEvent(e, 'cut')));
    this.motif.setDisposable(onDocument(this, 'paste', (e) => this.clipboardEvent(e, 'paste')));
    onReState(this, () => this.refresh());
    probeLengths(this, [CROSS, MARKER, CORNER, STEP_GAP, REACH]);
    onLayout(this, 'size', (size) => this.resized(size));
    onLayout(this, 'look', () => this.askDraw());
    // The browser's own menu after a key the app's menu answered stays closed.
    this.motif.on('contextmenu', (_: unknown, e: MouseEvent) => {
      if (performance.now() - this.menuKeyAt >= 1000) return;
      this.menuKeyAt = -Infinity;
      e.preventDefault();
    });
    this.motif.on('pointerdown', (_: unknown, e: PointerEvent) => {
      this.menuKeyAt = -Infinity;
      if (this.fromMap(e)) return;
      // Shift and a drag of the empty surface selects; any other drag of it pans.
      const onItem = this.nodeLayer.motif.isEventFrom(e) || this.handleLayer.motif.isEventFrom(e) || this.links.took(e);
      if (!onItem && !this.panning.isSpaceHeld && this.dragging.surfacePressed(e)) return;
      this.panning.pointerDown(e);
    });
    // A click on the empty surface, not one that ends a drag, clears the selection.
    this.motif.on('click', (_: unknown, e: MouseEvent) => {
      if (this.nodeLayer.motif.isEventFrom(e) || this.edgeLayer.motif.isEventFrom(e) || this.handleLayer.motif.isEventFrom(e) || this.fromMap(e)) return;
      if (!e.shiftKey && !e.ctrlKey && !e.metaKey) this.choose([], [], true);
    });
    this.motif.on('wheel', (_: unknown, e: WheelEvent) => {
      if (!this.fromMap(e)) this.panning.wheel(e);
    });
    this.motif.on('keydown', (_: unknown, e: KeyboardEvent) => this.keyDown(e));
    this.motif.on('keyup', (_: unknown, e: KeyboardEvent) => {
      if (e.key === ' ') this.panning.holdSpace(false);
    });
    this.motif.on('blur', () => {
      this.panning.holdSpace(false);
      this.stopKeyConnect();
      this.stopKeyMove();
    });
    // The keys typed in a text field of a node are the field's: the diagram's commands wait meanwhile.
    this.nodeLayer.motif.on('focusin', (_: unknown, e: FocusEvent) => (this.commandState.typing = focusInTextField(e)));
    this.nodeLayer.motif.on('focusout', () => (this.commandState.typing = false));
    this.motif.setDisposable(() => {
      for (const stop of this.commandStops.splice(0)) stop();
      this.stopEditing(false);
      this.finishLayout?.();
      this.stopMotion();
      this.panning.dispose();
      this.links.dispose();
      this.dragging.dispose();
      for (const emitter of [
        this.viewportChangedEmitter,
        this.connectingEmitter,
        this.connectedEmitter,
        this.reconnectingEmitter,
        this.reconnectedEmitter,
        this.selectionChangedEmitter,
        this.nodesMovingEmitter,
        this.nodesMovedEmitter,
        this.deletingEmitter,
        this.deletedEmitter,
        this.pastingEmitter,
        this.pastedEmitter,
        this.historyChangedEmitter,
        this.nodeResizingEmitter,
        this.nodeResizedEmitter,
        this.nodeToggledEmitter,
        this.columnCheckedEmitter,
        this.edgeReshapingEmitter,
        this.edgeReshapedEmitter,
        this.contentChangedEmitter,
        this.nodeClickEmitter,
        this.nodeDblClickEmitter,
        this.nodeMenuEmitter,
        this.nodePointerEnterEmitter,
        this.nodePointerLeaveEmitter,
        this.edgeClickEmitter,
        this.edgeDblClickEmitter,
        this.edgeMenuEmitter,
        this.edgePointerEnterEmitter,
        this.edgePointerLeaveEmitter,
        this.textEditingEmitter,
        this.textChangingEmitter,
        this.textChangedEmitter,
      ])
        emitter.dispose();
    });
    this.askDraw();
  }

  // Properties (see DiagramProps).

  get nodes(): N[] {
    return this.getProperty<N[] | undefined>('nodes') ?? [];
  }
  set nodes(value: Bind<N[]>) {
    this.assignProperty('nodes', value);
  }
  get edges(): E[] {
    return this.getProperty<E[] | undefined>('edges') ?? [];
  }
  set edges(value: Bind<E[]>) {
    this.assignProperty('edges', value);
  }
  get kinds(): Record<string, DiagramNodeKind<N>> {
    return this.getProperty<Record<string, DiagramNodeKind<N>> | undefined>('kinds') ?? {};
  }
  set kinds(value: Bind<Record<string, DiagramNodeKind<N>>>) {
    this.assignProperty('kinds', value);
  }
  get edgePath(): DiagramEdgePath {
    return this.getProperty<DiagramEdgePath | undefined>('edgePath') ?? 'curve';
  }
  set edgePath(value: Bind<DiagramEdgePath>) {
    this.assignProperty('edgePath', value);
  }
  get connectable(): boolean {
    return this.getProperty<boolean | undefined>('connectable') ?? true;
  }
  set connectable(value: Bind<boolean>) {
    this.assignProperty('connectable', value);
  }
  get draggable(): boolean {
    return this.getProperty<boolean | undefined>('draggable') ?? true;
  }
  set draggable(value: Bind<boolean>) {
    this.assignProperty('draggable', value);
  }
  get selectable(): boolean {
    return this.getProperty<boolean | undefined>('selectable') ?? true;
  }
  set selectable(value: Bind<boolean>) {
    this.assignProperty('selectable', value);
  }
  get deletable(): boolean {
    return this.getProperty<boolean | undefined>('deletable') ?? true;
  }
  set deletable(value: Bind<boolean>) {
    this.assignProperty('deletable', value);
  }
  get readOnly(): boolean {
    return this.getProperty<boolean | undefined>('readOnly') ?? false;
  }
  set readOnly(value: Bind<boolean>) {
    this.assignProperty('readOnly', value);
  }

  /** Whether the user may change the diagram: it is on and not read-only. */
  private get changeable(): boolean {
    return this.isEnabled && !this.readOnly;
  }
  get snapToGrid(): boolean {
    return this.getProperty<boolean | undefined>('snapToGrid') ?? false;
  }
  set snapToGrid(value: Bind<boolean>) {
    this.assignProperty('snapToGrid', value);
  }
  get guides(): boolean {
    return this.getProperty<boolean | undefined>('guides') ?? true;
  }
  set guides(value: Bind<boolean>) {
    this.assignProperty('guides', value);
  }
  get history(): boolean {
    return this.getProperty<boolean | undefined>('history') ?? true;
  }
  set history(value: Bind<boolean>) {
    this.assignProperty('history', value);
  }
  get textEditable(): boolean {
    return this.getProperty<boolean | undefined>('textEditable') ?? false;
  }
  set textEditable(value: Bind<boolean>) {
    this.assignProperty('textEditable', value);
  }
  get commandScope(): ComponentBase | null {
    return this.getProperty<ComponentBase | null | undefined>('commandScope') ?? null;
  }
  set commandScope(value: Bind<ComponentBase | null>) {
    this.assignProperty('commandScope', value);
  }

  /** Whether there is a step to undo, and one to redo. */
  get canUndo(): boolean {
    return this.steps.canUndo;
  }
  get canRedo(): boolean {
    return this.steps.canRedo;
  }

  /** The selected nodes, in the order of `nodes`. */
  get selectedNodes(): N[] {
    return this.nodes.filter((n) => this.chosen.nodes.has(n.id));
  }

  /** The selected connections, in the order of `edges`. */
  get selectedEdges(): E[] {
    return this.edges.filter((e) => this.chosen.edges.has(e.id));
  }
  get viewport(): DiagramViewport {
    return this.getProperty<DiagramViewport | undefined>('viewport') ?? ORIGIN;
  }
  set viewport(value: Bind<DiagramViewport>) {
    this.stopGlide?.();
    this.assignProperty('viewport', value, (v) => this.limit(v));
  }
  get minZoom(): number {
    return this.getProperty<number | undefined>('minZoom') ?? 0.1;
  }
  set minZoom(value: Bind<number>) {
    this.assignProperty('minZoom', value);
  }
  get maxZoom(): number {
    return this.getProperty<number | undefined>('maxZoom') ?? 4;
  }
  set maxZoom(value: Bind<number>) {
    this.assignProperty('maxZoom', value);
  }
  get bounds(): DiagramRect | null {
    return this.getProperty<DiagramRect | null | undefined>('bounds') ?? null;
  }
  set bounds(value: Bind<DiagramRect | null>) {
    this.assignProperty('bounds', value);
  }
  get background(): DiagramBackground {
    return this.getProperty<DiagramBackground | undefined>('background') ?? 'dots';
  }
  set background(value: Bind<DiagramBackground>) {
    this.assignProperty('background', value);
  }
  get gridSize(): number {
    return this.getProperty<number | undefined>('gridSize') ?? 20;
  }
  set gridSize(value: Bind<number>) {
    this.assignProperty('gridSize', value);
  }
  get pannable(): boolean {
    return this.getProperty<boolean | undefined>('pannable') ?? true;
  }
  set pannable(value: Bind<boolean>) {
    this.assignProperty('pannable', value);
  }
  get zoomable(): boolean {
    return this.getProperty<boolean | undefined>('zoomable') ?? true;
  }
  set zoomable(value: Bind<boolean>) {
    this.assignProperty('zoomable', value);
  }
  get autoFit(): boolean {
    return this.getProperty<boolean | undefined>('autoFit') ?? false;
  }
  set autoFit(value: Bind<boolean>) {
    this.assignProperty('autoFit', value);
  }
  get autoLayout(): boolean {
    return this.getProperty<boolean | undefined>('autoLayout') ?? false;
  }
  set autoLayout(value: Bind<boolean>) {
    this.assignProperty('autoLayout', value);
  }
  get detailLimit(): number {
    return this.getProperty<number | undefined>('detailLimit') ?? 400;
  }
  set detailLimit(value: Bind<number>) {
    this.assignProperty('detailLimit', value);
  }
  get miniMap(): boolean | DiagramMiniMapOptions {
    return this.getProperty<boolean | DiagramMiniMapOptions | undefined>('miniMap') ?? false;
  }
  set miniMap(value: Bind<boolean | DiagramMiniMapOptions>) {
    this.assignProperty('miniMap', value);
  }
  get layoutOptions(): DiagramLayoutOptions {
    return this.getProperty<DiagramLayoutOptions | undefined>('layoutOptions') ?? {};
  }
  set layoutOptions(value: Bind<DiagramLayoutOptions>) {
    this.assignProperty('layoutOptions', value);
  }
  get label(): string {
    return this.getProperty<string | undefined>('label') ?? '';
  }
  set label(value: Bind<string>) {
    this.assignProperty('label', value);
  }

  // Methods.

  /** Moves the view to `viewport`, held to the zoom limits and the bounds. */
  setViewport(viewport: DiagramViewport, options: DiagramViewportOptions = {}): void {
    this.goTo(viewport, options.animate);
  }

  /** Zooms in one step around the middle of the view. */
  zoomIn(options: DiagramViewportOptions = {}): void {
    this.zoomTo(this.viewport.zoom * ZOOM_STEP, options);
  }

  /** Zooms out one step around the middle of the view. */
  zoomOut(options: DiagramViewportOptions = {}): void {
    this.zoomTo(this.viewport.zoom / ZOOM_STEP, options);
  }

  /** Zooms to `zoom` around the middle of the view. */
  zoomTo(zoom: number, options: DiagramViewportOptions = {}): void {
    this.goTo(this.zoomed(this.viewport, zoom, this.middle()), options.animate);
  }

  /** Fits the nodes into view: now, or once they and the surface are laid out. */
  fit(options: DiagramFitOptions = {}): void {
    this.pendingFit = options;
    this.fitIfReady();
  }

  /** Brings a node, by `id`, or a point of the diagram to the middle of the view. */
  centerOn(target: string | DiagramPoint, options: DiagramCenterOptions = {}): void {
    let point: DiagramPoint;
    if (typeof target === 'string') {
      const rect = this.nodeRect(target);
      if (!rect) return;
      point = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
    } else point = target;
    const zoom = clamp(options.zoom ?? this.viewport.zoom, this.minZoom, this.maxZoom);
    const middle = this.middle();
    this.goTo({ x: middle.x - point.x * zoom, y: middle.y - point.y * zoom, zoom }, options.animate);
  }

  /** A node's place and size in the diagram's units; `null` for an `id` the diagram does not hold. */
  nodeRect(id: string): DiagramRect | null {
    return this.views.get(id)?.rect ?? null;
  }

  /**
   * The nodes on the surface now, in the order they lie (groups under the nodes in them), each with its place and size
   * and whether it holds other nodes: for a map, or marks of the app's own over the nodes. A node hidden in a collapsed
   * group, or not laid out yet, is left out.
   */
  drawnNodes(): DiagramDrawnNode<N>[] {
    return this.ordered.filter((v) => v.isSized).map((v) => ({ node: v.node, rect: v.rect, group: v.isGroup }));
  }

  /** The part of the diagram in view, in its units; empty until the surface is laid out. */
  get visibleArea(): DiagramRect {
    const v = this.viewport;
    return { x: (0 - v.x) / v.zoom, y: (0 - v.y) / v.zoom, width: this.room.width / v.zoom, height: this.room.height / v.zoom };
  }

  /** What the diagram shows, as plain data that `JSON.stringify` writes and `load` takes back: copies of its nodes and connections, and the view. */
  save(): DiagramData<N, E> {
    return JSON.parse(JSON.stringify({ version: DATA_VERSION, nodes: this.nodes, edges: this.edges, viewport: this.viewport })) as DiagramData<N, E>;
  }

  /**
   * Shows what `save` gave, as data or as its JSON text: copies of its nodes and connections fill the arrays of the
   * diagram in place of theirs (the same arrays), the view moves to the one saved (the nodes are fitted into view when
   * none was), and the selection and the history are cleared. Data that cannot be read is reported and changes nothing.
   * Returns whether it was shown.
   */
  load(data: DiagramData<N, E> | string): boolean {
    let read: DiagramData<N, E>;
    try {
      read = typeof data === 'string' ? (JSON.parse(data) as DiagramData<N, E>) : data;
      if (!read || !Array.isArray(read.nodes) || (read.edges !== undefined && !Array.isArray(read.edges))) throw new Error('It holds no list of nodes.');
      read = JSON.parse(JSON.stringify({ nodes: read.nodes, edges: read.edges ?? [], viewport: read.viewport })) as DiagramData<N, E>;
    } catch (error) {
      errorHandler.reportSuppressed('Diagram', new Error(`The data could not be loaded: ${(error as Error).message}`));
      return false;
    }
    this.finishLayout?.();
    this.stopMotion();
    this.pendingLayout = null;
    this.choose([], [], false);
    this.setActive(null, false);
    const nodes = this.ownNodes();
    nodes.length = 0;
    for (const node of read.nodes) nodes.push(node);
    const edges = this.ownEdges();
    edges.length = 0;
    for (const edge of read.edges ?? []) edges.push(edge);
    this.refresh();
    this.clearHistory();
    if (read.viewport) this.setViewport(read.viewport);
    else this.fit();
    return true;
  }

  /** The diagram as an SVG document that stands alone: its lines, labels and nodes as shapes and texts, as they look now, without the selection. */
  toSVG(options: DiagramExportOptions = {}): string {
    return this.plainly(() => diagramImage(this.imageSource(options), options).svg);
  }

  /** The diagram as a data URL, a PNG by default. It takes a moment: the browser draws the image first. */
  toDataURL(type = 'image/png', options: DiagramExportOptions = {}): Promise<string> {
    return this.plainly(() => diagramCanvas(this.imageSource(options), options)).then((canvas) => canvas.toDataURL(type));
  }

  /** The diagram as an image file, a PNG by default. */
  toBlob(type = 'image/png', options: DiagramExportOptions = {}): Promise<Blob | null> {
    return this.plainly(() => diagramCanvas(this.imageSource(options), options)).then((canvas) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type)));
  }

  /** The point of the diagram, in its units, under a point of the page in pixels (an event's `clientX` and `clientY`). */
  toDiagram(point: DiagramPoint): DiagramPoint {
    const origin = this.origin();
    const v = this.viewport;
    return { x: (point.x - origin.x - v.x) / v.zoom, y: (point.y - origin.y - v.y) / v.zoom };
  }

  /** The point of the page, in pixels, where a point of the diagram is. */
  toClient(point: DiagramPoint): DiagramPoint {
    const origin = this.origin();
    const v = this.viewport;
    return { x: origin.x + v.x + point.x * v.zoom, y: origin.y + v.y + point.y * v.zoom };
  }

  /**
   * Connects two nodes when the rules allow it: a port's direction, type and most connections, no second connection
   * between the same ends, and `canConnect`. The connection is added to `edges` after `onConnecting`; returns it, or `null`.
   */
  connect(connection: DiagramConnection): E | null {
    return this.links.connect(connection, false);
  }

  /**
   * Selects nodes and connections by `id`, in place of the selection, or added to it with `add`. A node selected alone is
   * where the keys go on from.
   */
  select(selection: DiagramSelection, add = false): void {
    const nodes = selection.nodes ?? [];
    const edges = selection.edges ?? [];
    this.choose(add ? [...this.chosen.nodes, ...nodes] : nodes, add ? [...this.chosen.edges, ...edges] : edges, false);
  }

  /** Selects every node and connection that may be selected. */
  selectAll(): void {
    this.choose(
      this.nodes.filter((n) => n.selectable !== false).map((n) => n.id),
      this.edges.filter((e) => e.selectable !== false).map((e) => e.id),
      false,
    );
  }

  clearSelection(): void {
    this.choose([], [], false);
  }

  /**
   * Deletes the selected nodes, with their connections, and the selected connections, all but those that may not be
   * deleted: after `onDeleting`, they are taken out of `nodes` and `edges`. Returns whether anything was deleted.
   */
  deleteSelection(): boolean {
    return this.deleteChosen(false);
  }

  /**
   * Adds a change the app made to the history, as a step the user undoes and redoes like the diagram's own: `undo` puts
   * it back and `redo` makes it again, and the diagram is drawn again after each. `onHistoryChanged` tells it as an
   * `'edit'` of the nodes and connections it names. Returns whether it was kept: not while `history` is off.
   */
  record(edit: DiagramEdit<N, E>): boolean {
    if (!this.history) return false;
    this.addStep({
      undo: () => {
        edit.undo();
        this.refresh();
      },
      redo: () => {
        edit.redo();
        this.refresh();
      },
      change: { kind: 'edit', nodes: edit.nodes ?? [], edges: edit.edges ?? [] },
    });
    return true;
  }

  /** Undoes the last step: nodes moved, a connection made or moved, items deleted or pasted. Returns whether there was one. */
  undo(): boolean {
    this.finishLayout?.();
    const step = this.steps.undo();
    if (!step) return false;
    this.afterHistory('undo', step.change);
    this.announce(uiLocale.strings.diagramUndone);
    return true;
  }

  /** Makes the last step undone again. Returns whether there was one. */
  redo(): boolean {
    this.finishLayout?.();
    const step = this.steps.redo();
    if (!step) return false;
    this.afterHistory('redo', step.change);
    this.announce(uiLocale.strings.diagramRedone);
    return true;
  }

  clearHistory(): void {
    if (!this.steps.canUndo && !this.steps.canRedo) return;
    this.steps.clear();
    this.afterHistory('clear', null);
  }

  /**
   * Copies the selected nodes and the connections between them: to the clipboard as text, and in the page for `paste`.
   * Returns whether anything was copied.
   */
  copy(): boolean {
    const text = this.copySelection();
    if (text === null) return false;
    writeClipboard(this, { text });
    return true;
  }

  /** Copies the selection, then deletes it. Returns whether anything was cut. */
  cut(): boolean {
    return this.copy() && this.deleteChosen(false);
  }

  /** Pastes the nodes and connections copied last in the page, a step of the grid away, as new items. Returns whether it pasted. */
  paste(): boolean {
    return !!copied && this.pasteCopies(copied, false);
  }

  /** Copies the selected nodes and the connections between them next to them, without the clipboard. Returns whether it did. */
  duplicate(): boolean {
    const nodes = this.withInner(this.selectedNodes);
    if (!nodes.length) return false;
    return this.pasteCopies({ nodes, edges: this.edgesBetween(nodes) }, false);
  }

  /**
   * Lines the selected nodes that may move up by their left, centre or right edges, or their top, middle or bottom ones,
   * on the edge of all of them (the middle of all of them for `center` and `middle`). Returns whether any moved.
   */
  align(how: DiagramAlignment): boolean {
    const views = this.selectedNodes.map((n) => this.views.get(n.id)).filter((v): v is DiagramNodeView<N> => !!v && v.isSized && this.canMove(v));
    if (views.length < 2) return false;
    const rects = views.map((v) => v.rect);
    const left = Math.min(...rects.map((r) => r.x));
    const right = Math.max(...rects.map((r) => r.x + r.width));
    const top = Math.min(...rects.map((r) => r.y));
    const bottom = Math.max(...rects.map((r) => r.y + r.height));
    const to = (v: DiagramNodeView<N>): DiagramPoint => {
      const r = v.rect;
      if (how === 'left') return { x: left, y: r.y };
      if (how === 'right') return { x: right - r.width, y: r.y };
      if (how === 'center') return { x: (left + right) / 2 - r.width / 2, y: r.y };
      if (how === 'top') return { x: r.x, y: top };
      if (how === 'bottom') return { x: r.x, y: bottom - r.height };
      return { x: r.x, y: (top + bottom) / 2 - r.height / 2 };
    };
    const moving = views.filter((v) => {
      const p = to(v);
      return p.x !== v.node.x || p.y !== v.node.y;
    });
    if (!moving.length || !this.startMoving(moving.map((v) => v.node))) return false;
    const moves = moving.map((v) => ({ node: v.node, from: { x: v.node.x, y: v.node.y }, to: to(v) }));
    for (const m of moves) this.place(m.node, m.to);
    for (const m of moves) this.carry(m.node);
    this.movedNodes(moves);
    return true;
  }

  /**
   * Places the nodes: in layers the connections run across, as a tree, or in rows (`options`, else `layoutOptions`), now
   * or once they are laid out. The nodes keep the top left corner of the place they took; a group takes the nodes in it
   * along, and a node that may not be dragged stays. A line whose node moved loses its points of its own, and a long line
   * of a layered layout passes the layers at points beside the nodes, unless it turns at right angles. After
   * `onNodesMoving`, it is a step of the history and `onNodesMoved` tells it.
   */
  layout(options: DiagramLayoutOptions = this.layoutOptions): void {
    this.pendingLayout = options;
    this.layoutIfReady();
  }

  /** Reads the nodes and the connections again: changes made in place, and items added or taken out of the same arrays. */
  refresh(): void {
    this.nodesChanged();
    this.edgesChanged();
  }

  // Events.

  /** Occurs whenever the view moves: the user pans or zooms, or code moves it. */
  get onViewportChanged(): MotifEvent<DiagramViewportChangedEventArgs> {
    return this.viewportChangedEmitter.event;
  }
  /** Occurs before a new connection is added; change the edge it adds, or cancel it. */
  get onConnecting(): MotifEvent<DiagramConnectingEventArgs<E>> {
    return this.connectingEmitter.event;
  }
  /** Occurs after a new connection was added to `edges`. */
  get onConnected(): MotifEvent<DiagramConnectedEventArgs<E>> {
    return this.connectedEmitter.event;
  }
  /** Occurs before an end of a connection moves to another node or port; `cancel` keeps it. */
  get onReconnecting(): MotifEvent<DiagramReconnectingEventArgs<E>> {
    return this.reconnectingEmitter.event;
  }
  /** Occurs after an end of a connection moved. */
  get onReconnected(): MotifEvent<DiagramReconnectedEventArgs<E>> {
    return this.reconnectedEmitter.event;
  }
  /** Occurs whenever the selected nodes or connections change. */
  get onSelectionChanged(): MotifEvent<DiagramSelectionChangedEventArgs<N, E>> {
    return this.selectionChangedEmitter.event;
  }
  /** Occurs when the user starts to drag nodes, or moves them with the keys; `cancel` keeps them. */
  get onNodesMoving(): MotifEvent<DiagramNodesMovingEventArgs<N>> {
    return this.nodesMovingEmitter.event;
  }
  /** Occurs after the user dropped the nodes they dragged, or moved them with the keys. */
  get onNodesMoved(): MotifEvent<DiagramNodesMovedEventArgs<N>> {
    return this.nodesMovedEmitter.event;
  }
  /** Occurs before nodes and connections are deleted; `cancel` keeps them. */
  get onDeleting(): MotifEvent<DiagramDeletingEventArgs<N, E>> {
    return this.deletingEmitter.event;
  }
  /** Occurs after nodes and connections were taken out of `nodes` and `edges`. */
  get onDeleted(): MotifEvent<DiagramDeletedEventArgs<N, E>> {
    return this.deletedEmitter.event;
  }
  /** Occurs when the user starts to resize a node; `cancel` keeps its size. */
  get onNodeResizing(): MotifEvent<DiagramNodeResizingEventArgs<N>> {
    return this.nodeResizingEmitter.event;
  }
  /** Occurs after the user resized a node. */
  get onNodeResized(): MotifEvent<DiagramNodeResizedEventArgs<N>> {
    return this.nodeResizedEmitter.event;
  }
  /** Occurs after a node collapsed to its header or opened: a group, or a node of a kind that collapses. */
  get onNodeToggled(): MotifEvent<DiagramNodeToggledEventArgs<N>> {
    return this.nodeToggledEmitter.event;
  }
  /** Occurs after the box of a column of a table was ticked or cleared (see `DiagramTableNode.checkable`). */
  get onColumnChecked(): MotifEvent<DiagramColumnCheckedEventArgs<N>> {
    return this.columnCheckedEmitter.event;
  }
  /** Occurs when the user starts to move, add or remove a point of a connection's line; `cancel` keeps the line. */
  get onEdgeReshaping(): MotifEvent<DiagramEdgeReshapingEventArgs<E>> {
    return this.edgeReshapingEmitter.event;
  }
  /** Occurs after the user moved, added or removed points of a connection's line. */
  get onEdgeReshaped(): MotifEvent<DiagramEdgeReshapedEventArgs<E>> {
    return this.edgeReshapedEmitter.event;
  }
  /** Occurs before copies are added by a paste or a duplicate; change them, or cancel. */
  get onPasting(): MotifEvent<DiagramPastingEventArgs<N, E>> {
    return this.pastingEmitter.event;
  }
  /** Occurs after copies were added to `nodes` and `edges`; they are the selection now. */
  get onPasted(): MotifEvent<DiagramPastedEventArgs<N, E>> {
    return this.pastedEmitter.event;
  }
  /** Occurs whenever the history changes: a step added, undone or redone, or the history cleared. */
  get onHistoryChanged(): MotifEvent<DiagramHistoryChangedEventArgs<N, E>> {
    return this.historyChangedEmitter.event;
  }
  /**
   * Occurs at most once a frame, after what the diagram shows changed: nodes moved or changed their size, came, went or
   * were hidden in a group or shown again, or the surface changed its size. A map follows the diagram with it.
   */
  get onContentChanged(): MotifEvent<void> {
    return this.contentChangedEmitter.event;
  }
  get onNodeClick(): MotifEvent<DiagramNodeClickEventArgs<N>> {
    return this.nodeClickEmitter.event;
  }
  get onNodeDblClick(): MotifEvent<DiagramNodeClickEventArgs<N>> {
    return this.nodeDblClickEmitter.event;
  }
  get onNodeContextMenu(): MotifEvent<DiagramNodeClickEventArgs<N>> {
    return this.nodeMenu.event;
  }
  get onNodePointerEnter(): MotifEvent<DiagramNodePointerEventArgs<N>> {
    return this.nodePointerEnterEmitter.event;
  }
  get onNodePointerLeave(): MotifEvent<DiagramNodePointerEventArgs<N>> {
    return this.nodePointerLeaveEmitter.event;
  }
  get onEdgeClick(): MotifEvent<DiagramEdgeClickEventArgs<E>> {
    return this.edgeClickEmitter.event;
  }
  get onEdgeDblClick(): MotifEvent<DiagramEdgeClickEventArgs<E>> {
    return this.edgeDblClickEmitter.event;
  }
  get onEdgeContextMenu(): MotifEvent<DiagramEdgeClickEventArgs<E>> {
    return this.edgeMenu.event;
  }
  get onEdgePointerEnter(): MotifEvent<DiagramEdgePointerEventArgs<E>> {
    return this.edgePointerEnterEmitter.event;
  }
  get onEdgePointerLeave(): MotifEvent<DiagramEdgePointerEventArgs<E>> {
    return this.edgePointerLeaveEmitter.event;
  }
  get onTextEditing(): MotifEvent<DiagramTextEditingEventArgs<N>> {
    return this.textEditingEmitter.event;
  }
  get onTextChanging(): MotifEvent<DiagramTextChangingEventArgs<N>> {
    return this.textChangingEmitter.event;
  }
  get onTextChanged(): MotifEvent<DiagramTextChangedEventArgs<N>> {
    return this.textChangedEmitter.event;
  }

  // Selection, moving and deleting.

  /** Makes the selection these nodes and connections, the ones that exist and may be selected; tells when it changed. */
  private choose(nodes: Iterable<string>, edges: Iterable<string>, byUser: boolean): void {
    const nodeIds = new Set<string>();
    const edgeIds = new Set<string>();
    if (this.selectable || !byUser) {
      // A node hidden in a collapsed group is not selected.
      for (const id of nodes) {
        const view = this.views.get(id);
        if (view && !view.hidden && view.node.selectable !== false) nodeIds.add(id);
      }
      const known = new Map(this.edges.map((e) => [e.id, e]));
      for (const id of edges) if (known.has(id) && known.get(id)!.selectable !== false) edgeIds.add(id);
    }
    // The keys stay on a node that is still there; a node picked alone, by the user or the app, is where they go on from.
    if (this.active && (!this.views.has(this.active) || this.views.get(this.active)!.hidden)) this.setActive(null, false);
    if (nodeIds.size === 1 && !edgeIds.size) this.setActive([...nodeIds][0], false);
    if (same(nodeIds, this.chosen.nodes) && same(edgeIds, this.chosen.edges)) return;
    this.setKeyBend(null);
    for (const [id, view] of this.views) view.markSelected(nodeIds.has(id));
    this.overviewDirty = true;
    this.chosen.nodes = nodeIds;
    this.chosen.edges = edgeIds;
    this.links.select(edgeIds);
    this.commandState.selected = nodeIds.size + edgeIds.size > 0;
    this.commandState.nodesSelected = nodeIds.size;
    this.selectionChangedEmitter.fire({ nodes: this.selectedNodes, edges: this.selectedEdges, byUser });
  }

  private edgeClicked(edge: E, e: MouseEvent): void {
    if (!this.isEnabled) return;
    const args = this.edgeArgs(edge, e, false);
    this.edgeClickEmitter.fire(args);
    if (args.cancel || !this.selectable || edge.selectable === false) return;
    const add = e.shiftKey || e.ctrlKey || e.metaKey;
    if (!add) this.choose([], [edge.id], true);
    else if (this.chosen.edges.has(edge.id)) this.choose(this.chosen.nodes, [...this.chosen.edges].filter((id) => id !== edge.id), true);
    else this.choose(this.chosen.nodes, [...this.chosen.edges, edge.id], true);
  }

  // What the pointer and the keys do on a node or a connection, told to the app.

  /** What the pointer did on a node: told; a double click on its text edits it, a right click opens the app's menu. */
  private nodeTold(what: DiagramPointerAct, view: DiagramNodeView<N>, e: MouseEvent): void {
    if (!this.isEnabled) return;
    if (what === 'click') this.nodeClickEmitter.fire(this.nodeArgs(view, e, false));
    else if (what === 'dblclick') this.nodeOpened(view, e, false, view.isTextEvent(e));
    else if (what === 'contextmenu') this.nodeMenuAsked(view, e, false);
    else (what === 'enter' ? this.nodePointerEnterEmitter : this.nodePointerLeaveEmitter).fire({ node: view.node, event: e as PointerEvent });
  }

  /** What the pointer did on a connection, besides a click: told; a right click opens the app's menu. */
  private edgeTold(what: Exclude<DiagramPointerAct, 'click'>, edge: E, e: MouseEvent): void {
    if (!this.isEnabled) return;
    if (what === 'dblclick') this.edgeDblClickEmitter.fire(this.edgeArgs(edge, e, false));
    else if (what === 'contextmenu') this.edgeMenuAsked(edge, e, false);
    else (what === 'enter' ? this.edgePointerEnterEmitter : this.edgePointerLeaveEmitter).fire({ edge, event: e as PointerEvent });
  }

  /** What a click on a node tells: where it was on the page, or for a key the middle of the node. */
  private nodeArgs(view: DiagramNodeView<N>, e: MouseEvent | KeyboardEvent, byKeyboard: boolean): DiagramNodeClickEventArgs<N> {
    const r = view.rect;
    const at = !byKeyboard && 'clientX' in e ? { x: e.clientX, y: e.clientY } : this.toClient({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
    return { node: view.node, event: e, byKeyboard, at, cancel: false };
  }

  /** What a click on a connection tells: where it was on the page, or for a key the middle between its ends. */
  private edgeArgs(edge: E, e: MouseEvent | KeyboardEvent, byKeyboard: boolean): DiagramEdgeClickEventArgs<E> {
    let at: DiagramPoint;
    const ends = this.links.lineOf(edge.id)?.ends;
    if (!byKeyboard && 'clientX' in e) at = { x: e.clientX, y: e.clientY };
    else if (ends) at = this.toClient({ x: (ends.source.x + ends.target.x) / 2, y: (ends.source.y + ends.target.y) / 2 });
    else at = this.toClientOfSurface(this.middle());
    return { edge, event: e, byKeyboard, at, cancel: false };
  }

  /** A double click on a node, or Alt+Enter on it: told, then its text is edited (`textEditable`), unless canceled. */
  private nodeOpened(view: DiagramNodeView<N>, e: MouseEvent | KeyboardEvent, byKeyboard: boolean, onText: boolean): void {
    const args = this.nodeArgs(view, e, byKeyboard);
    this.nodeDblClickEmitter.fire(args);
    if (!args.cancel && onText && this.textEditable) this.startEditing(view, byKeyboard);
  }

  /**
   * A right click on a node, or the Menu key on it: told to the app, which opens its menu there; the browser's own
   * stays closed, unless canceled. Nothing is told while nobody listens. Returns whether the app took it.
   */
  private nodeMenuAsked(view: DiagramNodeView<N>, e: MouseEvent | KeyboardEvent, byKeyboard: boolean): boolean {
    if (!this.nodeMenu.heard()) return false;
    const args = this.nodeArgs(view, e, byKeyboard);
    this.nodeMenuEmitter.fire(args);
    if (args.cancel) return false;
    e.preventDefault();
    return true;
  }

  /** A right click on a connection, or the Menu key on it, as `nodeMenuAsked`. */
  private edgeMenuAsked(edge: E, e: MouseEvent | KeyboardEvent, byKeyboard: boolean): boolean {
    if (!this.edgeMenu.heard()) return false;
    const args = this.edgeArgs(edge, e, byKeyboard);
    this.edgeMenuEmitter.fire(args);
    if (args.cancel) return false;
    e.preventDefault();
    return true;
  }

  /** The Menu key or Shift+F10: the context menu of the connection or the node under the keys. Returns whether the app took it. */
  private keyMenu(e: KeyboardEvent): boolean {
    const line = this.lineUnderKeys();
    if (line) return this.edgeMenuAsked(line.edge, e, true);
    const view = this.active ? this.views.get(this.active) : undefined;
    return !!view && this.nodeMenuAsked(view, e, true);
  }

  /** Alt+Enter: a double click on the connection or the node under the keys. Returns whether there was one. */
  private keyOpen(e: KeyboardEvent): boolean {
    const line = this.lineUnderKeys();
    if (line) {
      this.edgeDblClickEmitter.fire(this.edgeArgs(line.edge, e, true));
      return true;
    }
    const view = this.active ? this.views.get(this.active) : undefined;
    if (!view) return false;
    this.nodeOpened(view, e, true, true);
    return true;
  }

  /** What a screen reader calls a connection: its label, else its two nodes. */
  private edgeName(edge: E): string {
    if (edge.label) return edge.label;
    const name = (id: string) => this.views.get(id)?.name ?? id;
    return uiLocale.text('diagramEdgeName', { source: name(edge.source), target: name(edge.target) });
  }

  // A node's text edited in place.

  /** The node F2 and the `rename` command edit the text of: the one under the keys, else the only one selected. */
  private renameTarget(): DiagramNodeView<N> | undefined {
    const id = this.active ?? (this.chosen.nodes.size === 1 && !this.chosen.edges.size ? [...this.chosen.nodes][0] : null);
    return id ? this.views.get(id) : undefined;
  }

  /** Opens the editor of a node's text over it, after `onTextEditing`; an edit going on elsewhere is written first. */
  private startEditing(view: DiagramNodeView<N>, byKeyboard: boolean): boolean {
    if (this.readOnly || !this.isEnabled || !view.live || !view.entered || view.hidden) return false;
    if (this.editing?.view === view) return true;
    const args: DiagramTextEditingEventArgs<N> = { node: view.node, text: view.node.text ?? '', byKeyboard, cancel: false };
    this.textEditingEmitter.fire(args);
    if (args.cancel) return false;
    this.stopEditing(true);
    this.choose([view.node.id], [], true);
    this.setActive(view.node.id, false);
    this.reveal(view);
    const editor = new TextBox({
      value: args.text,
      label: uiLocale.text('diagramTextEditor', { name: view.name }),
      labelMode: 'hidden',
      size: 'sm',
      selectOnFocus: true,
      updateOn: 'input',
    });
    editor.class.add('mx-diagram__text-editor');
    editor.onEnter(() => this.stopEditing(true));
    // Escape keeps the old text; the diagram does not hear the key.
    editor.motif.on('keydown', (_: unknown, e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      this.stopEditing(false);
      return { cancel: true };
    });
    // Leaving the editor writes the text, once focus has settled outside it.
    editor.motif.on('focusout', () => {
      queueMicrotask(() => {
        if (this.editing?.editor === editor && !holdsFocus(editor)) this.stopEditing(true);
      });
    });
    this.editing = { view, editor };
    view.holdEditor(editor);
    editor.focus();
    return true;
  }

  /**
   * Ends the edit of a node's text: `write` writes the editor's text, after `onTextChanging`, as a step of the history.
   * The editor goes; when it had focus, focus comes back to the diagram, on the node.
   */
  private stopEditing(write: boolean): void {
    const now = this.editing;
    if (!now) return;
    this.editing = null;
    const { view, editor } = now;
    const typed = editor.value ?? '';
    const hadFocus = holdsFocus(editor);
    view.holdEditor(null);
    if (write) this.writeText(view, typed);
    if (!hadFocus || this.isDisposed) return;
    this.focus();
    this.setActive(view.node.id, true);
  }

  /** Writes a node's new text, after `onTextChanging`, as a step of the history, and tells it. */
  private writeText(view: DiagramNodeView<N>, typed: string): void {
    const node = view.node;
    const before = node.text;
    const previous = before ?? '';
    if (typed === previous) return;
    const args: DiagramTextChangingEventArgs<N> = { node, text: typed, previous, cancel: false };
    this.textChangingEmitter.fire(args);
    if (args.cancel || args.text === previous) return;
    const after = args.text;
    const set = (value: string | undefined) => {
      if (value === undefined) delete node.text;
      else node.text = value;
      this.views.get(node.id)?.draw();
    };
    set(after);
    this.addStep({ undo: () => set(before), redo: () => set(after), change: { kind: 'text', nodes: [node], edges: [] } });
    this.textChangedEmitter.fire({ node, text: after, previous });
  }

  private canMove(view: DiagramNodeView<N>): boolean {
    return this.draggable && this.changeable && view.node.draggable !== false;
  }

  /** Asks `onNodesMoving` before nodes move; `false` when it cancels. */
  private startMoving(nodes: N[]): boolean {
    const args = { nodes, cancel: false };
    this.nodesMovingEmitter.fire(args);
    if (args.cancel) return false;
    // The points of a line whose two nodes move go with them.
    const moving = new Map(nodes.map((n) => [n.id, n]));
    this.carried = this.edges
      .filter((edge) => edge.points?.length && moving.has(edge.source) && moving.has(edge.target))
      .map((edge) => ({ edge, points: edge.points!.map((p) => ({ ...p })), x: moving.get(edge.source)!.x, y: moving.get(edge.source)!.y }));
    return true;
  }

  /** Moves the points of the lines that start at `node` and end at a node moving with it, as far as `node` moved. */
  private carry(node: N): void {
    for (const c of this.carried) {
      if (c.edge.source !== node.id) continue;
      const dx = node.x - c.x;
      const dy = node.y - c.y;
      c.edge.points = c.points.map((p) => ({ x: p.x + dx, y: p.y + dy }));
    }
  }

  /** The user moved, added or removed points of a line: a step of the history, said. */
  private recordReshape(edge: E, previous: readonly DiagramPoint[] | undefined): void {
    const before = previous?.map((p) => ({ ...p }));
    const after = edge.points?.map((p) => ({ ...p }));
    const set = (points: DiagramPoint[] | undefined) => {
      if (points?.length) edge.points = points.map((p) => ({ ...p }));
      else delete edge.points;
      this.edgesChanged();
    };
    this.addStep({ undo: () => set(before), redo: () => set(after), change: { kind: 'reshape', nodes: [], edges: [edge] } });
    const source = this.views.get(edge.source);
    const target = this.views.get(edge.target);
    if (source && target) this.announce(uiLocale.text('diagramReshaped', { source: source.name, target: target.name }));
  }

  /** Puts a node at a point: its object, its part and its lines. */
  private place(node: N, at: DiagramPoint): void {
    node.x = at.x;
    node.y = at.y;
    this.views.get(node.id)?.drawPlace();
    this.links.nodeChanged(node.id);
  }

  /** The user moved nodes (a drag, the keys, an alignment): a step of the history, said, and told. */
  private movedNodes(moves: DiagramNodeMove<N>[]): void {
    // A drop into a group or out of one changes where the node lies among the others.
    const regrouped = moves.filter((m) => m.fromParent !== m.toParent);
    // The points the lines between the moved nodes carried, where they were and where they are.
    const routes = this.carried.map((c) => ({ edge: c.edge, from: c.points, to: (c.edge.points ?? []).map((p) => ({ ...p })) }));
    this.carried = [];
    const go = (back: boolean) => {
      for (const r of routes) r.edge.points = (back ? r.from : r.to).map((p) => ({ ...p }));
      for (const m of moves) this.place(m.node, back ? m.from : m.to);
      for (const m of regrouped) m.node.parent = back ? m.fromParent : m.toParent;
      if (regrouped.length) this.arrange();
    };
    if (regrouped.length) this.arrange();
    this.addStep({ undo: () => go(true), redo: () => go(false), change: { kind: 'move', nodes: moves.map((m) => m.node), edges: routes.map((r) => r.edge) } });
    this.announce(uiLocale.text('diagramMoved', { count: moves.length }));
    this.nodesMovedEmitter.fire({ moves });
  }

  /** Moves the selected nodes that may move by `dx`, `dy`, as the user's move with the keys. */
  private moveChosen(dx: number, dy: number): boolean {
    const views = this.selectedNodes.map((n) => this.views.get(n.id)).filter((v): v is DiagramNodeView<N> => !!v && this.canMove(v));
    if (!views.length || !this.startMoving(views.map((v) => v.node))) return false;
    const moves = views.map((v) => ({ node: v.node, from: { x: v.node.x, y: v.node.y }, to: { x: v.node.x + dx, y: v.node.y + dy } }));
    for (const m of moves) this.place(m.node, m.to);
    for (const m of moves) this.carry(m.node);
    this.movedNodes(moves);
    return true;
  }

  private deleteChosen(byUser: boolean): boolean {
    // A group goes with the nodes it holds.
    const gone = new Set<string>();
    for (const n of this.nodes) {
      if (!this.chosen.nodes.has(n.id) || n.deletable === false) continue;
      gone.add(n.id);
      for (const inner of this.descendantsOf(n.id)) gone.add(inner.node.id);
    }
    const nodes = this.nodes.filter((n) => gone.has(n.id));
    const edges = this.edges.filter((e) => (this.chosen.edges.has(e.id) && e.deletable !== false) || gone.has(e.source) || gone.has(e.target));
    if (!nodes.length && !edges.length) return false;
    const args = { nodes, edges, byUser, cancel: false };
    this.deletingEmitter.fire(args);
    if (args.cancel) return false;
    // Where each stood, so an undo puts it back in its place among the others.
    const nodePlaces = nodes.map((n) => ({ item: n, at: this.nodes.indexOf(n) }));
    const edgePlaces = edges.map((e) => ({ item: e, at: this.edges.indexOf(e) }));
    this.choose(
      [...this.chosen.nodes].filter((id) => !gone.has(id)),
      [...this.chosen.edges].filter((id) => !edges.some((e) => e.id === id)),
      byUser,
    );
    this.takeOut(nodes, edges);
    this.addStep({
      undo: () => this.putBack(nodePlaces, edgePlaces),
      redo: () => this.takeOut(nodes, edges),
      change: { kind: 'delete', nodes, edges },
    });
    this.announce(uiLocale.text('diagramDeleted', { count: nodes.length + edges.length }));
    this.deletedEmitter.fire({ nodes, edges, byUser });
    return true;
  }

  /** Takes nodes and connections out of the arrays, and their parts off the surface. */
  private takeOut(nodes: readonly N[], edges: readonly E[]): void {
    const nodeList = this.ownNodes();
    for (const node of nodes) {
      const at = nodeList.indexOf(node);
      if (at >= 0) nodeList.splice(at, 1);
    }
    const edgeList = this.ownEdges();
    for (const edge of edges) {
      const at = edgeList.indexOf(edge);
      if (at >= 0) edgeList.splice(at, 1);
    }
    this.nodesChanged();
    this.edgesChanged();
  }

  /** Puts nodes and connections back where they stood in the arrays. */
  private putBack(nodes: { item: N; at: number }[], edges: { item: E; at: number }[]): void {
    const nodeList = this.ownNodes();
    for (const { item, at } of [...nodes].sort((a, b) => a.at - b.at)) if (!nodeList.includes(item)) nodeList.splice(Math.min(Math.max(at, 0), nodeList.length), 0, item);
    const edgeList = this.ownEdges();
    for (const { item, at } of [...edges].sort((a, b) => a.at - b.at)) if (!edgeList.includes(item)) edgeList.splice(Math.min(Math.max(at, 0), edgeList.length), 0, item);
    this.nodesChanged();
    this.edgesChanged();
  }

  private edgesChanged(): void {
    this.linksChanged();
    this.links.edgesChanged();
    this.choose(this.chosen.nodes, this.chosen.edges, false);
  }

  // History.

  /** Adds a step the user took, while the history is kept. */
  private addStep(step: DiagramHistoryStep<N, E>): void {
    if (!this.history) return;
    this.steps.add(step);
    this.afterHistory('add', step.change);
  }

  private afterHistory(reason: 'add' | 'undo' | 'redo' | 'clear', change: DiagramChange<N, E> | null): void {
    this.commandState.canUndo = this.steps.canUndo;
    this.commandState.canRedo = this.steps.canRedo;
    this.historyChangedEmitter.fire({ reason, change, canUndo: this.steps.canUndo, canRedo: this.steps.canRedo });
  }

  private recordConnect(edge: E): void {
    this.linksChanged();
    this.addStep({
      undo: () => this.takeOut([], [edge]),
      redo: () => this.putBack([], [{ item: edge, at: this.edges.length }]),
      change: { kind: 'connect', nodes: [], edges: [edge] },
    });
    const source = this.views.get(edge.source);
    const target = this.views.get(edge.target);
    if (source && target) this.announce(uiLocale.text('diagramConnected', { source: source.name, target: target.name }));
  }

  private recordReconnect(edge: E, previous: DiagramConnection): void {
    this.linksChanged();
    const next: DiagramConnection = { source: edge.source, sourcePort: edge.sourcePort, target: edge.target, targetPort: edge.targetPort };
    const join = (ends: DiagramConnection) => {
      edge.source = ends.source;
      edge.sourcePort = ends.sourcePort;
      edge.target = ends.target;
      edge.targetPort = ends.targetPort;
      this.edgesChanged();
    };
    this.addStep({ undo: () => join(previous), redo: () => join(next), change: { kind: 'reconnect', nodes: [], edges: [edge] } });
    const source = this.views.get(edge.source);
    const target = this.views.get(edge.target);
    if (source && target) this.announce(uiLocale.text('diagramReconnected', { source: source.name, target: target.name }));
  }

  // The clipboard.

  /** The connections that join two of `nodes`. */
  private edgesBetween(nodes: readonly N[]): E[] {
    const ids = new Set(nodes.map((n) => n.id));
    return this.edges.filter((e) => ids.has(e.source) && ids.has(e.target));
  }

  /** Copies the selected nodes and the connections between them in the page; returns the text for the clipboard, or `null`. */
  /** The nodes and the nodes inside those of them that are groups, in the order of `nodes`. */
  private withInner(nodes: readonly N[]): N[] {
    const ids = new Set(nodes.map((n) => n.id));
    for (const n of nodes) for (const inner of this.descendantsOf(n.id)) ids.add(inner.node.id);
    return this.nodes.filter((n) => ids.has(n.id));
  }

  private copySelection(): string | null {
    const nodes = this.withInner(this.selectedNodes);
    if (!nodes.length) return null;
    const text = JSON.stringify({ type: CLIPBOARD_TYPE, nodes, edges: this.edgesBetween(nodes) });
    copied = JSON.parse(text) as { nodes: DiagramNode[]; edges: DiagramEdge[] };
    clipboardState.filled = true;
    return text;
  }

  /** The browser's copy, cut and paste, while the surface itself has focus (a field inside a node keeps its own). */
  private clipboardEvent(e: ClipboardEvent, kind: 'copy' | 'cut' | 'paste'): void {
    if (!this.isEnabled || !this.focused) return;
    if (kind === 'paste') {
      if (this.readOnly) return;
      const data = readCopies(e.clipboardData?.getData('text/plain') ?? '');
      if (!data) return;
      e.preventDefault();
      this.pasteCopies(data, true);
      return;
    }
    const text = this.copySelection();
    if (text === null) return;
    e.clipboardData?.setData('text/plain', text);
    e.preventDefault();
    if (kind === 'cut' && this.deletable && !this.readOnly) this.deleteChosen(true);
  }

  /**
   * Adds copies of nodes and of the connections between them: new objects with new ids, a step of the grid away (farther
   * at each paste of the same copies), after `onPasting`. They become the selection, and a step of the history.
   */
  private pasteCopies(source: { nodes: readonly DiagramNode[]; edges: readonly DiagramEdge[] }, byUser: boolean): boolean {
    const text = JSON.stringify({ nodes: source.nodes, edges: source.edges });
    const data = JSON.parse(text) as { nodes: N[]; edges: E[] };
    if (!data.nodes.length) return false;
    // By their text: the browser's clipboard gives the same copies as new objects at each paste.
    this.pastes = this.pastes.of === text ? { of: text, count: this.pastes.count + 1 } : { of: text, count: 1 };
    const away = (this.gridSize > 0 ? this.gridSize : 10) * 2 * this.pastes.count;
    const nodeIds = new Set(this.nodes.map((n) => n.id));
    const renamed = new Map<string, string>();
    for (const node of data.nodes) {
      const id = freeId(node.id, nodeIds);
      renamed.set(node.id, id);
      node.id = id;
    }
    // A copy stays in the copy of its group, else in the group of the original; a copy whose group is gone lies on the surface.
    for (const node of data.nodes) {
      if (node.parent !== undefined && renamed.has(node.parent)) node.parent = renamed.get(node.parent);
      else if (node.parent !== undefined && !this.views.has(node.parent)) delete node.parent;
      node.x += away;
      node.y += away;
    }
    const edgeIds = new Set(this.edges.map((e) => e.id));
    const edges = data.edges.filter((e) => renamed.has(e.source) && renamed.has(e.target));
    for (const edge of edges) {
      edge.id = freeId(edge.id, edgeIds);
      edge.source = renamed.get(edge.source)!;
      edge.target = renamed.get(edge.target)!;
      // Its points stand as far away as its nodes.
      if (edge.points) edge.points = edge.points.map((p) => ({ x: p.x + away, y: p.y + away }));
    }
    const ids = data.nodes.map((n) => n.id);
    const args = { nodes: data.nodes, edges, cancel: false };
    this.pastingEmitter.fire(args);
    if (args.cancel) return false;
    // A copy the app gave an id of its own: what names it goes with it, unless the app wrote that too.
    const own = new Map(data.nodes.map((n, i) => [ids[i], n.id]));
    for (const node of data.nodes) if (node.parent !== undefined) node.parent = own.get(node.parent) ?? node.parent;
    for (const edge of edges) {
      edge.source = own.get(edge.source) ?? edge.source;
      edge.target = own.get(edge.target) ?? edge.target;
    }
    this.putBack(
      data.nodes.map((item) => ({ item, at: Infinity })),
      edges.map((item) => ({ item, at: Infinity })),
    );
    this.choose(
      data.nodes.map((n) => n.id),
      [],
      byUser,
    );
    this.addStep({
      undo: () => this.takeOut(data.nodes, edges),
      redo: () =>
        this.putBack(
          data.nodes.map((item) => ({ item, at: Infinity })),
          edges.map((item) => ({ item, at: Infinity })),
        ),
      change: { kind: 'paste', nodes: data.nodes, edges },
    });
    this.announce(uiLocale.text('diagramPasted', { count: data.nodes.length }));
    this.pastedEmitter.fire({ nodes: data.nodes, edges });
    return true;
  }

  // Keys, commands and the screen reader.

  /** Says something to a screen reader; the same words twice are said twice. */
  private announce(words: string): void {
    const now = this.live.element.textContent === words ? `${words} ` : words;
    text(this.live, now);
  }

  /** Puts the keys on a node (or none): it shows it, and a screen reader hears it with `say`. */
  private setActive(id: string | null, say: boolean): void {
    const view = id ? this.views.get(id) : undefined;
    if (this.active !== id) {
      if (this.active) this.views.get(this.active)?.markActive(false);
      this.active = view ? id : null;
      view?.markActive(true);
      put(this, 'aria-activedescendant', view?.elementId ?? null);
    }
    if (view && say) this.announce(uiLocale.text('diagramNodeIs', { name: view.name, count: this.links.countAt(view.node.id) }));
  }

  /**
   * The node nearest the active one in the way of an arrow key, its middle within 45 degrees of that way: the farther to
   * the side, the farther it counts.
   */
  private nodeToward(key: string): DiagramNodeView<N> | null {
    const from = this.active ? this.views.get(this.active) : undefined;
    if (!from?.isSized) return null;
    const way = { ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 }, ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 } }[key];
    if (!way) return null;
    const a = from.rect;
    const ax = a.x + a.width / 2;
    const ay = a.y + a.height / 2;
    let best: DiagramNodeView<N> | null = null;
    let score = Infinity;
    for (const view of this.views.values()) {
      if (view === from || !view.isSized) continue;
      const r = view.rect;
      const dx = r.x + r.width / 2 - ax;
      const dy = r.y + r.height / 2 - ay;
      const along = dx * way.x + dy * way.y;
      const side = Math.abs(dx * way.y - dy * way.x);
      if (along <= 0 || side > along) continue;
      const s = along + 2 * side;
      if (s < score) {
        score = s;
        best = view;
      }
    }
    return best;
  }

  /** Moves the keys to a node, selects it and brings it into view. */
  private keysTo(view: DiagramNodeView<N>): void {
    this.choose([view.node.id], [], true);
    this.setActive(view.node.id, true);
    this.reveal(view);
  }

  /** Brings a node into view; from the sketch of a far view, at its actual size. */
  private reveal(view: DiagramNodeView<N>): void {
    if (this.far) this.centerOn(view.node.id, { animate: true, zoom: 1 });
    else if (!this.shows(view.rect)) this.centerOn(view.node.id, { animate: true });
  }

  /** Whether a rectangle of the diagram lies wholly in view. */
  private shows(r: DiagramRect): boolean {
    const v = this.viewport;
    const left = r.x * v.zoom + v.x;
    const top = r.y * v.zoom + v.y;
    return left >= 0 && top >= 0 && left + r.width * v.zoom <= this.room.width && top + r.height * v.zoom <= this.room.height;
  }

  /** The connections at a node the keys go through: those drawn there that may be selected, clockwise from the top. */
  private linesOf(home: DiagramNodeView<N>): DiagramEdgeView<E>[] {
    return this.selectable ? this.links.linesAt(home).filter((line) => line.edge.selectable !== false) : [];
  }

  /** The connection the keys are on: the only thing selected, drawn at the node under the keys. */
  private lineUnderKeys(): DiagramEdgeView<E> | null {
    if (!this.active || this.chosen.nodes.size || this.chosen.edges.size !== 1) return null;
    const home = this.views.get(this.active);
    const line = this.links.lineOf([...this.chosen.edges][0]);
    if (!home || !line?.ends) return null;
    return this.shownView(line.edge.source) === home || this.shownView(line.edge.target) === home ? line : null;
  }

  /** `]` and `[`: selects the next or the previous connection of the node under the keys, says it and brings it into view. */
  private walkLines(step: number): boolean {
    const home = this.active ? this.views.get(this.active) : undefined;
    if (!home?.isSized) return false;
    const lines = this.linesOf(home);
    if (!lines.length) {
      this.setActive(home.node.id, true);
      return true;
    }
    const now = this.lineUnderKeys();
    const at = now ? lines.indexOf(now) : -1;
    const line = lines[at < 0 ? (step > 0 ? 0 : lines.length - 1) : (at + step + lines.length) % lines.length];
    this.setKeyBend(null);
    this.choose([], [line.edge.id], true);
    this.sayLine(line, home);
    this.revealLine(line, home);
    return true;
  }

  /** Says a connection of the node under the keys: its label, its two nodes and where it stands among the node's connections. */
  private sayLine(line: DiagramEdgeView<E>, home: DiagramNodeView<N>): void {
    const lines = this.linesOf(home);
    const edge = line.edge;
    const words = {
      label: edge.label,
      source: this.views.get(edge.source)?.name ?? edge.source,
      target: this.views.get(edge.target)?.name ?? edge.target,
      index: lines.indexOf(line) + 1,
      count: lines.length,
    };
    this.announce(uiLocale.text(edge.label ? 'diagramEdgeLabelIs' : 'diagramEdgeIs', words));
  }

  /**
   * Brings a connection into view when its ends are out of view and it fits in the view; from the sketch of a far view,
   * the node under the keys at its actual size.
   */
  private revealLine(line: DiagramEdgeView<E>, home: DiagramNodeView<N>): void {
    if (this.far) {
      this.centerOn(home.node.id, { animate: true, zoom: 1 });
      return;
    }
    const ends = line.ends!;
    const x = Math.min(ends.source.x, ends.target.x);
    const y = Math.min(ends.source.y, ends.target.y);
    const span = { x, y, width: Math.abs(ends.source.x - ends.target.x), height: Math.abs(ends.source.y - ends.target.y) };
    const zoom = this.viewport.zoom;
    if (this.shows(span) || span.width * zoom > this.room.width || span.height * zoom > this.room.height) return;
    this.centerOn({ x: x + span.width / 2, y: y + span.height / 2 }, { animate: true });
  }

  /**
   * Enter on a connection of the node under the keys: takes its other end, which the arrows aim at a node and Enter
   * moves there; the end at the node under the keys stays.
   */
  private startKeyMove(line: DiagramEdgeView<E>): boolean {
    if (!this.connectable || !this.changeable || line.edge.reconnectable === false) {
      this.announce(uiLocale.strings.diagramEndsFixed);
      return true;
    }
    const home = this.views.get(this.active!)!;
    const edge = line.edge;
    const end: DiagramEdgeEnd = this.shownView(edge.target) === home && this.shownView(edge.source) !== home ? 'source' : 'target';
    const from = this.shownView(edge[end]);
    if (!from) return false;
    this.setKeyBend(null);
    this.keyMove = { edge: edge.id, end, home: home.node.id };
    line.markMoving(true);
    mark(this, 'data-connecting', true);
    this.setActive(from.node.id, false);
    this.announce(uiLocale.text('diagramMoveEnd', { name: from.name }));
    return true;
  }

  /** The keys while an end of a connection is moved with them: the arrows aim it at a node, Enter moves it, Escape and Tab drop it. */
  private moveKey(e: KeyboardEvent): boolean {
    const move = this.keyMove!;
    const line = this.links.lineOf(move.edge);
    const home = this.views.get(move.home);
    if (!line || !home) {
      this.stopKeyMove();
      return false;
    }
    const back = () => {
      this.stopKeyMove();
      this.setActive(home.node.id, false);
    };
    if (e.key === 'Escape' || e.key === 'Tab') {
      back();
      if (e.key === 'Tab') return false;
      this.sayLine(line, home);
      return true;
    }
    const at = this.shownView(line.edge[move.end]);
    if (e.key.startsWith('Arrow') && !e.shiftKey) {
      const next = this.nodeToward(e.key);
      if (!next) return true;
      this.setActive(next.node.id, false);
      this.reveal(next);
      if (next === at) this.announce(next.name);
      else this.announce(uiLocale.text(this.links.movedEnd(line, move.end, next) ? 'diagramConnectTo' : 'diagramConnectRefused', { name: next.name }));
      return true;
    }
    if (e.key === 'Enter') {
      const to = this.active ? this.views.get(this.active) : undefined;
      if (!to || to === at) {
        back();
        this.sayLine(line, home);
        return true;
      }
      const connection = this.links.movedEnd(line, move.end, to);
      if (!connection) {
        this.announce(uiLocale.text('diagramConnectRefused', { name: to.name }));
        return true;
      }
      back();
      this.links.reconnect(line, move.end, connection);
      return true;
    }
    return false;
  }

  private stopKeyMove(): void {
    if (!this.keyMove) return;
    this.links.lineOf(this.keyMove.edge)?.markMoving(false);
    this.keyMove = null;
    mark(this, 'data-connecting', false);
  }

  /** The line whose points the keys go through: the only thing selected. */
  private lineChosen(): DiagramEdgeView<E> | null {
    if (this.chosen.nodes.size || this.chosen.edges.size !== 1) return null;
    const line = this.links.lineOf([...this.chosen.edges][0]);
    return line?.ends ? line : null;
  }

  /** Whether the user may move the points of a line, as the handles on it allow. */
  private reshapable(line: DiagramEdgeView<E>): boolean {
    return this.changeable && this.connectable && line.edge.reconnectable !== false;
  }

  /** Where the places of a line the keys go through stand (see `DiagramBends.places`); none on a line that may not be reshaped. */
  private placesOf(line: DiagramEdgeView<E>): DiagramPoint[] {
    return this.reshapable(line) ? this.links.bends.places(line) : [];
  }

  /** The place of the selected line the keys are on, with the line, while it is still there. */
  private bendUnderKeys(): { line: DiagramEdgeView<E>; index: number } | null {
    const key = this.keyBend;
    const line = key ? this.lineChosen() : null;
    if (!key || !line || line.edge.id !== key.edge || key.index >= this.placesOf(line).length) return null;
    return { line, index: key.index };
  }

  /** Puts the keys on a place of a line, which shows it; with no line, on none. */
  private setKeyBend(line: DiagramEdgeView<E> | null, index = -1): void {
    if (!line && !this.keyBend) return;
    this.keyBend = line ? { edge: line.edge.id, index } : null;
    this.links.bends.showKey(line, index);
  }

  /** `.` and `,`: puts the keys on the next or the previous place of the selected line, says it and brings it into view. */
  private walkBends(step: number): boolean {
    const line = this.lineChosen();
    if (!line) return false;
    const places = this.placesOf(line);
    if (!places.length) {
      this.announce(uiLocale.strings.diagramNoPoints);
      return true;
    }
    const now = this.bendUnderKeys();
    const index = now ? (now.index + step + places.length) % places.length : step > 0 ? 0 : places.length - 1;
    this.setKeyBend(line, index);
    this.announce(uiLocale.text(turnsSquare(line.shape) ? 'diagramSegmentIs' : 'diagramPointIs', { index: index + 1, count: places.length }));
    const at = places[index];
    if (this.far) this.centerOn(at, { animate: true, zoom: 1 });
    else if (!this.shows({ x: at.x, y: at.y, width: 0, height: 0 })) this.centerOn(at, { animate: true });
    return true;
  }

  /** Ctrl and an arrow on a place of the selected line moves it, a run of a right-angled line only sideways. */
  private nudgeBend(dx: number, dy: number): boolean {
    const at = this.bendUnderKeys();
    if (!at) return false;
    this.links.bends.nudge(at.line, at.index, dx, dy);
    return true;
  }

  /** Insert: adds a point to the selected line after the one the keys are on, halfway along the run there, and puts the keys on it. */
  private addBend(): boolean {
    const line = this.lineChosen();
    if (!line || !this.reshapable(line)) return false;
    const index = this.links.bends.add(line, this.bendUnderKeys()?.index ?? -1);
    if (index < 0) return false;
    this.setKeyBend(line, index);
    this.announce(uiLocale.text('diagramPointAdded', { index: index + 1, count: line.edge.points?.length ?? 0 }));
    return true;
  }

  /**
   * Delete on a place of the selected line: takes the point away, the keys going to the one before it, or gives a
   * right-angled line back to its own way. Returns whether the keys were on a place, so that the line stays.
   */
  private dropBend(): boolean {
    const at = this.bendUnderKeys();
    if (!at) return false;
    const { line, index } = at;
    if (!this.links.bends.remove(line, index)) return true;
    const left = line.edge.points?.length ?? 0;
    if (turnsSquare(line.shape) || !left) this.setKeyBend(null);
    else this.setKeyBend(line, Math.max(index - 1, 0));
    if (!turnsSquare(line.shape)) this.announce(uiLocale.text('diagramPointRemoved', { count: left }));
    return true;
  }

  /**
   * Whether focus is in a text field of a node, whose keys are its own. Read through `typing`, so that the menus and
   * toolbars follow it, and checked again, as a field taken off the page while it had focus tells nothing.
   */
  private typingInNode(): boolean {
    return this.commandState.typing && holdsFocus(this.nodeLayer) && focusInTextField();
  }

  /** Adds the diagram's commands, held to its command scope, in place of those added before. */
  private addCommands(): void {
    for (const stop of this.commandStops.splice(0)) stop();
    const scope = this.commandScope ?? this;
    for (const command of this.commandList(scope)) this.commandStops.push(commands.add(command));
  }

  /** The commands of the diagram, held to `scope`: their keys work while focus is inside it, and its menus and toolbars run them. */
  private commandList(scope: ComponentBase): Command[] {
    const s = this.commandState;
    const changes = () => !this.readOnly;
    const make = (key: string, words: keyof UiStrings, run: () => unknown, enabled?: () => boolean, shortcut?: string | string[]): Command => ({
      key,
      text: () => uiLocale.strings[words],
      category: () => uiLocale.strings.diagramCommands,
      scope,
      run: () => void run(),
      enabled: () => !this.typingInNode() && (!enabled || enabled()),
      shortcut,
    });
    return [
      make('undo', 'diagramUndo', () => this.undo(), () => s.canUndo && changes(), 'Mod+Z'),
      make('redo', 'diagramRedo', () => this.redo(), () => s.canRedo && changes(), ['Mod+Shift+Z', 'Mod+Y']),
      make('cut', 'diagramCut', () => this.cut(), () => s.nodesSelected > 0 && this.deletable && changes()),
      make('copy', 'diagramCopy', () => this.copy(), () => s.nodesSelected > 0),
      make('paste', 'diagramPaste', () => this.paste(), () => clipboardState.filled && changes()),
      make('duplicate', 'diagramDuplicate', () => this.duplicate(), () => s.nodesSelected > 0 && changes(), 'Mod+D'),
      // On a point of a line the keys are on, it takes the point away and the line stays.
      make('delete', 'diagramDelete', () => this.dropBend() || this.deleteChosen(true), () => changes() && ((s.selected && this.deletable) || !!this.bendUnderKeys()), ['Delete', 'Backspace']),
      make('selectAll', 'diagramSelectAll', () => this.chooseAll(), () => this.selectable, 'Mod+A'),
      make(
        'rename',
        'diagramRename',
        () => {
          const view = this.renameTarget();
          if (view) this.startEditing(view, true);
        },
        () => this.textEditable && changes() && (s.nodesSelected === 1 || !!this.active),
        'F2',
      ),
      make('zoomIn', 'diagramZoomIn', () => this.zoomIn({ animate: true }), () => this.zoomable),
      make('zoomOut', 'diagramZoomOut', () => this.zoomOut({ animate: true }), () => this.zoomable),
      make('zoomToFit', 'diagramFit', () => this.fit({ animate: true })),
      make('layout', 'diagramLayout', () => this.layout({ animate: true, ...this.layoutOptions }), () => this.draggable && changes()),
      make('alignLeft', 'diagramAlignLeft', () => this.align('left'), () => s.nodesSelected > 1 && changes()),
      make('alignCenter', 'diagramAlignCenter', () => this.align('center'), () => s.nodesSelected > 1 && changes()),
      make('alignRight', 'diagramAlignRight', () => this.align('right'), () => s.nodesSelected > 1 && changes()),
      make('alignTop', 'diagramAlignTop', () => this.align('top'), () => s.nodesSelected > 1 && changes()),
      make('alignMiddle', 'diagramAlignMiddle', () => this.align('middle'), () => s.nodesSelected > 1 && changes()),
      make('alignBottom', 'diagramAlignBottom', () => this.align('bottom'), () => s.nodesSelected > 1 && changes()),
    ];
  }

  /**
   * Enter: with no node under the keys, puts them on the node nearest the middle of the view; on a node, starts a
   * connection from it, which the arrows aim and Enter makes; on a connection of the node, takes its other end to move
   * it. Returns whether it did anything.
   */
  private enterKey(): boolean {
    if (!this.active) {
      const middle = this.toDiagram(this.toClientOfSurface(this.middle()));
      let best: DiagramNodeView<N> | null = null;
      let nearest = Infinity;
      for (const view of this.views.values()) {
        if (!view.isSized) continue;
        const r = view.rect;
        const d = Math.hypot(r.x + r.width / 2 - middle.x, r.y + r.height / 2 - middle.y);
        if (d < nearest) {
          nearest = d;
          best = view;
        }
      }
      if (best) this.keysTo(best);
      return !!best;
    }
    const line = this.lineUnderKeys();
    if (line) return this.startKeyMove(line);
    const from = this.views.get(this.active);
    if (!from || !this.connectable || !this.changeable || from.node.connectable === false) return false;
    this.connectingFrom = from.node.id;
    mark(this, 'data-connecting', true);
    this.announce(uiLocale.text('diagramConnectFrom', { name: from.name }));
    return true;
  }

  /**
   * The keys while a connection is made with them: the arrows aim it at a node and bring it into view, Enter makes it
   * on the ports that allow it (a node not allowed is said, and the aim goes on), Escape and Tab drop it.
   */
  private connectKey(e: KeyboardEvent): boolean {
    const from = this.views.get(this.connectingFrom!);
    if (!from) {
      this.stopKeyConnect();
      return false;
    }
    if (e.key === 'Escape' || e.key === 'Tab') {
      this.stopKeyConnect();
      return e.key === 'Escape';
    }
    if (e.key.startsWith('Arrow') && !e.shiftKey) {
      const next = this.nodeToward(e.key);
      if (!next) return true;
      this.setActive(next.node.id, false);
      this.reveal(next);
      const allowed = next !== from && !!this.links.connectionBetween(from, next);
      this.announce(uiLocale.text(allowed ? 'diagramConnectTo' : 'diagramConnectRefused', { name: next.name }));
      return true;
    }
    if (e.key === 'Enter') {
      const to = this.active ? this.views.get(this.active) : undefined;
      if (!to || to === from) {
        this.stopKeyConnect();
        return true;
      }
      const connection = this.links.connectionBetween(from, to);
      if (!connection) {
        this.announce(uiLocale.text('diagramConnectRefused', { name: to.name }));
        return true;
      }
      this.stopKeyConnect();
      this.links.connect(connection, true);
      return true;
    }
    return false;
  }

  private stopKeyConnect(): void {
    if (!this.connectingFrom) return;
    this.connectingFrom = null;
    mark(this, 'data-connecting', false);
  }

  /** The point of the page where a point of the surface is. */
  private toClientOfSurface(point: DiagramPoint): DiagramPoint {
    const origin = this.origin();
    return { x: origin.x + point.x, y: origin.y + point.y };
  }

  /** Selects every node and connection that may be selected, as the user's choice. */
  private chooseAll(): void {
    if (!this.selectable) return;
    this.choose(
      this.nodes.filter((n) => n.selectable !== false).map((n) => n.id),
      this.edges.filter((e) => e.selectable !== false).map((e) => e.id),
      true,
    );
  }

  // Drawing.

  /** Matches the nodes to their parts by `id`: a new node gets a part, a node gone loses it, the rest write what changed. */
  private nodesChanged(): void {
    const shown: DiagramNodeView<N>[] = [];
    const seen = new Set<string>();
    this.lazy = this.nodes.length > this.detailLimit;
    for (const node of this.nodes) {
      if (node?.id == null || seen.has(node.id)) {
        errorHandler.reportSuppressed('Diagram', new Error(`Every node needs an id of its own; this one is left out: ${JSON.stringify(node?.id)}`));
        continue;
      }
      seen.add(node.id);
      let view = this.views.get(node.id);
      if (!view) {
        view = new DiagramNodeView<N>(node, this.nodeHost);
        this.views.set(node.id, view);
        // A diagram of few nodes makes every one at once; a large one, those that come into view.
        if (this.lazy) view.live = false;
        else view.enter();
      } else {
        view.node = node;
        view.draw();
      }
      view.markMovable(this.canMove(view));
      shown.push(view);
    }
    for (const [id, view] of this.views) {
      if (seen.has(id)) continue;
      if (this.editing?.view === view) this.stopEditing(false);
      this.views.delete(id);
      removePart(view.part);
    }
    this.shown = shown;
    this.arrange();
    this.choose(this.chosen.nodes, this.chosen.edges, false);
    this.layoutIfReady();
    this.fitIfReady();
  }

  /** The kinds changed: each node draws the content of its kind, and the groups may be others. */
  private kindsChanged(): void {
    for (const view of this.shown) view.draw();
    this.arrange();
  }

  /** Lays the parts of the nodes over one another, hides those in a collapsed group, and draws the connections again. */
  private arrange(): void {
    // Groups lie under what they hold, and under the nodes of the surface; the order of `nodes` holds within each.
    const rank = (v: DiagramNodeView<N>) => this.depthOf(v.node) * 2 + (v.isGroup ? 0 : 1);
    const ordered = this.shown.map((view, at) => ({ view, at, rank: rank(view) })).sort((a, b) => a.rank - b.rank || a.at - b.at);
    this.ordered = ordered.map((o) => o.view);
    this.orderParts();
    for (const view of this.shown) view.markHidden(this.isInCollapsed(view.node));
    this.links.nodesChanged();
  }

  /** Puts the parts of the nodes on the page in the order they lie; a node not made yet has none there. */
  private orderParts(): void {
    const parts: Component<HTMLDivElement>[] = [];
    for (const view of this.ordered) if (view.entered) parts.push(view.part);
    orderControls(this.nodeLayer, parts);
  }

  /** The size a node not laid out yet is likely to have in a large diagram: as large as the nodes of its kind laid out so far. */
  private estimate(view: DiagramNodeView<N>): Size {
    if (!this.lazy) return { width: 0, height: 0 };
    const known = this.kindSizes.get(view.node.kind ?? '');
    if (known) return { width: known.width / known.count, height: known.height / known.count };
    const min = view.minSize;
    return { width: Math.max(LIKELY_SIZE.width, min.width), height: Math.max(LIKELY_SIZE.height, min.height) };
  }

  /** Counts a node laid out for the first time into the sizes of its kind. */
  private noteSize(view: DiagramNodeView<N>): void {
    if (this.counted.has(view) || view.size.width <= 0) return;
    this.counted.add(view);
    const key = view.node.kind ?? '';
    const known = this.kindSizes.get(key) ?? { width: 0, height: 0, count: 0 };
    known.width += view.size.width;
    known.height += view.size.height;
    known.count++;
    this.kindSizes.set(key, known);
  }

  /**
   * What is on the page. A diagram of few nodes keeps every node and line there. A large one keeps the nodes and lines in
   * view and near it: a node coming into view for the first time is made then, those far out of it leave the page and
   * are kept for when they come back. With more nodes in view than `detailLimit`, a sketch of them all stands instead.
   */
  private cull(): void {
    const { width, height } = this.room;
    if (!this.lazy || !width || !height) {
      this.setFar(false);
      if (!this.culled) return;
      this.culled = false;
      for (const view of this.shown) {
        view.enter();
        if (!view.live) view.setLive(true);
      }
      this.orderParts();
      this.links.cull(null, null);
      return;
    }
    this.culled = true;
    const area = this.visibleArea;
    let inView = 0;
    for (const view of this.shown) if (!view.hidden && overlaps(view.rect, area)) inView++;
    const limit = this.detailLimit;
    this.setFar(!this.measuringAll && (this.far ? inView > limit * 0.8 : inView > limit));
    if (this.far) {
      this.drawOverview();
      return;
    }
    const margin = Math.max(area.width, area.height) * NEAR;
    const inner = grown(area, margin);
    const outer = grown(area, margin * 2);
    const inArea: DiagramNodeView<N>[] = [];
    const nearArea: DiagramNodeView<N>[] = [];
    for (const view of this.shown) {
      if (view.hidden) continue;
      const r = view.rect;
      const live = this.measuringAll || view.node.id === this.active || overlaps(r, inner) || (view.live && view.entered && overlaps(r, outer));
      if (!view.entered) {
        view.live = false;
        if (live) (overlaps(r, area) ? inArea : nearArea).push(view);
      } else if (view.live !== live) view.setLive(live);
    }
    const made = [...inArea, ...nearArea].slice(0, MOST_MADE);
    for (const view of made) {
      view.enter();
      view.setLive(true);
    }
    if (made.length) this.orderParts();
    if (inArea.length + nearArea.length > made.length) this.askDraw();
    this.links.cull(inner, outer);
  }

  /** Shows the sketch of a far view in place of the nodes and lines, or takes it away. */
  private setFar(on: boolean): void {
    if (this.far === on) return;
    this.far = on;
    this.overviewDirty = true;
    mark(this, 'data-far', on);
  }

  private drawOverview(): void {
    if (!this.overviewDirty) return;
    this.overviewDirty = false;
    const nodes = this.ordered.filter((v) => v.isSized).map((v) => ({ rect: v.rect, group: v.isGroup, selected: this.chosen.nodes.has(v.node.id) }));
    this.overview.draw(nodes, this.links.sketches());
  }

  /**
   * Puts every node and line on the page for an image of a large diagram, and lays out at once the nodes not laid out
   * yet, their lines drawn again with their sizes; the next frame takes off again what is out of view.
   */
  private showAll(): void {
    this.setFar(false);
    this.culled = true;
    const fresh: DiagramNodeView<N>[] = [];
    for (const view of this.shown) {
      if (view.hidden) continue;
      if (!view.entered) {
        view.enter();
        fresh.push(view);
      }
      if (!view.live) view.setLive(true);
    }
    this.orderParts();
    this.links.cull(null, null);
    if (fresh.length) {
      const zoom = this.viewport.zoom;
      const read = () => fresh.map((view) => rectOf(view.part)).map((r) => ({ width: r.width / zoom, height: r.height / zoom }));
      let sizes: Size[] | null = null;
      const stop = measure(this, read, (value) => (sizes = value));
      measureNow(this);
      stop();
      (sizes ?? read()).forEach((size, k) => {
        if (!size.width) return;
        fresh[k].size = size;
        this.noteSize(fresh[k]);
        this.links.nodeChanged(fresh[k].node.id);
      });
    }
    if (this.look) this.links.draw(this.look.line, this.look.reach);
    this.askDraw();
  }

  /** The kind of a node: the app's, a built-in one, or the node of a text. */
  private kindOf(node: N): DiagramNodeKind<N> {
    const name = node.kind;
    if (!name) return this.plainKind;
    return this.kinds[name] ?? this.builtIn[name] ?? this.plainKind;
  }

  /** How many groups a node is in. */
  private depthOf(node: N): number {
    let depth = 0;
    for (let parent = this.views.get(node.parent ?? ''); parent && depth < 64; parent = this.views.get(parent.node.parent ?? '')) depth++;
    return depth;
  }

  /** Whether a group above the node is collapsed. */
  private isInCollapsed(node: N): boolean {
    for (let parent = this.views.get(node.parent ?? ''), n = 0; parent && n < 64; parent = this.views.get(parent.node.parent ?? ''), n++) {
      if (parent.isGroup && parent.node.collapsed) return true;
    }
    return false;
  }

  /** The part a connection to a node is drawn to: the node, or the outermost collapsed group it is hidden in. */
  private shownView(id: string): DiagramNodeView<N> | undefined {
    let view = this.views.get(id);
    let shown = view;
    for (let n = 0; view && n < 64; view = this.views.get(view.node.parent ?? ''), n++) {
      if (view.node.id !== id && view.isGroup && view.node.collapsed) shown = view;
    }
    return shown;
  }

  /** The nodes inside a group, at every depth, in the order of `nodes`. */
  private descendantsOf(id: string): DiagramNodeView<N>[] {
    const found: DiagramNodeView<N>[] = [];
    const ids = new Set([id]);
    // Several rounds: a node may come before its group in `nodes`.
    for (let grew = true; grew;) {
      grew = false;
      for (const view of this.views.values()) {
        const parent = view.node.parent;
        if (parent !== undefined && ids.has(parent) && !ids.has(view.node.id)) {
          ids.add(view.node.id);
          found.push(view);
          grew = true;
        }
      }
    }
    return found;
  }

  /** The innermost group a dragged node is over (its middle inside the group), that is not dragged with it; `null` for none. */
  private groupUnder(view: DiagramNodeView<N>, moving: ReadonlySet<DiagramNodeView<N>>): DiagramNodeView<N> | null {
    const r = view.rect;
    const x = r.x + r.width / 2;
    const y = r.y + r.height / 2;
    let best: DiagramNodeView<N> | null = null;
    for (const group of this.views.values()) {
      if (!group.isGroup || group.hidden || moving.has(group) || group.node.collapsed || !group.isSized) continue;
      const g = group.rect;
      if (x < g.x || x > g.x + g.width || y < g.y || y > g.y + g.height) continue;
      if (!best || this.depthOf(group.node) > this.depthOf(best.node)) best = group;
    }
    return best;
  }

  /** Resizes the node under the keys by `dw`, `dh`, as the user's resize with the keys; no smaller than its kind allows. */
  private resizeActive(dw: number, dh: number): boolean {
    const view = this.active ? this.views.get(this.active) : undefined;
    if (!view?.isSized || !this.canMove(view) || !view.isResizable) return false;
    const from = view.rect;
    const min = view.minSize;
    const to = { x: from.x, y: from.y, width: Math.max(min.width, from.width + dw), height: Math.max(min.height, from.height + dh) };
    if (to.width === from.width && to.height === from.height) return true;
    if (!this.startResizing(view.node)) return false;
    const given = { width: view.node.width, height: view.node.height };
    view.node.width = to.width;
    view.node.height = to.height;
    view.drawSize();
    this.links.nodeChanged(view.node.id);
    this.resizedNode(view.node, from, to, given);
    return true;
  }

  /** Asks `onNodeResizing` before the user resizes a node; `false` when it cancels. */
  private startResizing(node: N): boolean {
    const args = { node, cancel: false };
    this.nodeResizingEmitter.fire(args);
    return !args.cancel;
  }

  /** The user resized a node: a step of the history (an undo gives back the size it gave, or none), said, and told. */
  private resizedNode(node: N, from: DiagramRect, to: DiagramRect, given: DiagramNodeSize): void {
    const set = (r: DiagramRect, size: DiagramNodeSize) => {
      node.x = r.x;
      node.y = r.y;
      giveSize(node, size);
      this.views.get(node.id)?.draw();
      this.links.nodeChanged(node.id);
    };
    this.addStep({
      undo: () => set(from, given),
      redo: () => set(to, to),
      change: { kind: 'resize', nodes: [node], edges: [] },
    });
    const view = this.views.get(node.id);
    if (view) this.announce(uiLocale.text('diagramResized', { name: view.name, width: Math.round(to.width), height: Math.round(to.height) }));
    this.nodeResizedEmitter.fire({ node, from, to });
  }

  /**
   * Collapses a node to its header or opens it: a group, whose nodes leave the surface or come back and whose
   * connections end at it meanwhile, or a node of a kind that collapses, such as a table. Returns whether it changed.
   */
  setCollapsed(id: string, collapsed: boolean): boolean {
    return this.collapse(id, collapsed, false);
  }

  private collapse(id: string, collapsed: boolean, byUser: boolean): boolean {
    const view = this.views.get(id);
    if (!view?.isCollapsible || !!view.node.collapsed === collapsed || (byUser && !this.changeable)) return false;
    const toggle = (on: boolean) => {
      view.node.collapsed = on;
      view.draw();
      this.arrange();
      // A node hidden in the group leaves the selection.
      this.choose(this.chosen.nodes, this.chosen.edges, false);
    };
    toggle(collapsed);
    this.addStep({ undo: () => toggle(!collapsed), redo: () => toggle(collapsed), change: { kind: 'collapse', nodes: [view.node], edges: [] } });
    this.nodeToggledEmitter.fire({ node: view.node, collapsed, byUser });
    return true;
  }

  /**
   * Ticks or clears the box of a column of a table that shows one (`checkable`), as the user does: a step of the
   * history, which `onColumnChecked` tells. Returns whether it changed.
   */
  setColumnChecked(id: string, column: string, checked: boolean): boolean {
    return this.checkColumn(id, column, checked, false);
  }

  private checkColumn(id: string, name: string, checked: boolean, byUser: boolean): boolean {
    const view = this.views.get(id);
    const column = view ? ((view.node as unknown as Partial<DiagramTableNode>).columns ?? []).find((c) => c.name === name) : undefined;
    if (!view || !column || !!column.checked === checked) return false;
    // Refused, the box shows the column as it is again.
    if (byUser && !this.changeable) {
      view.draw();
      return false;
    }
    const tick = (on: boolean) => {
      if (on) column.checked = true;
      else delete column.checked;
      view.draw();
    };
    tick(checked);
    this.addStep({ undo: () => tick(!checked), redo: () => tick(checked), change: { kind: 'edit', nodes: [view.node], edges: [] } });
    this.columnCheckedEmitter.fire({ node: view.node, column, checked, byUser });
    return true;
  }

  /**
   * Shows what a node is doing as a run goes through it (`null` takes the status away): the mark in its corner and its
   * frame, and a screen reader hears it with the node's name. Not a step of the history: the node's `status` and
   * `statusText` are written, and saved with it unless the app leaves them out. Returns whether it changed.
   */
  setNodeStatus(id: string, status: DiagramNodeStatus | null, text?: string): boolean {
    const view = this.views.get(id);
    if (!view) return false;
    const node = view.node;
    if ((node.status ?? null) === status && (node.statusText || undefined) === (status ? text || undefined : undefined)) return false;
    if (status) node.status = status;
    else delete node.status;
    if (status && text) node.statusText = text;
    else delete node.statusText;
    view.draw();
    if (status) this.announce(uiLocale.text('diagramStatusSaid', { name: view.name, status: statusWords(status, node.statusText) }));
    return true;
  }

  /**
   * Shows what a connection is doing as a run goes along it (`null` takes the status away): the look's color of the
   * status on its line and its marks, unless it has a `color` of its own, a line that moves while it runs, and the
   * status in the line's tip; a screen reader hears it with the connection's two nodes. Not a step of the history: the
   * connection's `status` and `statusText` are written, and saved with it unless the app leaves them out. Returns
   * whether it changed.
   */
  setEdgeStatus(id: string, status: DiagramNodeStatus | null, text?: string): boolean {
    const line = this.links.lineOf(id);
    if (!line) return false;
    const edge = line.edge;
    if ((edge.status ?? null) === status && (edge.statusText || undefined) === (status ? text || undefined : undefined)) return false;
    if (status) edge.status = status;
    else delete edge.status;
    if (status && text) edge.statusText = text;
    else delete edge.statusText;
    line.drawState();
    if (status) this.announce(uiLocale.text('diagramStatusSaid', { name: this.edgeName(edge), status: statusWords(status, edge.statusText) }));
    return true;
  }

  /**
   * Edits a node's text in place, as a double click on it does with `textEditable`: an editor opens over the text, and
   * Enter or leaving it writes the new text as a step of the history, Escape keeps the old one. The node is selected
   * and brought into view. Returns whether the editor opened: not in a read-only diagram, not for a node off the page
   * (out of view in a large diagram, or in a collapsed group), and not when `onTextEditing` cancels.
   */
  editText(id: string): boolean {
    const view = this.views.get(id);
    return !!view && this.startEditing(view, false);
  }

  /**
   * The connections of a node: those that end at it (`direction: 'in'`), start at it (`'out'`) or either, at one of its
   * ports or any. Read in a getter, it follows the connections as they are drawn, taken away and moved.
   */
  edgesOf(id: string, options: DiagramLinksOptions = {}): E[] {
    void this.linksRead.value;
    const way = options.direction ?? 'both';
    const port = options.port;
    return this.edges.filter(
      (edge) =>
        (way !== 'in' && edge.source === id && (port === undefined || edge.sourcePort === port)) ||
        (way !== 'out' && edge.target === id && (port === undefined || edge.targetPort === port)),
    );
  }

  /**
   * The nodes at the other ends of a node's connections, each once, in the order of the connections: those it comes from
   * (`direction: 'in'`), those it goes to (`'out'`), or either. Read in a getter, it follows them.
   */
  nodesOf(id: string, options: DiagramLinksOptions = {}): N[] {
    const way = options.direction ?? 'both';
    const found: N[] = [];
    const seen = new Set<string>();
    void this.nodes;
    for (const edge of this.edgesOf(id, options)) {
      const other = way === 'out' || (way === 'both' && edge.source === id) ? edge.target : edge.source;
      if (seen.has(other)) continue;
      seen.add(other);
      const node = this.views.get(other)?.node;
      if (node) found.push(node);
    }
    return found;
  }

  /** The connections changed: what reads them follows. */
  private linksChanged(): void {
    this.linksRead.value = this.linksRead.peek() + 1;
  }

  /** The array of nodes the diagram holds: the one given, or one it keeps when none was. */
  private ownNodes(): N[] {
    let nodes = this.peekProperty<N[]>('nodes');
    if (!nodes) {
      nodes = [];
      this.changeProperty('nodes', nodes);
    }
    return nodes;
  }

  /** The array of connections the diagram holds: the one given, or one it keeps when none was. */
  private ownEdges(): E[] {
    let edges = this.peekProperty<E[]>('edges');
    if (!edges) {
      edges = [];
      this.changeProperty('edges', edges);
    }
    return edges;
  }

  private viewportChanged(): void {
    const viewport = this.viewport;
    const previous = this.toldViewport;
    if (sameView(viewport, previous)) return;
    this.toldViewport = viewport;
    this.askDraw();
    this.viewportChangedEmitter.fire({ viewport, previous, byUser: this.movingByUser });
  }

  private resized(size: Size): void {
    this.room = size;
    this.contentMoved = true;
    // The bounds hold the view with the new size; a layout and a fit waiting for the surface are seen with the frame.
    this.moveView(this.viewport, false);
    this.sizedSince = true;
    this.askDraw();
  }

  private askDraw(): void {
    measure(this, this.readLook, this.drawView);
  }

  private readonly readLook = (): { cross: number; line: DiagramLineLook; reach: number } => ({
    cross: lengthOf(this, CROSS, 8),
    line: { marker: lengthOf(this, MARKER, 10), corner: lengthOf(this, CORNER, 8), gap: lengthOf(this, STEP_GAP, 20) },
    reach: lengthOf(this, REACH, 20),
  });

  private readonly drawView = (look: { cross: number; line: DiagramLineLook; reach: number }): void => {
    this.look = look;
    if (this.sizedSince) {
      this.sizedSince = false;
      this.layoutIfReady();
      this.fitIfReady();
    }
    const v = this.viewport;
    css(this.viewLayer, 'transform', `translate(${v.x}px, ${v.y}px) scale(${v.zoom})`);
    this.grid.draw(this.background, this.gridSize, v, look.cross);
    this.cull();
    this.links.draw(look.line, look.reach);
    if (this.far) this.drawOverview();
    if (!this.contentMoved) return;
    this.contentMoved = false;
    this.contentChangedEmitter.fire();
  };

  /** The parts an image of the diagram draws: the nodes asked for, else all on the surface, in the order they lie, and the lines between them. */
  private imageSource(options: DiagramExportOptions): DiagramImageSource {
    const ids = options.nodes ? new Set(options.nodes) : null;
    return {
      surface: this,
      viewport: this.viewport,
      nodes: this.ordered.filter((v) => !v.hidden && (!ids || ids.has(v.node.id))).map((v) => v.part),
      lines: this.links.pictures(ids),
    };
  }

  /**
   * Runs `draw`, an image of the diagram, while every node and line is on the page and nothing is marked selected or
   * under the keys; the marks come back after.
   */
  private plainly<T>(draw: () => T): T {
    if (this.culled || this.far) this.showAll();
    const nodes = [...this.chosen.nodes];
    const active = this.active ? this.views.get(this.active) : undefined;
    for (const id of nodes) this.views.get(id)?.markSelected(false);
    active?.markActive(false);
    this.links.select(new Set());
    try {
      return draw();
    } finally {
      for (const id of nodes) this.views.get(id)?.markSelected(true);
      active?.markActive(true);
      this.links.select(this.chosen.edges);
    }
  }

  private writeLabel(): void {
    put(this, 'aria-label', this.label || uiLocale.strings.diagramName);
    put(this, 'aria-roledescription', uiLocale.strings.diagramRole);
    put(this, 'aria-description', uiLocale.strings.diagramHelp);
  }

  // The view.

  /** Stores a view held to the zoom limits and the bounds; it is drawn with the next frame and told. */
  private moveView(next: DiagramViewport, byUser: boolean): void {
    const limited = this.limit(next);
    if (sameView(limited, this.viewport)) return;
    this.movingByUser = byUser;
    try {
      this.changeProperty('viewport', limited);
    } finally {
      this.movingByUser = false;
    }
  }

  private goTo(target: DiagramViewport, animate: boolean | undefined): void {
    this.stopMotion();
    if (animate) this.glide(this.limit(target));
    else this.moveView(target, false);
  }

  /** Glides the view to `to`: the point in the middle of the view travels in a line while the zoom changes evenly. */
  private glide(to: DiagramViewport): void {
    const from = this.viewport;
    const { width, height } = this.room;
    if (!width || !height || !canMeasure(this)) {
      this.moveView(to, false);
      return;
    }
    const half = { x: width / 2, y: height / 2 };
    const a = { x: (half.x - from.x) / from.zoom, y: (half.y - from.y) / from.zoom };
    const b = { x: (half.x - to.x) / to.zoom, y: (half.y - to.y) / to.zoom };
    const start = performance.now();
    let duration: number | null = null;
    this.stopGlide = everyFrame(
      this,
      () => ({ now: performance.now(), duration: (duration ??= milliseconds(styleOf(this, [MOTION])[MOTION])) }),
      (frame) => {
        const t = frame.duration > 0 ? Math.min(1, (frame.now - start) / frame.duration) : 1;
        if (t >= 1) {
          this.stopGlide = null;
          this.moveView(to, false);
          return false;
        }
        const e = 1 - (1 - t) ** 3;
        const zoom = from.zoom * (to.zoom / from.zoom) ** e;
        this.moveView({ x: half.x - (a.x + (b.x - a.x) * e) * zoom, y: half.y - (a.y + (b.y - a.y) * e) * zoom, zoom }, false);
      },
    );
  }

  private stopMotion(): void {
    this.stopGlide?.();
    this.stopGlide = null;
  }

  /** The view held to the zoom limits, and to the bounds once the surface has a size. */
  private limit(v: DiagramViewport): DiagramViewport {
    const zoom = clamp(Number.isFinite(v?.zoom) && v.zoom > 0 ? v.zoom : 1, this.minZoom, this.maxZoom);
    let x = Number.isFinite(v?.x) ? v.x : 0;
    let y = Number.isFinite(v?.y) ? v.y : 0;
    const bounds = this.bounds;
    const { width, height } = this.room;
    if (bounds && width > 0 && height > 0) {
      x = within(x, width - (bounds.x + bounds.width) * zoom, (0 - bounds.x) * zoom);
      y = within(y, height - (bounds.y + bounds.height) * zoom, (0 - bounds.y) * zoom);
    }
    return { x, y, zoom };
  }

  /** `from` zoomed to `zoom` around `at`, a point of the surface in pixels that stays where it is. */
  private zoomed(from: DiagramViewport, zoom: number, at: DiagramPoint): DiagramViewport {
    const z = clamp(zoom, this.minZoom, this.maxZoom);
    const k = z / from.zoom;
    return { x: at.x - (at.x - from.x) * k, y: at.y - (at.y - from.y) * k, zoom: z };
  }

  private fitIfReady(): void {
    const options = this.pendingFit ?? (this.autoFit && !this.fitted ? {} : null);
    if (!options) return;
    const { width, height } = this.room;
    const views = options.nodes ? options.nodes.map((id) => this.views.get(id)).filter((v): v is DiagramNodeView<N> => v !== undefined) : [...this.views.values()];
    if (!width || !height || !views.length || views.some((v) => !v.isSized)) return;
    this.pendingFit = null;
    this.fitted = true;
    this.goTo(
      this.fitView(
        views.map((v) => v.rect),
        options,
      ),
      options.animate,
    );
  }

  /** The view that shows `rects` whole in the middle of the surface, as `fit` makes it. */
  private fitView(rects: readonly DiagramRect[], options: DiagramFitOptions): DiagramViewport {
    const { width, height } = this.room;
    const left = Math.min(...rects.map((r) => r.x));
    const top = Math.min(...rects.map((r) => r.y));
    const boxWidth = Math.max(1, Math.max(...rects.map((r) => r.x + r.width)) - left);
    const boxHeight = Math.max(1, Math.max(...rects.map((r) => r.y + r.height)) - top);
    const padding = options.padding ?? FIT_PADDING;
    const room = { width: Math.max(1, width - padding * 2), height: Math.max(1, height - padding * 2) };
    const zoom = clamp(Math.min(room.width / boxWidth, room.height / boxHeight), options.minZoom ?? this.minZoom, Math.min(options.maxZoom ?? 1, this.maxZoom));
    return { x: (width - boxWidth * zoom) / 2 - left * zoom, y: (height - boxHeight * zoom) / 2 - top * zoom, zoom };
  }

  // Layout.

  /**
   * Makes the layout asked for once every node it places is laid out; with `autoLayout`, the first layout of
   * `layoutOptions` once the first nodes are, as a part of showing them: neither a step of the history nor told.
   */
  private layoutIfReady(): void {
    const auto = !this.pendingLayout && this.autoLayout && !this.laidOut;
    const options = this.pendingLayout ?? (auto ? this.layoutOptions : null);
    if (!options) return;
    const views = this.layoutViews(options);
    if (auto && !views.length) return;
    if (views.some((v) => !v.isMeasured)) {
      // A layout needs the sizes of its nodes: a large diagram puts on the page those not laid out yet, for a moment.
      if (this.lazy && !this.measuringAll) {
        this.measuringAll = true;
        this.askDraw();
      }
      return;
    }
    this.measuringAll = false;
    this.pendingLayout = null;
    this.laidOut = true;
    this.runLayout(views, auto ? { ...options, animate: false, fit: false } : options, !auto);
  }

  /** The nodes a layout places: those asked for, else every node in no group; not one hidden or one that may not be dragged, nor one in a group placed with it. */
  private layoutViews(options: DiagramLayoutOptions): DiagramNodeView<N>[] {
    const asked = options.nodes ? new Set(options.nodes) : null;
    const picked = this.shown.filter((v) => !v.hidden && v.node.draggable !== false && (asked ? asked.has(v.node.id) : !this.views.has(v.node.parent ?? '')));
    const ids = new Set(picked.map((v) => v.node.id));
    return picked.filter((v) => {
      for (let parent = this.views.get(v.node.parent ?? ''), n = 0; parent && n < 64; parent = this.views.get(parent.node.parent ?? ''), n++) if (ids.has(parent.node.id)) return false;
      return true;
    });
  }

  /** Places `views` as `options` say; `told`: after `onNodesMoving`, as a step of the history, said and told. */
  private runLayout(views: DiagramNodeView<N>[], options: DiagramLayoutOptions, told: boolean): void {
    if (!views.length) return;
    const index = new Map(views.map((v, k) => [v.node.id, k]));
    // The node a connection's end is placed with: its own, or the group of it that is placed.
    const placedWith = (id: string): number | undefined => {
      for (let view = this.views.get(id), n = 0; view && n < 64; view = this.views.get(view.node.parent ?? ''), n++) {
        const k = index.get(view.node.id);
        if (k !== undefined) return k;
      }
      return undefined;
    };
    const direction = options.direction ?? 'down';
    const links: LayoutLink[] = [];
    const linked: E[] = [];
    for (const edge of this.edges) {
      const source = placedWith(edge.source);
      const target = placedWith(edge.target);
      if (source === undefined || target === undefined || source === target) continue;
      links.push({
        source,
        target,
        sourceShare: views[source].node.id === edge.source ? shareOf(views[source], edge.sourcePort, direction, 'source') : 0.5,
        targetShare: views[target].node.id === edge.target ? shareOf(views[target], edge.targetPort, direction, 'target') : 0.5,
      });
      linked.push(edge);
    }
    const rects = views.map((v) => v.rect);
    const plan = planLayout(rects, links, { type: options.type ?? 'layered', direction, nodeGap: options.nodeGap ?? NODE_GAP, layerGap: options.layerGap ?? LAYER_GAP, columns: options.columns });
    // The nodes keep the top left corner of the place they took, on whole units, or on the grid they snap to.
    const left = Math.min(...rects.map((r) => r.x));
    const top = Math.min(...rects.map((r) => r.y));
    const step = this.snapToGrid && this.gridSize > 0 ? this.gridSize : 1;
    const snap = (value: number) => Math.round(value / step) * step;
    const moves: DiagramNodeMove<N>[] = [];
    views.forEach((view, k) => {
      const dx = snap(left + plan.places[k].x) - view.node.x;
      const dy = snap(top + plan.places[k].y) - view.node.y;
      if (!dx && !dy) return;
      for (const v of [view, ...this.descendantsOf(view.node.id)]) moves.push({ node: v.node, from: { x: v.node.x, y: v.node.y }, to: { x: v.node.x + dx, y: v.node.y + dy } });
    });
    const moved = new Set(moves.map((m) => m.node.id));
    // The points of the lines: none for a line whose node moved; beside the layers for a long line that does not turn square.
    const routes = new Map<E, DiagramPoint[]>();
    linked.forEach((edge, k) => {
      const route = plan.routes[k];
      const shape = edge.path ?? this.edgePath;
      if (route && typeof shape !== 'function' && !turnsSquare(shape)) routes.set(edge, route.map((p) => ({ x: Math.round(left + p.x), y: Math.round(top + p.y) })));
    });
    const lines = this.edges.filter((e) => (routes.has(e) ? !samePoints(e.points, routes.get(e)) : (moved.has(e.source) || moved.has(e.target)) && !!e.points?.length));
    if (!moves.length && !lines.length) return;
    if (moves.length && told) {
      const args = { nodes: moves.map((m) => m.node), cancel: false };
      this.nodesMovingEmitter.fire(args);
      if (args.cancel) return;
    }
    this.finishLayout?.();
    const before = lines.map((e) => e.points?.map((p) => ({ ...p })));
    const after = lines.map((e) => routes.get(e));
    const setLines = (points: readonly (DiagramPoint[] | undefined)[]) =>
      lines.forEach((e, k) => {
        const p = points[k];
        if (p?.length) e.points = p.map((q) => ({ ...q }));
        else delete e.points;
      });
    const go = (back: boolean) => {
      this.finishLayout?.();
      for (const m of moves) this.place(m.node, back ? m.from : m.to);
      setLines(back ? before : after);
      this.links.nodesChanged();
    };
    const glides = !!options.animate && moves.length > 0 && this.room.width > 0 && canMeasure(this);
    if (glides) {
      // The lines follow the nodes as they glide, and take their points once the nodes stand still.
      setLines(lines.map(() => undefined));
      this.glideNodes(moves, () => setLines(after));
    } else go(false);
    if (told) {
      this.addStep({ undo: () => go(true), redo: () => go(false), change: { kind: 'layout', nodes: moves.map((m) => m.node), edges: lines } });
      this.announce(uiLocale.text('diagramLaidOut', { count: views.length }));
      if (moves.length) this.nodesMovedEmitter.fire({ moves });
    }
    if (!options.fit) return;
    if (!glides) {
      this.fit({ animate: options.animate });
      return;
    }
    const to = new Map(moves.map((m) => [m.node, m.to]));
    const rectsThen = [...this.views.values()].filter((v) => v.isSized).map((v) => ({ ...v.rect, ...to.get(v.node) }));
    this.goTo(this.fitView(rectsThen, {}), true);
  }

  // The map.

  /** Shows the map of `miniMap` in its corner, or takes it away. */
  private drawMiniMap(): void {
    const given = this.miniMap;
    const options: DiagramMiniMapOptions = typeof given === 'object' && given ? given : { visible: !!given };
    if (options.visible === false) {
      removePart(this.map);
      this.map = null;
      return;
    }
    if (!this.map) {
      this.map = new DiagramMap({ diagram: this });
      this.controls.add(this.map);
    }
    const map = this.map;
    put(map, 'data-position', options.position ?? 'bottom-end');
    css(map, 'inline-size', options.width ? `${options.width}px` : '');
    css(map, 'block-size', options.height ? `${options.height}px` : '');
    map.label = options.label ?? '';
  }

  /** Whether an event comes from the map: the map's own, which the surface does not take as its own too. */
  private fromMap(e: Event): boolean {
    return !!this.map?.motif.isEventFrom(e);
  }

  /** Glides nodes from where they stand to where `moves` take them, with the design language's motion; `done` runs once they stand there. */
  private glideNodes(moves: readonly DiagramNodeMove<N>[], done: () => void): void {
    const start = performance.now();
    let duration: number | null = null;
    let stop: (() => void) | null = null;
    let ended = false;
    const end = (): void => {
      if (ended) return;
      ended = true;
      this.finishLayout = null;
      stop?.();
      for (const m of moves) this.place(m.node, m.to);
      this.links.quick = false;
      done();
      this.links.nodesChanged();
    };
    this.links.quick = true;
    this.finishLayout = end;
    stop = everyFrame(
      this,
      () => ({ now: performance.now(), duration: (duration ??= milliseconds(styleOf(this, [MOTION])[MOTION])) }),
      (frame) => {
        const t = frame.duration > 0 ? Math.min(1, (frame.now - start) / frame.duration) : 1;
        if (t >= 1) {
          end();
          return false;
        }
        const e = 1 - (1 - t) ** 3;
        for (const m of moves) this.place(m.node, { x: m.from.x + (m.to.x - m.from.x) * e, y: m.from.y + (m.to.y - m.from.y) * e });
      },
    );
  }

  private middle(): DiagramPoint {
    return { x: this.room.width / 2, y: this.room.height / 2 };
  }

  /** Where the inside of the surface starts on the page: the view is placed from there. */
  private origin(): DiagramPoint {
    const box = boxOf(this);
    return { x: box.left + box.clientLeft, y: box.top + box.clientTop };
  }

  // Keys.

  private keyDown(e: KeyboardEvent): void {
    if (!this.isEnabled || this.nodeLayer.motif.isEventFrom(e) || this.fromMap(e)) return;
    // The Menu key or Shift+F10 asks for the context menu of the connection or the node under the keys.
    if (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey)) {
      if (!this.connectingFrom && !this.keyMove && this.keyMenu(e)) this.menuKeyAt = performance.now();
      return;
    }
    // Alt+Enter stands for a double click on the connection or the node under the keys.
    if (e.key === 'Enter' && e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      if (!this.connectingFrom && !this.keyMove && this.keyOpen(e)) e.preventDefault();
      return;
    }
    // `]` and `[` go through the connections of the node under the keys; AltGr types them on many keyboards.
    if ((e.key === ']' || e.key === '[') && !e.metaKey && (e.getModifierState('AltGraph') || (!e.ctrlKey && !e.altKey))) {
      if (!this.connectingFrom && !this.keyMove && this.walkLines(e.key === ']' ? 1 : -1)) e.preventDefault();
      return;
    }
    // `.` and `,` go through the points of the selected line.
    if ((e.key === '.' || e.key === ',') && !e.ctrlKey && !e.altKey && !e.metaKey) {
      if (!this.connectingFrom && !this.keyMove && this.walkBends(e.key === '.' ? 1 : -1)) e.preventDefault();
      return;
    }
    if (e.altKey) {
      // Alt and an arrow resizes the node under the keys a step of the grid; with Shift, a unit.
      const step = e.shiftKey ? 1 : this.gridSize > 0 ? this.gridSize : 10;
      const sizes: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      const size = sizes[e.key];
      if (size && !e.ctrlKey && !e.metaKey && this.resizeActive(size[0], size[1])) e.preventDefault();
      return;
    }
    // Select all, delete, the clipboard, undo and redo are the diagram's commands, with keys the user may change.
    if (e.ctrlKey || e.metaKey) {
      // Ctrl and an arrow moves the selected nodes, or the point of a line the keys are on, a step of the grid; with
      // Shift, a unit.
      const step = e.shiftKey ? 1 : this.gridSize > 0 ? this.gridSize : 10;
      const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      const move = moves[e.key];
      if (move && (this.nudgeBend(move[0], move[1]) || this.moveChosen(move[0], move[1]))) e.preventDefault();
      return;
    }
    if (this.connectingFrom && this.connectKey(e)) {
      e.preventDefault();
      return;
    }
    if (this.keyMove && this.moveKey(e)) {
      e.preventDefault();
      return;
    }
    if (e.key === 'Insert' && !e.shiftKey && !this.connectingFrom && !this.keyMove && this.addBend()) {
      e.preventDefault();
      return;
    }
    // Escape on a point of a line goes back to the line.
    if (e.key === 'Escape' && this.bendUnderKeys()) {
      e.preventDefault();
      this.setKeyBend(null);
      const line = this.lineUnderKeys();
      if (line) this.sayLine(line, this.views.get(this.active!)!);
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey && this.enterKey()) {
      e.preventDefault();
      return;
    }
    if (e.key.startsWith('Arrow') && !e.shiftKey && this.active) {
      const next = this.nodeToward(e.key);
      e.preventDefault();
      if (next) this.keysTo(next);
      return;
    }
    if (e.key === 'Escape' && (this.chosen.nodes.size || this.chosen.edges.size || this.active)) {
      e.preventDefault();
      this.choose([], [], true);
      this.setActive(null, false);
      return;
    }
    if (e.key === ' ') {
      if (!this.pannable) return;
      e.preventDefault();
      this.panning.holdSpace(true);
      return;
    }
    const v = this.viewport;
    const step = e.shiftKey ? KEY_STEP * 4 : KEY_STEP;
    let next: DiagramViewport | null = null;
    if (this.pannable) {
      // An arrow shows more of the diagram on its side.
      if (e.key === 'ArrowLeft') next = { x: v.x + step, y: v.y, zoom: v.zoom };
      else if (e.key === 'ArrowRight') next = { x: v.x - step, y: v.y, zoom: v.zoom };
      else if (e.key === 'ArrowUp') next = { x: v.x, y: v.y + step, zoom: v.zoom };
      else if (e.key === 'ArrowDown') next = { x: v.x, y: v.y - step, zoom: v.zoom };
    }
    if (this.zoomable) {
      if (e.key === '+' || e.key === '=') next = this.zoomed(v, v.zoom * ZOOM_STEP, this.middle());
      else if (e.key === '-' || e.key === '_') next = this.zoomed(v, v.zoom / ZOOM_STEP, this.middle());
    }
    if (!next) return;
    e.preventDefault();
    this.stopMotion();
    this.moveView(next, true);
  }
}

/**
 * The event of an emitter that counts its listeners: the diagram keeps the browser's context menu closed only for an
 * app that listens to the diagram's own.
 */
function heard<T>(emitter: Emitter<T>): { event: MotifEvent<T>; heard: () => boolean } {
  let count = 0;
  const event: MotifEvent<T> = (listener, thisArgs, disposables) => {
    const own = emitter.event(listener, thisArgs);
    count++;
    let gone = false;
    const subscription = {
      dispose: () => {
        if (gone) return;
        gone = true;
        count--;
        own.dispose();
      },
    };
    if (Array.isArray(disposables)) disposables.push(subscription);
    else disposables?.add(subscription);
    return subscription;
  };
  return { event, heard: () => count > 0 };
}

function clamp(value: number, low: number, high: number): number {
  return Math.min(Math.max(value, low), high);
}

/** `value` held between `low` and `high`; the middle of the two where the room is smaller than the view. */
function within(value: number, low: number, high: number): number {
  return low > high ? (low + high) / 2 : clamp(value, low, high);
}

function same(a: ReadonlySet<string>, b: ReadonlySet<string>): boolean {
  if (a.size !== b.size) return false;
  for (const id of a) if (!b.has(id)) return false;
  return true;
}

function overlaps(a: DiagramRect, b: DiagramRect): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

/** `rect` grown by `margin` on every side. */
function grown(rect: DiagramRect, margin: number): DiagramRect {
  return { x: rect.x - margin, y: rect.y - margin, width: rect.width + margin * 2, height: rect.height + margin * 2 };
}

/** Whether two lists of points are the same points. */
function samePoints(a: readonly DiagramPoint[] | undefined, b: readonly DiagramPoint[] | undefined): boolean {
  if (!a?.length || !b?.length) return !a?.length && !b?.length;
  return a.length === b.length && a.every((p, k) => p.x === b[k].x && p.y === b[k].y);
}

/**
 * Where a connection meets a node along the node's layer in a layout: the share of the way across the node to its port
 * on the side the connection leaves or comes in by; a port on a side along the layer stands at that end of it; `0.5`
 * for no port.
 */
function shareOf<N extends DiagramNode>(view: DiagramNodeView<N>, portId: string | undefined, direction: DiagramLayoutDirection, end: 'source' | 'target'): number {
  const port = view.port(portId);
  if (!port) return 0.5;
  const sides = sidesOf(port);
  const facing = end === 'source' ? FORWARD[direction] : BACKWARD[direction];
  if (sides.includes(facing)) return view.offsetOf(port, facing);
  const upright = direction === 'down' || direction === 'up';
  const first = sides.includes(upright ? 'left' : 'top');
  const last = sides.includes(upright ? 'right' : 'bottom');
  return first === last ? 0.5 : first ? 0 : 1;
}

function sameView(a: DiagramViewport, b: DiagramViewport): boolean {
  return a.x === b.x && a.y === b.y && a.zoom === b.zoom;
}

function milliseconds(text: string): number {
  const number = parseFloat(text);
  if (!Number.isFinite(number)) return 0;
  return /ms$/.test(text) ? number : /s$/.test(text) ? number * 1000 : number;
}
