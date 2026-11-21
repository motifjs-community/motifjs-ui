/**
 * The field chooser: a window with every field in a list that searches, each checked while it is in an area, and the
 * four areas as the field panel has them. The user checks a field into an area or out of every area, and moves it with
 * its chip as in the panel.
 */
export interface PivotGridFieldChooser {
  /** Whether the user can open it: from the field panel's button, and from the pivot's menu. The default is `true`. */
  enabled?: boolean;
  /** The list of every field beside the areas (`'side'`, the default) or over them (`'stacked'`). */
  layout?: 'side' | 'stacked';
  /** Changes apply at once (`'instantly'`, the default), or with OK (`'onDemand'`; Cancel leaves the pivot as it was). */
  applyChangesMode?: 'instantly' | 'onDemand';
  /** The list of every field has a search box. The default is `true`. */
  allowSearch?: boolean;
  /** The window's title. The default is the kit's “Field chooser”. */
  title?: string;
  /** The window's size, in pixels or as CSS. */
  width?: number | string;
  height?: number | string;
}
