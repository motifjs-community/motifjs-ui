import type { ToolboxDragEventArgs } from './toolbox-drag-event-args';

export interface ToolboxDropEventArgs extends ToolboxDragEventArgs {
  /** The element under the pointer where it was let go (the drag image never is). What a drop means is the app's to decide. */
  target: Element | null;
  /** What the last `onDragMove` left in its `allowed`. */
  allowed: boolean;
}
