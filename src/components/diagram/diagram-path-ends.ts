import type { DiagramPoint } from './diagram-point';
import type { DiagramSide } from './diagram-side';

/** Where a connection's line starts and ends, in the diagram's units, and the sides of the nodes it leaves and enters. */
export interface DiagramPathEnds {
  source: DiagramPoint;
  sourceSide: DiagramSide;
  target: DiagramPoint;
  targetSide: DiagramSide;
  /** The points of the connection's own the line passes through, in order. */
  points: readonly DiagramPoint[];
}
