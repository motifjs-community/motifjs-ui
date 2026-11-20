import type { data } from '@motifx-community/data';

/**
 * A header cell of an axis: a member over the lines under it, a total or the grand total down to the last level, or a
 * data field's title. Along the axis it covers `span` lines from `line`; across, `depthSpan` levels from `depth`.
 */
export interface PivotHeaderCell {
  readonly line: number;
  readonly span: number;
  /** The level, from 0; the data fields' titles stand one level below the last. */
  readonly depth: number;
  readonly depthSpan: number;
  readonly kind: 'member' | 'total' | 'grand' | 'measure';
  /** The member (the axis root for the grand total). */
  readonly member: data.PivotMember;
  /** A `measure` cell's data field; otherwise -1. */
  readonly measure: number;
  /** Whether the member is open; `null` when it cannot open (the last level, totals and titles). */
  readonly open: boolean | null;
}
