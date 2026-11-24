import type { Bind } from '@motifx/core';
import type { expression } from '@motifx-community/data';
import type { FieldProps } from '../../parts/field/field-props';

/** Props of `ExpressionEditor`, in addition to the field props. Each prop is also a settable, reactive property. */
export interface ExpressionEditorProps extends FieldProps<string> {
  /**
   * The names the expression is given and their types (`{ item: '{ name: text, total: number }' }`): what the list of
   * words offers, and what the expression is checked against. A name it does not give is a problem.
   */
  schema?: Bind<expression.Schema>;
  /** The text is a template: plain text with `{{ … }}` expressions in it. */
  template?: Bind<boolean>;
  /** The text may run over several lines and Enter starts a new one. The default is one line, which Enter does not break. */
  multiline?: Bind<boolean>;
  /** The number of lines shown with `multiline`. The default is `3`. */
  rows?: Bind<number>;
  /** The type the value is wanted as (`boolean` for a condition); one that gives another is a problem. */
  expect?: Bind<expression.Type | string>;
  /** Functions of the application, besides those of the library: offered, checked and described as the library's are. */
  functions?: Bind<readonly expression.Function[]>;
  placeholder?: Bind<string>;
  /** Offers the words for the caret while typing. The default is `true`; Ctrl+Space offers them either way. */
  suggest?: Bind<boolean>;
}
