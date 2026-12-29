import type { Bind, ComponentBase } from '@motifx/core';
import type { Responsive } from '../../core/responsive';
import type { ButtonProps } from '../button/button-props';
import type { ValidationRule } from '../../parts/validation/validation-rule';
import type { FormEditorFactory } from './form-editor-factory';
import type { FormEditorType } from './form-editor-type';
import type { FormTab } from './form-tab';
import type { FormTemplateContext } from './form-template-context';

/**
 * One entry of a form: a field of the data object with its editor, a group of items under a
 * caption, tabs of items, a button, or any custom component.
 */
export interface FormItem {
  /**
   * The property of the data object that the editor displays and changes. On a group, the property that holds the
   * object its items edit (`address`, its items `city` and `zip`), made when one of them is changed.
   */
  field?: string;
  label?: Bind<string>;
  /**
   * The editor, by name, or by the type of the value when omitted. A function creates the editor from
   * the props a named editor receives (`label`, `value`, `onValueChanged`, `validationGroup`, `rules` …),
   * so any component that accepts them can be an editor.
   */
  editor?: FormEditorType | FormEditorFactory;
  /** The editor's props: `items`, `min`, `mask`… */
  editorProps?: Record<string, unknown>;
  required?: Bind<boolean>;
  rules?: Bind<readonly ValidationRule[]>;
  helpText?: Bind<string>;
  /** The number of columns it spans. Use `'all'` for the whole row, which it also takes with fewer columns than it spans. Also per breakpoint of the room the form is laid out in. */
  colSpan?: Responsive<number | 'all'>;
  visible?: Bind<boolean>;
  enabled?: Bind<boolean>;
  readOnly?: Bind<boolean>;
  /** A caption over `items`, which are laid out on `columns`. */
  group?: Bind<string>;
  items?: readonly FormItem[];
  /**
   * The number of columns of a group. Not given, a group across the whole row has the columns of the grid around it,
   * and one with a `colSpan` as many as it spans; with the form's `minColumnWidth`, no more than fit.
   */
  columns?: Responsive<number>;
  /** Tabs, each with its own items, all of which are validated with the form. */
  tabs?: readonly FormTab[];
  /** A button. `submit` submits the form once it passes validation. */
  button?: ButtonProps & { submit?: boolean };
  /** Any component, created for this item with the form's data, the item's field and its validation group. */
  template?: (context: FormTemplateContext) => ComponentBase;
}
