/**
 * Occurs before a row of a tree moves (`TreeList`'s `onRowReordering`): dropped, moved with the keys, or by
 * `moveNode()`. Set `cancel = true` to keep it where it is.
 */
export interface GridRowReorderingEventArgs<T = any> {
  /** The row's key. */
  readonly key: unknown;
  readonly row: T;
  /** The key of the row it goes below; `null` for a root. */
  readonly parentKey: unknown;
  /** Its place among the rows beside it there, from 0. */
  readonly index: number;
  /** The key of the row it was below; `null` for a root. */
  readonly fromParentKey: unknown;
  /** Its place among the rows beside it before, from 0. */
  readonly fromIndex: number;
  cancel: boolean;
}
