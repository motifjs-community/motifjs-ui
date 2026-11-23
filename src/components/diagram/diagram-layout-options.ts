import type { DiagramLayoutDirection } from './diagram-layout-direction';
import type { DiagramLayoutType } from './diagram-layout-type';

/** How `Diagram.layout` places the nodes. */
export interface DiagramLayoutOptions {
  /** Layers the connections run across, a tree, or rows. Default: `'layered'`. */
  type?: DiagramLayoutType;
  /** Which way the connections of layers and of a tree run. Default: `'down'`. */
  direction?: DiagramLayoutDirection;
  /** The room between two nodes side by side, in the diagram's units. Default: `40`. */
  nodeGap?: number;
  /** The room between two layers, or two levels of a tree, in the diagram's units. Default: `80`. */
  layerGap?: number;
  /** How many nodes a row of a grid holds. Default: as many as make the grid about as wide as it is high. */
  columns?: number;
  /**
   * The nodes to place, by `id`; a group takes the nodes in it along. Default: every node in no group. A node that may
   * not be dragged stays where it is.
   */
  nodes?: readonly string[];
  /** The nodes glide to their places with the design language's motion. Default: `false`. */
  animate?: boolean;
  /** Fits the nodes into view once they are placed. Default: `false`. */
  fit?: boolean;
}
