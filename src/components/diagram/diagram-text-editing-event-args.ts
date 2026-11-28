import type { DiagramNode } from './diagram-node';

/** The user is about to edit a node's text in place: change the text the editor starts with, or cancel the edit. */
export interface DiagramTextEditingEventArgs<N extends DiagramNode = DiagramNode> {
  readonly node: N;
  /** The text the editor starts with: the node's `text`. */
  text: string;
  /** Whether a key started it (F2, or the `rename` command), not a double click. */
  readonly byKeyboard: boolean;
  /** With `true`, the editor does not open. */
  cancel: boolean;
}
