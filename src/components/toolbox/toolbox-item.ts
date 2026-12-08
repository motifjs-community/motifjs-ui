import type { Bind } from '@motifx/core';
import type { IconSource } from '../../core/icon-source';
import type { ToolboxKey } from './toolbox-key';

/**
 * A tool of a `Toolbox` group. Every field except `id`, `icon` and `data` accepts a value or a function, and a function
 * is tracked; a field changed in place shows after `refresh()`.
 */
export interface ToolboxItem {
  /** Names the tool in `armed` and in the events. The same id in two groups is the same tool. */
  id: ToolboxKey;
  /** What the row says; in compact mode, the tooltip. Search finds a tool by it. */
  text: Bind<string>;
  /**
   * An image address, a component, or a function that makes one, called for the row when it is drawn. A component
   * stands in one place: for a tool shown in two groups, give a function. The drag image shows a copy of the row's.
   */
  icon?: IconSource | (() => IconSource | null | undefined) | null;
  /** A tooltip; in compact mode it follows the text. */
  hint?: Bind<string>;
  /** `true` dims the tool: it cannot be armed or dragged. */
  disabled?: Bind<boolean>;
  /** A value of the app's own, handed back in the events. */
  data?: unknown;
}
