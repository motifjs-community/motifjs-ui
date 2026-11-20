import type { data } from '@motifx-community/data';

/** Occurs when the pivot fails to load. The pivot also shows the error, with a way to try again. */
export interface PivotGridDataErrorEventArgs {
  readonly error: data.DataError;
}
