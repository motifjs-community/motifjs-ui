import type { Bind } from '@motifx/core';
import type { DropFieldProps } from '../dropdown/drop-field-props';
import type { GridColumnItem } from '../datagrid/grid-column-item';
import type { GridSettingsProps } from '../datagrid/grid-settings-props';

/** Props of `GridLookup`, in addition to the field props. Each prop is also a settable, reactive property. */
export interface GridLookupProps<T, V> extends DropFieldProps<T, V> {
  /** The columns of the grid, as in `DataGrid`. Columns given later show the next time the popup opens. */
  columns?: Bind<readonly GridColumnItem<T>[]>;
  /**
   * Settings of the grid, as in `DataGrid`, each a value or a function. The filter row is on, and the column menu,
   * moving and choosing columns and the row status column are off, unless set here. The grid never edits, and it
   * selects the one row of the value. Read once, when the popup first opens.
   */
  settings?: GridSettingsProps;
  /** The width of the popup, a CSS length. The default comes from the `grid-lookup.popup-width` token. */
  popupWidth?: Bind<string>;
  /** The height of the popup, a CSS length. The default comes from the `grid-lookup.popup-height` token. */
  popupHeight?: Bind<string>;
}
