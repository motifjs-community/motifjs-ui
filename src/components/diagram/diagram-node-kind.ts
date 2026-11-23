import type { DiagramNode } from './diagram-node';
import type { DiagramNodeContext } from './diagram-node-context';
import type { DiagramPort } from './diagram-port';

/**
 * A kind of node, named by `DiagramNode.kind`: its content, its ports, its look and what the user does with it. A press
 * on a control inside the content (a button, a field, a list) is the control's and does not drag the node.
 */
export interface DiagramNodeKind<N extends DiagramNode = DiagramNode> {
  /**
   * Makes the content of a node of the kind, once per node, in place of its text: a component made with JSX or in code,
   * or a text. Content may also be added to `context.host` and nothing returned.
   */
  content?: (context: DiagramNodeContext<N>) => unknown;
  /** Writes what changed in the content when the node is drawn again: after `refresh()`, `reState()`, an undo or a resize. */
  update?: (context: DiagramNodeContext<N>) => void;
  /**
   * The ports of a node of the kind that names none of its own; a function makes them from the node, as a table makes
   * a port for each of its columns. It is read again whenever the node is drawn.
   */
  ports?: readonly DiagramPort[] | ((node: N) => readonly DiagramPort[]);
  /** Classes on the element of every node of the kind, for its look. */
  cssClass?: string;
  /** Whether the user resizes the nodes of the kind by the handles of a selected node. Default: `false`. */
  resizable?: boolean;
  /** The smallest size a resize leaves, in the diagram's units. Default: `40` by `24`. */
  minWidth?: number;
  minHeight?: number;
  /**
   * Whether the nodes of the kind hold other nodes: a node dropped inside one becomes its child (`parent`) and moves with
   * it, and a node dragged out of it leaves it. Default: `false`.
   */
  group?: boolean;
  /**
   * Whether the nodes of the kind collapse to their header (`collapsed`), as a table hides its columns and a class its
   * members; a group always does. Default: `false`.
   */
  collapsible?: boolean;
  /**
   * How a collapsed group of the kind shrinks: `'vertical'` keeps its width and takes the height of its header (a group),
   * `'horizontal'` keeps its height and takes the width of its header (a lane, its title down its side). Default: `'vertical'`.
   */
  collapse?: 'vertical' | 'horizontal';
}
