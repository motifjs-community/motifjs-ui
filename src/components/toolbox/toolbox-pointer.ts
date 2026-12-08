import type { Bind } from '@motifx/core';
import type { IconSource } from '../../core/icon-source';

/**
 * The pointer of a `Toolbox`: the first row of every group, pressed while no tool is armed; choosing it puts the armed
 * tool down. Every field except `icon` accepts a value or a function, and a function is tracked.
 */
export interface ToolboxPointer {
  /** What the row says; in compact mode, the tooltip. */
  text: Bind<string>;
  /**
   * An image address, a component, or a function that makes one. The pointer shows in every group: a function is
   * called for each; a component given as it is stands in the first one and the others show a copy of it.
   */
  icon?: IconSource | (() => IconSource | null | undefined) | null;
  /** A tooltip; in compact mode it follows the text. */
  hint?: Bind<string>;
}
