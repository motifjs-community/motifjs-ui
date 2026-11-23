import type { DiagramPoint } from './diagram-point';
import type { DiagramPort } from './diagram-port';
import type { DiagramSide } from './diagram-side';

/** A port on one of its sides, and where it stands there now, in the diagram's units. */
export interface DiagramPortPlace {
  readonly port: DiagramPort;
  readonly side: DiagramSide;
  readonly point: DiagramPoint;
}
