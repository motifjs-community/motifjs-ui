import type { Bind } from '@motifx/core';
import type { Responsive } from '../../core/responsive';
import type { FormItem } from './form-item';

/** A tab of a form item's `tabs`: its caption and its own items, laid out on its `columns`. */
export interface FormTab {
  title: Bind<string>;
  items: readonly FormItem[];
  /** The number of columns of the tab. Not given, those of the grid around the tabs, as for a group. */
  columns?: Responsive<number>;
  visible?: Bind<boolean>;
}
