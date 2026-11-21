import type { data } from '@motifx-community/data';

/** Occurs when a loaded pivot is drawn: after the first load, a reload, or a server's answer for an opened member. */
export interface PivotGridContentReadyEventArgs {
  /** The members of both axes and their values, as the data layer gave them; `null` for a pivot read in parts. */
  readonly result: data.PivotLoadResult | null;
}
