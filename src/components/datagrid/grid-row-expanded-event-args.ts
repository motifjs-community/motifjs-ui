/**
 * Occurs after a group, a row's details (`masterDetail`) or the rows below a tree's row (`TreeList`, `'node'`) open
 * or close, by the user or programmatically. See `GridRowExpandingEventArgs`.
 */
export type GridRowExpandedEventArgs =
  | { readonly kind: 'group'; readonly key: readonly unknown[]; readonly row?: undefined }
  | { readonly kind: 'detail' | 'node'; readonly key: unknown; readonly row: unknown };
