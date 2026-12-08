import type { ToolboxDragEventArgs } from './toolbox-drag-event-args';

export interface ToolboxDragStartEventArgs extends ToolboxDragEventArgs {
  /** Set `true` to keep the tool in place: no drag starts, and the press stays a press. */
  cancel: boolean;
}
