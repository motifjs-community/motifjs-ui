import type { Bind, ComponentBase } from '@motifx/core';
import type { data } from '@motifx-community/data';
import type { FieldProps } from '../../parts/field/field-props';
import type { NormalizeKey } from '../../parts/data/normalize-key';
import type { ItemField } from '../../parts/list/item-field';
import type { PopupCloseReason } from '../../parts/popup/popup-close-reason';

/** Props of a field that shows one item and opens a popup to choose it, in addition to the field props. Each prop is also a settable, reactive property. */
export interface DropFieldProps<T, V> extends FieldProps<V | null> {
  /** Plain values, `DropDownItem` objects, or custom objects read through the `…Field` props. A function is tracked. */
  items?: Bind<readonly T[]>;
  /** Items from the data layer, searched using its `searchFields`. This takes precedence over `items`. */
  dataSource?: Bind<data.DataSource<T, unknown> | null>;
  /**
   * The display text for the value while its item is requested from `dataSource`, shown immediately instead of
   * waiting. Use it when a record already has the name: `valueText={() => order.customerName}`.
   */
  valueText?: Bind<string>;
  /** The default is `'text'` for an object item, and the item itself otherwise. */
  textField?: Bind<ItemField<T>>;
  /** The default is `'value'` when the object has one, and the item itself otherwise. */
  valueField?: Bind<ItemField<T>>;
  /**
   * Values equal once normalized are one value (`NormalizeKey`). Without it, the item of a value a data source compares
   * its own way (`'A  '` for `'A'`, a different case) is still found: the source is asked for it and decides.
   */
  normalizeKey?: Bind<NormalizeKey>;
  placeholder?: Bind<string>;
  clearButton?: Bind<boolean>;
  /**
   * Customizes how the selected item is drawn in the field, into a `host` made for each drawing. It can return a
   * cleanup function, run as `host` goes: the value drawn again or the box gone (see `ItemTemplate`).
   */
  fieldTemplate?: Bind<((item: T, host: ComponentBase<HTMLElement>) => (() => void) | void) | null>;
  /** The popup is at least as wide as the field. The default is `true`. */
  matchWidth?: Bind<boolean>;
  onOpened?: () => void;
  onClosed?: (reason: PopupCloseReason) => void;
}
