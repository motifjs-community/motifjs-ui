import type { Toolbox } from './Toolbox';
import type { ToolboxGroup } from './toolbox-group';
import type { ToolboxItem } from './toolbox-item';
import type { ToolboxKey } from './toolbox-key';

export interface ToolboxArmedChangedEventArgs {
  /** The id of the tool armed now; `null` when the pointer is (no tool). */
  armed: ToolboxKey | null;
  /** The tool armed now, if the toolbox shows it. */
  item: ToolboxItem | null;
  /** The group the tool was armed in (the first one that holds it when it was armed from code). */
  group: ToolboxGroup | null;
  /** The id armed before. */
  previous: ToolboxKey | null;
  /** `true` when the user armed it or put it down, and `false` when it changed programmatically. */
  byUser: boolean;
  source: Toolbox;
  event?: Event;
}
