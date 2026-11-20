/** Occurs after a member opened or closed (and, on a server, its children arrived). */
export interface PivotGridExpandedEventArgs {
  readonly area: 'row' | 'column';
  readonly path: readonly unknown[];
  readonly expanded: boolean;
}
