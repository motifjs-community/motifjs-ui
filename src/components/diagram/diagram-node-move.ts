import type { DiagramNode } from './diagram-node';
import type { DiagramPoint } from './diagram-point';

/** A node the user moved: where it was and where it is now, in the diagram's units. */
export interface DiagramNodeMove<N extends DiagramNode = DiagramNode> {
  readonly node: N;
  readonly from: DiagramPoint;
  readonly to: DiagramPoint;
  /** The group it was in and the group it is in now, when the drop took it into a group or out of one. */
  readonly fromParent?: string;
  readonly toParent?: string;
}
