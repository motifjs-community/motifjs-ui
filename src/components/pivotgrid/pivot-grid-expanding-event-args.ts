/** Occurs before a member opens or closes; `cancel` keeps it as it is. */
export interface PivotGridExpandingEventArgs {
  readonly area: 'row' | 'column';
  /** The member's keys from the top level down. */
  readonly path: readonly unknown[];
  /** `true` when it opens. */
  readonly expanded: boolean;
  cancel: boolean;
}
