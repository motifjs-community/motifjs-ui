import type { Toolbox } from './Toolbox';
import type { ToolboxGroup } from './toolbox-group';
import type { ToolboxKey } from './toolbox-key';

export interface ToolboxExpandedEventArgs {
  group: ToolboxGroup;
  id: ToolboxKey;
  /** Whether the group is open now. */
  expanded: boolean;
  /** The ids of the open groups now, in their order: what an app keeps with its layout and gives back as `expandedKeys`. */
  expandedKeys: ToolboxKey[];
  /** `true` when the user opened or closed it, and `false` when it changed programmatically. */
  byUser: boolean;
  source: Toolbox;
  event?: Event;
}
