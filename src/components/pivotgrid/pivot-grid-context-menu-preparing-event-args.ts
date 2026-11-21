import type { EventArgs } from '@motifx/core';
import type { MenuItem } from '../../parts/menu/menu-item';
import type { PivotGridCellContext } from './pivot-grid-cell-context';
import type { PivotGridField } from './pivot-grid-field';

/**
 * Occurs before the pivot's menu opens, on a right click, a long press, the Menu key or Shift and F10: on a row or
 * column header, a title in the corner, or a data cell. Change `items` (add, remove or reorder). Set `cancel = true` to
 * open nothing; the menu opens only if `items` has items.
 */
export interface PivotGridContextMenuPreparingEventArgs<T = any> extends EventArgs {
  /** Where it opens: a row header, a column header, the corner, or a data cell. */
  readonly area: 'row' | 'column' | 'corner' | 'data';
  /** On a header: a member, the total of an open member, the grand total, or a data field's title. */
  readonly kind?: 'member' | 'total' | 'grand' | 'dataField';
  /** On a header, its member's keys from the top level down; empty for the grand total. */
  readonly path?: readonly unknown[];
  /** The field of the header's level or of the corner's title, or the data field of a title. */
  readonly field?: PivotGridField<T>;
  /** On a data cell, the cell as `onCellClick` has it. */
  readonly cell?: PivotGridCellContext<T>;
  items: MenuItem[];
}
