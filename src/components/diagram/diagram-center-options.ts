import type { DiagramViewportOptions } from './diagram-viewport-options';

/** How `Diagram.centerOn` brings a node or a point to the middle of the view. */
export interface DiagramCenterOptions extends DiagramViewportOptions {
  /** The zoom to show it at; the current zoom by default. */
  zoom?: number;
}
