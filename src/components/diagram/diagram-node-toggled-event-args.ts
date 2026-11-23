import type { DiagramNode } from './diagram-node';

/** Occurs after a node collapsed to its header or opened, a group or a node of a kind that collapses: its `collapsed` holds the new state. */
export interface DiagramNodeToggledEventArgs<N extends DiagramNode = DiagramNode> {
  readonly node: N;
  readonly collapsed: boolean;
  readonly byUser: boolean;
}
