/**
 * The field panel over the table: an area of chips for each kind of field (filter, data, column and row fields). The
 * user moves a chip from area to area and along its area, by dragging it or by the keys, and turns the order of a row
 * or column field's members by pressing its chip.
 */
export interface PivotGridFieldPanel {
  /** The default is `false`. */
  visible?: boolean;
  /** Each area shows. The defaults are `true`. */
  showFilterFields?: boolean;
  showDataFields?: boolean;
  showColumnFields?: boolean;
  showRowFields?: boolean;
  /** Whether the chips move. The default is `true`; a field's `allowDragging: false` keeps its chip in place anyway. */
  allowFieldDragging?: boolean;
}
