import type { ToolboxDragCancelReason } from './toolbox-drag-cancel-reason';
import type { ToolboxDragEventArgs } from './toolbox-drag-event-args';

export interface ToolboxDragCancelEventArgs extends ToolboxDragEventArgs {
  reason: ToolboxDragCancelReason;
}
