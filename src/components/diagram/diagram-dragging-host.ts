import type { DiagramAutoPanHost } from './diagram-auto-pan-host';
import type { DiagramNode } from './diagram-node';
import type { DiagramNodeMove } from './diagram-node-move';
import type { DiagramNodeSize } from './diagram-node-size';
import type { DiagramNodeView } from './DiagramNodeView';
import type { DiagramPoint } from './diagram-point';
import type { DiagramRect } from './diagram-rect';

/** What `DiagramDragging` asks of the diagram whose nodes it moves and selects. */
export interface DiagramDraggingHost<N extends DiagramNode = DiagramNode> extends DiagramAutoPanHost {
  /** Where the inside of the surface starts on the page. */
  origin(): DiagramPoint;
  views(): Iterable<DiagramNodeView<N>>;
  /** Whether the user may drag the node now, and select it. */
  canDrag(view: DiagramNodeView<N>): boolean;
  canSelect(view: DiagramNodeView<N>): boolean;
  /** Whether the user may select by dragging a rectangle. */
  selectable(): boolean;
  isSelected(view: DiagramNodeView<N>): boolean;
  /** The selected nodes, in their order. */
  selectedViews(): DiagramNodeView<N>[];
  /** The selection now, by `id`, and a new one the user made. */
  selection(): { nodes: string[]; edges: string[] };
  select(nodes: string[], edges: string[]): void;
  /** The step the nodes snap to while they are dragged, or `null`. */
  snapStep(): number | null;
  /** Whether a dragged node lines up with the others: it snaps to their edges and middles, and guides show it. */
  guides(): boolean;
  /** Draws the guides, an SVG path in the diagram's units; none for `null`. */
  drawGuides(path: string | null): void;
  /** Asks to start dragging the nodes; `false` when `onNodesMoving` cancels. */
  moving(nodes: N[]): boolean;
  /** The nodes inside a group, at every depth: they move with it. */
  descendants(view: DiagramNodeView<N>): DiagramNodeView<N>[];
  /** The group a node dragged with `moving` would be dropped into, where it is now; `null` for the surface. */
  dropTarget(view: DiagramNodeView<N>, moving: ReadonlySet<DiagramNodeView<N>>): DiagramNodeView<N> | null;
  /** Whether the user may resize the node now; asks `onNodeResizing` before a resize; tells it after. */
  canResize(view: DiagramNodeView<N>): boolean;
  resizing(node: N): boolean;
  resized(node: N, from: DiagramRect, to: DiagramRect, given: DiagramNodeSize): void;
  /** A node was put at a new place while it is dragged: its lines follow it. */
  placed(view: DiagramNodeView<N>): void;
  /** The nodes were dropped. */
  moved(moves: DiagramNodeMove<N>[]): void;
}
