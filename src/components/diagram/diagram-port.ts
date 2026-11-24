import type { DiagramSide } from './diagram-side';

/** A point of a node where connections start and end. */
export interface DiagramPort {
  /** Unique among the node's ports. */
  id: string;
  /**
   * The side of the node it stands on, or several: a connection then takes the one that faces its other end best, as
   * a column of a table takes its left or its right.
   */
  side: DiagramSide | readonly DiagramSide[];
  /**
   * Where along the side, from 0 at its left or top end to 1. Default: `0.5`, the middle. A port its kind's content
   * stands beside a part of its own (`context.anchor`) is where that part is.
   */
  offset?: number;
  /** Whether connections start here, end here, or both. Default: `'both'`. */
  direction?: 'source' | 'target' | 'both';
  /** A port with a type connects only to a port of the same type. */
  type?: string;
  /** The most connections the port takes. Default: any number. */
  maxConnections?: number;
  /**
   * A short text for it, such as `yes` and `no` on the ways out of a decision: the `card` kind writes it in a row the
   * port stands beside; on any kind it is the port's tip.
   */
  label?: string;
}
