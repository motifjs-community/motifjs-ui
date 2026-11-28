import type { DiagramEdgePath } from './diagram-edge-path';
import type { DiagramMarker } from './diagram-marker';
import type { DiagramNodeStatus } from './diagram-node-status';
import type { DiagramPathEnds } from './diagram-path-ends';
import type { DiagramPathResult } from './diagram-path-result';
import type { DiagramPoint } from './diagram-point';

/** A connection between two nodes: the app's own object, kept and handed back as it is given. */
export interface DiagramEdge {
  /** Unique among the connections. */
  id: string;
  /** The `id` of the node it starts at, and of the node it ends at. */
  source: string;
  target: string;
  /** The ports it starts and ends at. Without one, the end takes the side, or the port, nearest the other node. */
  sourcePort?: string;
  targetPort?: string;
  /** The shape of the line: the diagram's `edgePath` by default. A function draws a line of the app's own. */
  path?: DiagramEdgePath | ((ends: DiagramPathEnds) => DiagramPathResult);
  /**
   * The points the line passes through, in the diagram's units, in order: the user adds, moves and removes them on a
   * selected connection, and they move with the two nodes when both move. A right-angled line turns at them.
   */
  points?: DiagramPoint[];
  /** The text in the middle of the line. */
  label?: string;
  /** The texts at its ends, beside the line by the node, such as how many rows or objects an end takes (`1`, `0..*`). */
  sourceLabel?: string;
  targetLabel?: string;
  /** The marks at its ends. Default: none at the source, an arrow at the target. */
  sourceMarker?: DiagramMarker;
  targetMarker?: DiagramMarker;
  /** A dashed line. */
  dashed?: boolean;
  /** A dashed line that moves from the source to the target. */
  animated?: boolean;
  /** `false` keeps its ends where they are. Default: `true`. */
  reconnectable?: boolean;
  /** The color of its line and its marks. */
  color?: string;
  /** The width of its line, in the diagram's units. */
  width?: number;
  /** Classes of the app's own on the connection's element, for its look. */
  cssClass?: string;
  /** Styles on the connection's element: CSS properties by name. */
  style?: Record<string, string>;
  /** `false` keeps the user from selecting it. Default: `true`. */
  selectable?: boolean;
  /** `false` keeps the user from deleting it. Default: `true`. */
  deletable?: boolean;
  /**
   * What the connection is doing as a run goes along it, as `Diagram.setEdgeStatus` writes it: the same statuses as a
   * node's, drawn in the look's colors of them unless the connection has a `color` of its own.
   */
  status?: DiagramNodeStatus;
  /** A short text with the status, such as how many rows went along: in the line's tip and said with it. */
  statusText?: string;
}
