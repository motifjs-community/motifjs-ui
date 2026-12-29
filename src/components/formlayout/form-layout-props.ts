import type { Bind } from '@motifx/core';
import type { ControlProps } from '../../core/control';
import type { Responsive } from '../../core/responsive';
import type { FieldLabelMode } from '../../parts/field/field-label-mode';
import type { ValidationResult } from '../../parts/validation/validation-result';
import type { FormItem } from './form-item';

/** Props of `FormLayout`. Each prop is also a settable, reactive property. */
export interface FormLayoutProps<T extends object> extends ControlProps {
  /** The object the editors display and change, usually a reactive one. */
  data?: Bind<T | null>;
  items?: Bind<readonly FormItem[]>;
  /**
   * The number of grid columns. The default is `1`, or with `minColumnWidth` as many as fit. Groups and tabs without
   * `columns` of their own take it too. Also per breakpoint of the room the form is laid out in.
   */
  columns?: Bind<Responsive<number>>;
  /**
   * As many columns as fit, each at least this wide (a CSS length), and no more than `columns` when it is given. In
   * groups and tabs without `columns` of their own too. Also per breakpoint.
   */
  minColumnWidth?: Bind<Responsive<string>>;
  /** Passed to every editor. The default is `'top'`. */
  labelMode?: Bind<Responsive<FieldLabelMode>>;
  readOnly?: Bind<boolean>;
  /** Occurs when the form is submitted and every field is valid. */
  onValidSubmit?: (e: { data: T | null; event: Event }) => void;
  /**
   * Occurs after the user changes a field and its value is written to the data object. This is where to
   * show what depends on it (`refresh()`). A field in a group's object comes by its path (`address.city`).
   */
  onFieldChanged?: (e: { field: string; value: unknown; data: T }) => void;
  /** Occurs when the form is submitted and a field is invalid. */
  onInvalidSubmit?: (e: ValidationResult) => void;
}
