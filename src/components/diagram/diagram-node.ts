import type { DiagramNodeStatus } from './diagram-node-status';
import type { DiagramPort } from './diagram-port';

/** A node of a diagram: the app's own object, kept and handed back as it is given. */
export interface DiagramNode {
  /** Unique among the nodes. A node given again with the same `id` keeps its part on the surface. */
  id: string;
  /** Where its top left corner is, in the diagram's units. */
  x: number;
  y: number;
  /** Its size in the diagram's units; without one the node takes the size of its content. */
  width?: number;
  height?: number;
  /** The text of the node. */
  text?: string;
  /**
   * Its kind, by name: one of the diagram's `kinds`, or a built-in one: `'group'`, `'lane'`, `'note'`, `'table'`
   * (`DiagramTableNode`) or `'class'` (`DiagramClassNode`). Default: a node of its text.
   */
  kind?: string;
  /**
   * The `id` of the group it is in: it moves with the group and hides while the group is collapsed. Its `x` and `y` stay
   * in the diagram's units, not the group's. The user drops a node into a group and drags it out.
   */
  parent?: string;
  /**
   * Collapsed to its header: a group's nodes are hidden and their connections end at the group; a table hides its
   * columns, a class its members. Only for a kind that collapses.
   */
  collapsed?: boolean;
  /** Whether the user resizes it; default: as its kind says. */
  resizable?: boolean;
  /**
   * Where connections start and end. Default: a port in the middle of each side, named by the side; connections end at
   * `top` and `left` and start at `right` and `bottom`.
   */
  ports?: DiagramPort[];
  /** Classes of the app's own on the node's element, for its look. */
  cssClass?: string;
  /** Styles on the node's element: CSS properties by name, `background` or `--my-color` alike. */
  style?: Record<string, string>;
  /** `false` keeps it in its place. Default: `true`. */
  draggable?: boolean;
  /** `false` keeps the user from selecting it. Default: `true`. */
  selectable?: boolean;
  /** `false` keeps the user from drawing connections from its ports and to them. Default: `true`. */
  connectable?: boolean;
  /** `false` keeps the user from deleting it. Default: `true`. */
  deletable?: boolean;
  /**
   * What it is doing as a run goes through it: a mark in its corner and its frame, a screen reader hears it with its
   * name. `Diagram.setNodeStatus` changes it and says it.
   */
  status?: DiagramNodeStatus;
  /** A short text with the status, such as what failed or how many rows came: in the mark's tip and said with it. */
  statusText?: string;
}
