/** How `Diagram.toSVG`, `toDataURL` and `toBlob` draw the diagram. */
export interface DiagramExportOptions {
  /** The nodes to draw, by `id`, with the connections between them. Default: every node on the surface. */
  nodes?: readonly string[];
  /** The room around the drawing, in the diagram's units. Default: `16`. */
  padding?: number;
  /** The background: a CSS color, or `'transparent'` for none. Default: the color behind the diagram. */
  background?: string;
  /**
   * How many pixels of a PNG stand for a unit of the diagram. Default: `2`. A drawing too large for the browser to
   * hold as one image is drawn at a smaller scale.
   */
  scale?: number;
}
