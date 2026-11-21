/**
 * How the user resizes columns: by dragging the end of a column's header (a title of the corner for a column of row
 * headers), or with "Width" in its menu and the arrow keys. A data column takes its data field's width: resizing one
 * resizes every column of that data field.
 */
export interface PivotGridColumnResizing {
  /** The default is `true`; a field's `allowResizing: false` keeps its columns as they are anyway. */
  enabled?: boolean;
  /** The least width a column is resized to, in pixels. The default is `48`. */
  minWidth?: number;
  /** The pixels an arrow key resizes by. The default is `10`. */
  step?: number;
  /** The pixels an arrow key resizes by while Shift is held. The default is `1`. */
  fineStep?: number;
}
