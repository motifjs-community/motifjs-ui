import type { Bind, ComponentBase } from '@motifx/core';
import type { ItemField } from '../../parts/list/item-field';
import type { DropFieldProps } from './drop-field-props';

/** Props of `DropDown`, in addition to the field props. Each prop is also a settable, reactive property. */
export interface DropDownProps<T, V> extends DropFieldProps<T, V> {
  /**
   * The delay, in milliseconds, between the last keystroke in the search box and a data source search. The default is
   * `250`.
   */
  searchDelay?: Bind<number>;
  iconField?: Bind<ItemField<T>>;
  /** Options in the same group appear together under its name. */
  groupField?: Bind<ItemField<T>>;
  enabledField?: Bind<ItemField<T>>;
  /** Adds a search box at the top of the list. */
  searchEnabled?: Bind<boolean>;
  /** The default is `'contains'`. */
  searchMode?: Bind<'contains' | 'startswith'>;
  /** Customizes how an option is drawn. It can return a cleanup function, run as `host` goes (see `ItemTemplate`). */
  itemTemplate?: Bind<((item: T, host: ComponentBase<HTMLElement>) => (() => void) | void) | null>;
}
