import type { DiagramNode } from './diagram-node';

/**
 * The user ended an edit of a node's text with a text other than its own: change the text written, or cancel to keep
 * the old one, such as for a name already taken. The editor closes either way.
 */
export interface DiagramTextChangingEventArgs<N extends DiagramNode = DiagramNode> {
  readonly node: N;
  /** The text to write to the node's `text`. */
  text: string;
  /** The node's text now. */
  readonly previous: string;
  /** With `true`, the node keeps its text. */
  cancel: boolean;
}
