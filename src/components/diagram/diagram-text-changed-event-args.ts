import type { DiagramNode } from './diagram-node';

/** A node's text was changed by an edit in place: its `text` holds the new one, a step of the history. */
export interface DiagramTextChangedEventArgs<N extends DiagramNode = DiagramNode> {
  readonly node: N;
  readonly text: string;
  readonly previous: string;
}
