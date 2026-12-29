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
  /**
   * The options of a group appear together under its name, the groups in the order of their first item. Options of no
   * group stand together without a name. Applies to in-memory items only: a data source keeps its order, without groups.
   */
  groupField?: Bind<ItemField<T>>;
  enabledField?: Bind<ItemField<T>>;
  /** Adds a search box at the top of the list. */
  searchEnabled?: Bind<boolean>;
  /** The default is `'contains'` for in-memory items. A data source uses its own `searchOperator`. */
  searchMode?: Bind<'contains' | 'startswith'>;
  /** Customizes how an option is drawn. It can return a cleanup function, run as `host` goes (see `ItemTemplate`). */
  itemTemplate?: Bind<((item: T, host: ComponentBase<HTMLElement>) => (() => void) | void) | null>;
}
