import type { Size } from '../../core/measure';
import type { DiagramPoint } from './diagram-point';
import type { DiagramViewport } from './diagram-viewport';

/** What `DiagramPanning` asks of the diagram it pans. */
export interface DiagramPanningHost {
  viewport(): DiagramViewport;
  /** The size of the surface in pixels. */
  room(): Size;
  pannable(): boolean;
  zoomable(): boolean;
  /** Whether an event comes from a node, which keeps its own presses. */
  fromNode(e: Event): boolean;
  /** `from` zoomed to `zoom` around `at`, a point of the surface in pixels that stays where it is. */
  zoomed(from: DiagramViewport, zoom: number, at: DiagramPoint): DiagramViewport;
  /** Moves the view as the user's move. */
  move(viewport: DiagramViewport): void;
  /** Stops a glide of the view under way. */
  stop(): void;
}
