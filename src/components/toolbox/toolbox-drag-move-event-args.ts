import type { ToolboxDragEventArgs } from './toolbox-drag-event-args';

export interface ToolboxDragMoveEventArgs extends ToolboxDragEventArgs {
  /** The element under the pointer (the drag image never is). */
  target: Element | null;
  /**
   * Whether a drop here would do something. `true` when the event starts; set `false` over a place that takes no tool:
   * the drag image shows it (`data-target="none"`), and the drop tells it.
   */
  allowed: boolean;
}
