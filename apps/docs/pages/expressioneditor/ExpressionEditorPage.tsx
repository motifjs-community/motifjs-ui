import { ApiTable, Code, Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import Checking from './examples/Checking';
import OwnFunctions from './examples/OwnFunctions';
import Programmatic from './examples/Programmatic';
import States from './examples/States';
import Template from './examples/Template';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

const PROPS = [
  ['value', '`Bind<string>`', "`''`", 'The text of the expression or the template. `x-model` provides two-way binding.'],
  ['label', '`Bind<string>`', "`''`", 'The field label. Writing `&Name` assigns Alt+N as the access key.'],
  ['schema', '`Bind<expression.Schema>`', '—', 'The names the expression is given and their types, such as `{ item: \'{ total: number }\' }`. The list of words offers them, and the text is checked against them. Without a schema only the writing is checked.'],
  ['template', '`Bind<boolean>`', '`false`', 'The text is a template: plain text with `{{ … }}` expressions in it.'],
  ['multiline', '`Bind<boolean>`', '`false`', 'The text may run over several lines, and Enter starts a new one. On one line, Enter breaks nothing and a pasted line break becomes a space.'],
  ['rows', '`Bind<number>`', '`3`', 'The number of lines shown with `multiline`.'],
  ['expect', '`Bind<expression.Type | string>`', '—', 'The type the value is wanted as, such as `boolean` for a condition. A text that gives another type is a problem.'],
  ['functions', '`Bind<readonly expression.Function[]>`', '`[]`', 'Functions of the application, besides those of the library. They are offered, checked and described as the library\'s are.'],
  ['placeholder', '`Bind<string>`', "`''`", 'Displayed when the field is empty.'],
  ['suggest', '`Bind<boolean>`', '`true`', 'Offers the words for the caret while typing. Ctrl+Space offers them either way.'],
  ['helpText, hint, prefix, suffix, icon, buttons', 'see TextBox', '', 'Parts common to all fields.'],
  ['readOnly, required, size, variant, stretch', 'see TextBox', '', 'States and appearance common to all fields.'],
  ['rules, error, validateOn, validationGroup', 'see TextBox', '', 'Validation works the same way as for all fields. An error of the text fails it, with its message; a warning does not.'],
  ['enabled / disabled, visible, tabStop, tabIndex', 'see Control', '', 'Properties shared by all controls.'],
];

const PROPERTIES = [
  ['every prop above', 'read/write, reactive', 'Accepts a value or a function, the same as the prop.'],
  ['tree', 'read-only, reactive', 'What the text reads as, a plain JSON tree; `null` while it does not read, or is empty.'],
  ['problems', 'read-only, reactive', 'The problems of the text, errors and warnings, with where they are (`at`), their `code` and `params`.'],
  ['resultType', 'read-only, reactive', 'The type of the value the expression gives, with a `schema`.'],
  ['isValid, validationMessage, validating', 'read-only, reactive', 'The validation result.'],
  ['textAreaPart', 'read-only', 'The native `<textarea>`.'],
  ['selectionStart, selectionEnd', 'read-only', 'Where the selection starts and ends in the text; the caret when nothing is selected.'],
];

const METHODS = [
  ['insertText(text)', '`void`', 'Writes a text over the selection, or at the caret, as typing it would; the browser\'s undo takes it back.'],
  ['showSuggestions()', '`void`', 'Shows the words for the caret, as Ctrl+Space does.'],
  ['closeSuggestions()', '`void`', 'Closes the list of words.'],
  ['problemText(problem)', '`string`', 'The text of a problem in the kit\'s language, with what it names.'],
  ['functionText(fn)', '`string`', 'What a function does: in the kit\'s language for those of the library, its own `description` for the application\'s.'],
  ['validate()', '`Promise<boolean>`', 'Validates the value and displays the result.'],
  ['resetValidation()', '`void`', 'Clears the results of previous validation.'],
  ['focus()', '`boolean`', 'Sets focus on the text.'],
  ['select()', '`void`', 'Selects all text.'],
  ['setSelectionRange(start, end?)', '`void`', 'Selects from `start` to `end`, or puts the caret at `start` alone.'],
];

const EVENTS = [
  ['onValueChanged(e)', 'Occurs when the value changes. `e`: `{ value, previousValue, byUser, source, event? }`.'],
  ['onValidated(e)', 'Occurs when validation finishes. `e`: `{ valid, message, source }`.'],
  ['oninput, onkeydown, onfocusin, onfocusout', 'DOM events from the textarea bubble up to the field.'],
];

const KEYS = [
  ['Ctrl + Space', 'Shows the words that may be written at the caret.'],
  ['Arrow Down, Arrow Up, Page Down, Page Up', 'While the list is open, move the highlight in it.'],
  ['Enter, Tab', 'While the list is open, write the highlighted word. With no list, Enter starts a new line with `multiline` and does nothing on one line.'],
  ['Escape', 'Closes the list, then the box above the caret. The key goes no further while either is open.'],
  ['Alt + key (`&Name`)', 'Moves focus to the field (Control + Option + key on Apple platforms).'],
];

const A11Y = [
  ['Element', 'A native `<textarea>` associated with its `<label>` through `for`; `aria-multiline` says whether it takes several lines. The colored copy under it is hidden from screen readers.'],
  ['List of words', '`aria-autocomplete="list"`. While the list is open, `aria-controls` names it and `aria-activedescendant` the highlighted word, so the focus stays in the text. The list is named "Suggestions".'],
  ['Box above the caret', 'A status region: the call the caret is in and the problem there are read when they change.'],
  ['Errors', 'Color alone does not tell a problem: each has a line under it, and the first error is the field\'s message after validation (`aria-invalid="true"`, a polite live region).'],
];

const HOOKS = [
  ['.mx-field.mx-expression-editor', 'The field. `data-multiline`, `data-problems` while the text has an error, and the field attributes (`data-size`, `data-variant`, `data-invalid`, `data-readonly`, `data-disabled`, `data-filled`).'],
  ['.mx-expression-editor__input', 'The textarea. Its own glyphs are not painted: the copy under it shows the text.'],
  ['.mx-expression-editor__layer', 'The colored copy of the text, under it.'],
  ['.mx-expression-editor__piece[data-kind]', 'A piece of the text: `number`, `text`, `date`, `name`, `function`, `field`, `keyword`, `constant`, `operator`, `punct`, `template`, `mark` or `error`. `data-problem="error"` or `"warning"` draws the line under it.'],
  ['.mx-expression-editor__popup', 'The list of words: `.mx-list`, then `.mx-expression-editor__detail` for the highlighted function.'],
  ['.mx-expression-editor__help', 'The box above the caret: `.mx-expression-editor__signature`, `.mx-expression-editor__param[data-current]`, `.mx-expression-editor__description` and `.mx-expression-editor__help-problem`.'],
];

export default function ExpressionEditorPage() {
  return (
    <>
      <p class="lead">
        <Rich text="A field for an expression of the data layer, or for a template with expressions in it. The text is colored as it is typed, its problems are underlined where they are, the words that may be written at the caret come in a list, and the call the caret is in shows its parameters. It has the label, help text and validation common to all fields." />
      </p>

      <Section anchor="import" title="Import">
        <Code
          code={`
import { ExpressionEditor, type ExpressionEditorProps } from '@motifx-community/ui';
import { expression } from '@motifx-community/data';
`}
        />
        <p>
          <Rich text="The language itself, what it reads and how it works out a value, is the data layer's: see [Expression language](/expressions). The editor reads and checks the text with it; the value is the text." />
        </p>
      </Section>

      <Section anchor="ways" title="Declarative and programmatic">
        <p>
          <Rich text="Every prop accepts a value or a function, and `x-model` provides two-way binding for the text. When you create the component with `new`, set the same properties programmatically." />
        </p>
        <Example files={code('Programmatic.tsx')} stack>
          <Programmatic />
        </Example>
      </Section>

      <Section anchor="checking" title="Schema and problems">
        <p>
          <Rich text="`schema` gives the names an expression may use and their types. The editor checks the text against it as it is typed: an unknown name or field, a function given the wrong arguments, and a value of the wrong type are underlined. A field that may be `null` and is read without `?.` is a warning. `expect` asks for the type of the whole value, as a condition asks for `boolean`." />
        </p>
        <p>
          <Rich text="`problems`, `tree` and `resultType` follow the text. An error fails validation with its text in the kit's language; a warning does not. Here `validateOn` is `input`, so the message shows at once." />
        </p>
        <Example files={code('Checking.tsx', 'order.ts')} stack>
          <Checking />
        </Example>
      </Section>

      <Section anchor="suggestions" title="Words for the caret">
        <p>
          <Rich text="Typing a name, or a dot after a value, opens a list of what may be written there: after a dot the fields of the value, elsewhere the names of the schema, the parameters of the short functions the caret is in, the functions and the words of the language. After a value, the words that join it to the next come. Ctrl+Space opens the list at any place, and `suggest={false}` keeps it closed while typing." />
        </p>
        <p>
          <Rich text="Inside a call, a box above the caret shows the function's parameters, the one being written in bold, and what the function does; when the caret is on a problem, it says the problem." />
        </p>
      </Section>

      <Section anchor="template" title="Templates">
        <p>
          <Rich text="With `template`, the text is plain text with expressions in `{{ … }}`: a mail's subject or body, a message of a step. Only the expressions are checked and completed. `multiline` lets the text run over several lines." />
        </p>
        <Example files={code('Template.tsx', 'order.ts')} stack>
          <Template />
        </Example>
      </Section>

      <Section anchor="functions" title="Functions of the application">
        <p>
          <Rich text="`functions` adds the application's own functions to those of the library. They are offered, checked and described as the library's are; give the same list to `expression.run` to work them out. `insertText` writes a text at the caret, for a list of fields beside the editor." />
        </p>
        <Example files={code('OwnFunctions.tsx', 'order.ts')} stack>
          <OwnFunctions />
        </Example>
      </Section>

      <Section anchor="states" title="Read-only, disabled and required">
        <p>
          <Rich text="Read-only and disabled keep the colors and offer no words." />
        </p>
        <Example files={code('States.tsx', 'order.ts')}>
          <States />
        </Example>
      </Section>

      <Section anchor="keyboard" title="Keyboard">
        <ApiTable head={['Key', 'Description']} rows={KEYS} />
      </Section>

      <Section anchor="a11y" title="Accessibility">
        <ApiTable head={['Topic', 'Details']} rows={A11Y} />
      </Section>

      <Section anchor="i18n" title="Localization">
        <p>
          <Rich text="The problems' texts, what each function of the library does and the name of the list come from `uiLocale.strings` (`expressionProblem…`, `expressionFunction…`, `expressionEditorSuggestions`). The language's own words, its types and function names, stay as they are written." />
        </p>
        <p>
          <Rich text="Outside the editor, `expressionProblemText(problem)` gives the text of a problem in the kit's language, for a list of problems an app shows itself, such as the problems of the expressions of a whole flow." />
        </p>
      </Section>

      <Section anchor="styling" title="Styling">
        <p>
          <Rich text="The colors of the pieces, the problems' lines and the parts of the list and of the box above the caret are units of the editor's tokens (`expression-editor.*`); the font of the text is `expression-editor.font-family`. The copy lies under the text typed, so a design gives its pieces colors and lines only, never a weight or a size that would move the text." />
        </p>
        <ApiTable head={['Hook', 'Description']} rows={HOOKS} />
      </Section>

      <Section anchor="api" title="API reference">
        <h3>
          <Rich text="Props" />
        </h3>
        <ApiTable head={['Prop', 'Type', 'Default', 'Description']} rows={PROPS} />
        <h3>
          <Rich text="Properties" />
        </h3>
        <ApiTable head={['Property', 'Access', 'Description']} rows={PROPERTIES} />
        <h3>
          <Rich text="Methods" />
        </h3>
        <ApiTable head={['Method', 'Returns', 'Description']} rows={METHODS} />
        <h3>
          <Rich text="Events" />
        </h3>
        <ApiTable head={['Event', 'When']} rows={EVENTS} />
      </Section>
    </>
  );
}
