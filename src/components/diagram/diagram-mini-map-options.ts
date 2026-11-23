import type { DiagramMiniMapPosition } from './diagram-mini-map-position';

/** The map a diagram shows in a corner of its own, as `miniMap` gives it. */
export interface DiagramMiniMapOptions {
  /** Default: `true`. */
  visible?: boolean;
  /** Default: `'bottom-end'`. */
  position?: DiagramMiniMapPosition;
  /** Its size in pixels. Default: the design language's. */
  width?: number;
  height?: number;
  /** Its accessible name. Default: the kit's “Diagram map”. */
  label?: string;
}
