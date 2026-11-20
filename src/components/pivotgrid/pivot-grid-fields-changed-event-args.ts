import type { PivotGridField } from './pivot-grid-field';

/** Occurs after the fields are arranged anew: by the user in the field panel, or by `fieldOption`. */
export interface PivotGridFieldsChangedEventArgs<T = any> {
  /** The fields as arranged now: `fields` with the changes made since it was given. */
  readonly fields: readonly PivotGridField<T>[];
  /** Whether the user made the change. */
  readonly byUser: boolean;
}
