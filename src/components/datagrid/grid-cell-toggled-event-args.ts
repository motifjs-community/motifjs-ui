/**
 * Occurs when the check box of a yes/no cell was checked or unchecked: `rows` took `value`. With `saveOnToggle`
 * they are on their way to the backend; `onRowUpdated` and `onSaved` tell when they arrive.
 */
export interface GridCellToggledEventArgs<T> {
  readonly field: string;
  readonly row: T | null;
  readonly rows: readonly T[];
  readonly value: boolean | null;
  readonly previous: boolean | null;
}
