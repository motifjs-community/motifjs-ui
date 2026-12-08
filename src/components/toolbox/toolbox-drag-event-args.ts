import type { Toolbox } from './Toolbox';
import type { ToolboxGroup } from './toolbox-group';
import type { ToolboxItem } from './toolbox-item';

/** What every drag event of a `Toolbox` tells: the tool dragged out and where the pointer is. */
export interface ToolboxDragEventArgs {
  item: ToolboxItem;
  /** The group it was dragged out of. */
  group: ToolboxGroup;
  /** The pointer, in client coordinates (from the top left corner of the viewport). */
  x: number;
  y: number;
  source: Toolbox;
  event?: Event;
}
