import type { ComponentBase } from '@motifx/core';
import type { Size } from '../../core/measure';
import type { DiagramNode } from './diagram-node';
import type { Diagram } from './Diagram';
import type { DiagramNodeKind } from './diagram-node-kind';
import type { DiagramNodeView } from './DiagramNodeView';
import type { DiagramPort } from './diagram-port';
import type { DiagramResizeSide } from './diagram-resize-side';

/** What a node's part asks of its diagram, and tells it. */
export interface DiagramNodeHost<N extends DiagramNode = DiagramNode> {
  /** The diagram, which a kind's content receives. */
  readonly diagram: Diagram<N>;
  /** The kind of a node: one of the diagram's, a built-in one, or the node of a text. */
  kindOf(node: N): DiagramNodeKind<N>;
  isSelected(view: DiagramNodeView<N>): boolean;
  /** Its size was laid out anew. */
  sized(view: DiagramNodeView<N>): void;
  /** The size a node not laid out yet is likely to have, in a large diagram; none in one that lays out every node. */
  estimate(view: DiagramNodeView<N>): Size;
  /** A press on the node, on one of its ports or not; `drags` is false off its drag handle. */
  pressed(view: DiagramNodeView<N>, port: DiagramPort | null, e: PointerEvent, drags: boolean): void;
  /** A press on a resize handle of the node. */
  resizePressed(view: DiagramNodeView<N>, side: DiagramResizeSide, e: PointerEvent): void;
  /** What the pointer did on the node, off its ports and handles: a click, a double click, a right click, or it came over the node or left it. */
  told(what: DiagramPointerAct, view: DiagramNodeView<N>, e: MouseEvent): void;
}

/** What the pointer did on a node or a connection. */
export type DiagramPointerAct = 'click' | 'dblclick' | 'contextmenu' | 'enter' | 'leave';
