import type { Size } from '../../core/measure';
import type { DiagramViewport } from './diagram-viewport';

/** What `DiagramAutoPan` asks of the diagram it pans. */
export interface DiagramAutoPanHost {
  viewport(): DiagramViewport;
  room(): Size;
  move(viewport: DiagramViewport): void;
}
