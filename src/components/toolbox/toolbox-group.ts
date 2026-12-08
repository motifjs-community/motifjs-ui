import type { Bind } from '@motifx/core';
import type { ToolboxItem } from './toolbox-item';
import type { ToolboxKey } from './toolbox-key';

/**
 * A group of a `Toolbox`: a header that opens and closes, and its tools under it. Every field except `id` accepts a
 * value or a function, and a function is tracked; a field changed in place shows after `refresh()`.
 */
export interface ToolboxGroup {
  /** Names the group in `expandedKeys`, `expand` and the events. */
  id: ToolboxKey;
  /** What the header says. */
  text: Bind<string>;
  items: Bind<readonly ToolboxItem[]>;
  /** Whether the group is open: read when it first shows, and again each time it changes. The default is `true`; `expandedKeys` given to the toolbox wins. */
  expanded?: Bind<boolean>;
  /** What an open group without tools says. Without it, the group shows nothing under its header. */
  emptyText?: Bind<string>;
}
