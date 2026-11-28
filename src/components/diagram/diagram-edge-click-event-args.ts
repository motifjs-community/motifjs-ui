import type { DiagramEdge } from './diagram-edge';
import type { DiagramPoint } from './diagram-point';

/**
 * A connection clicked, double-clicked or asked for its context menu: with the pointer on its line or its labels, or
 * with the keys on the connection under them (Alt+Enter stands for a double click; the Menu key or Shift+F10 for the
 * context menu).
 */
export interface DiagramEdgeClickEventArgs<E extends DiagramEdge = DiagramEdge> {
  readonly edge: E;
  /** The browser's event: the pointer's, or the key's. */
  readonly event: MouseEvent | KeyboardEvent;
  /** Whether a key asked for it. */
  readonly byKeyboard: boolean;
  /**
   * Where it happened on the page, in pixels: the pointer, or the middle of the line for a key. A context menu opens
   * there with `menu.open(e.at, diagram)`.
   */
  readonly at: DiagramPoint;
  /** With `true`, the diagram skips its own response: a click does not select the connection, and the browser shows its own context menu. */
  cancel: boolean;
}
