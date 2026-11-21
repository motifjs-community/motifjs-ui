import type { PivotGridField } from './pivot-grid-field';

/** A cell of an export, as the pivot shows it: what `exportPivotGrid`'s `customizeCell` receives as `pivotCell`. */
export interface PivotGridExportCell<T = any> {
  /** Where it stands: the corner over the row headers, a column header, a row header, or a data cell. */
  readonly area: 'corner' | 'column' | 'row' | 'data';
  /** A header's kind: a member, the total of an open member, the grand total, or a data field's title. */
  readonly kind?: 'member' | 'total' | 'grand' | 'dataField';
  /** A header's member: the keys from the top level down; empty for the grand total. */
  readonly path?: readonly unknown[];
  /** A data cell's row and column, and a row header's line, as `onCellClick` names them. */
  readonly rowPath?: readonly unknown[];
  readonly columnPath?: readonly unknown[];
  readonly rowKind?: 'member' | 'total' | 'grand';
  readonly columnKind?: 'member' | 'total' | 'grand';
  /** The data field of a data cell, or of a data field's title. */
  readonly dataField?: PivotGridField<T>;
  /** A data cell's value as it shows it (its display calculation done); a header's text. `null` for an empty cell. */
  readonly value: unknown;
  /** The cell's text as the pivot shows it. */
  readonly text: string;
}
