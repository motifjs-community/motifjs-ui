import type { DiagramNode } from './diagram-node';
import type { DiagramPoint } from './diagram-point';

/**
 * A node clicked, double-clicked or asked for its context menu: with the pointer, or with the keys on the node under
 * them (Alt+Enter stands for a double click; the Menu key or Shift+F10 for the context menu).
 */
export interface DiagramNodeClickEventArgs<N extends DiagramNode = DiagramNode> {
  readonly node: N;
  /** The browser's event: the pointer's, or the key's. */
  readonly event: MouseEvent | KeyboardEvent;
  /** Whether a key asked for it. */
  readonly byKeyboard: boolean;
  /**
   * Where it happened on the page, in pixels: the pointer, or the middle of the node for a key. A context menu opens
   * there with `menu.open(e.at, diagram)`.
   */
  readonly at: DiagramPoint;
  /**
   * With `true`, the diagram skips its own response: a double click does not edit the node's text, and the browser
   * shows its own context menu. A click has none, as a press selects the node before it.
   */
  cancel: boolean;
}
