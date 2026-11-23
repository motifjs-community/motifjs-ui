import type { DiagramPoint } from './diagram-point';

/** A line drawn by the app: an SVG path in the diagram's units, and where its label stands. */
export interface DiagramPathResult {
  d: string;
  label: DiagramPoint;
}
