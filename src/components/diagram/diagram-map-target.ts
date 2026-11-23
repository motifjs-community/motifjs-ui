import type { Event as MotifEvent } from '@motifx/core';
import type { DiagramCenterOptions } from './diagram-center-options';
import type { DiagramDrawnNode } from './diagram-drawn-node';
import type { DiagramNode } from './diagram-node';
import type { DiagramPoint } from './diagram-point';
import type { DiagramRect } from './diagram-rect';
import type { DiagramViewport } from './diagram-viewport';
import type { DiagramViewportOptions } from './diagram-viewport-options';

/** What a map reads of a diagram and moves its view with: every `Diagram`, whatever its nodes and connections are. */
export interface DiagramMapTarget {
  readonly isDisposed: boolean;
  readonly viewport: DiagramViewport;
  readonly visibleArea: DiagramRect;
  readonly selectedNodes: readonly DiagramNode[];
  readonly minZoom: number;
  readonly maxZoom: number;
  readonly pannable: boolean;
  readonly zoomable: boolean;
  readonly onContentChanged: MotifEvent<void>;
  readonly onViewportChanged: MotifEvent<unknown>;
  readonly onSelectionChanged: MotifEvent<unknown>;
  drawnNodes(): readonly DiagramDrawnNode[];
  centerOn(target: string | DiagramPoint, options?: DiagramCenterOptions): void;
  setViewport(viewport: DiagramViewport, options?: DiagramViewportOptions): void;
  zoomIn(options?: DiagramViewportOptions): void;
  zoomOut(options?: DiagramViewportOptions): void;
}
