import type { DiagramPathResult } from './diagram-path-result';
import type { DiagramPoint } from './diagram-point';

/**
 * A connection's line as drawn: its path and label, the way back along the line at each end (a mark points against
 * it), and the points it runs through: its ends and its corners, or the points of its own for a curve.
 */
export interface DiagramLine extends DiagramPathResult {
  sourceBack: DiagramPoint;
  targetBack: DiagramPoint;
  corners: DiagramPoint[];
}
