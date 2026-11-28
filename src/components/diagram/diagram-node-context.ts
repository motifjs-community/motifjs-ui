import type { ComponentBase } from '@motifx/core';
import type { DiagramNode } from './diagram-node';
import type { Diagram } from './Diagram';

/** What a node kind's `content` and `update` receive: the node, the place its content goes, and the diagram. */
export interface DiagramNodeContext<N extends DiagramNode = DiagramNode> {
  readonly node: N;
  /** The node's content area. Content made in code goes into its `controls`. */
  readonly host: ComponentBase;
  /** The diagram the node is on, to call its methods. */
  readonly diagram: Diagram<N>;
  /** Whether the node is selected now. */
  readonly selected: boolean;
  /** Makes `part` the only place a press drags the node from, as a title bar: elsewhere its content keeps the pointer. */
  dragHandle(part: ComponentBase): void;
  /**
   * Stands the port `id` beside `part`, a row of the content: at the middle of the part along the port's side, read
   * again as the node is laid out. While the part is not laid out (hidden), the port takes its own `offset`; `null`
   * gives the port back to it for good.
   */
  anchor(id: string, part: ComponentBase | null): void;
  /**
   * Names the node with `read`, read again whenever the reactive data it reads changes: a screen reader hears that name,
   * and the diagram says it, in place of the node's `text`. For a name the user changes inside the content.
   */
  label(read: () => string): void;
  /**
   * Makes `part` the place that shows the node's `text`: an edit of the text in place (`textEditable`) opens over it,
   * and a double click on it starts one. Without it, a kind with content of its own has its text edited over the node.
   */
  textPart(part: ComponentBase): void;
}
