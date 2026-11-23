import type { DiagramViewport } from './diagram-viewport';

/** Occurs whenever the view of a diagram moves. */
export interface DiagramViewportChangedEventArgs {
  readonly viewport: DiagramViewport;
  readonly previous: DiagramViewport;
  /** `true` when the user panned or zoomed, `false` when code moved the view. */
  readonly byUser: boolean;
}
