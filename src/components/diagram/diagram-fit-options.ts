import type { DiagramViewportOptions } from './diagram-viewport-options';

/** How `Diagram.fit` fits nodes into view. */
export interface DiagramFitOptions extends DiagramViewportOptions {
  /** The nodes to fit, by `id`; all of them by default. */
  nodes?: readonly string[];
  /** The room kept around the nodes, in pixels. Default: `32`. */
  padding?: number;
  /** The smallest zoom the fit takes. Default: the diagram's `minZoom`. */
  minZoom?: number;
  /** The largest zoom the fit takes, so a few nodes are not blown up. Default: `1`, actual size. */
  maxZoom?: number;
}
