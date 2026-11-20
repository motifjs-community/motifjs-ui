import type { data } from '@motifx-community/data';

/**
 * A line of an axis as drawn (a row of the table, or a column): a member, the total of an open member, the grand total,
 * or in the tree layout the line that heads an open member's children.
 */
export interface PivotLine {
  /** The member; the axis root for the grand total. */
  readonly member: data.PivotMember;
  readonly kind: 'member' | 'total' | 'grand' | 'header';
  /** The data field the line shows when the data fields run along this axis; otherwise -1. */
  readonly measure: number;
  /** The member's place along the axis: the lines of one member, one per data field, share it. */
  readonly position: number;
}
