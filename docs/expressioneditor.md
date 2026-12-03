# ExpressionEditor

> Editors · @motifx-community/ui 0.1.0-beta.25

A field for an expression of the data layer, or for a template with expressions in it. The text is colored as it is typed, its problems are underlined where they are, the words that may be written at the caret come in a list, and the call the caret is in shows its parameters. It has the label, help text and validation common to all fields.

## Import

```tsx
import { ExpressionEditor, type ExpressionEditorProps } from '@motifx-community/ui';
import { expression } from '@motifx-community/data';
```

The language itself, what it reads and how it works out a value, is the data layer's: see [Expression language](expressions.md). The editor reads and checks the text with it; the value is the text.

## Declarative and programmatic

Every prop accepts a value or a function, and `x-model` provides two-way binding for the text. When you create the component with `new`, set the same properties programmatically.

```tsx
import { reactive } from '@motifx/core';
import { Button, ExpressionEditor, Stack } from '@motifx-community/ui';
import { orderSchema } from './order';

/** A condition bound with x-model, and template fields created with `new` and added programmatically. */
export default function Programmatic() {
  const s = reactive({ when: "item.status = 'late' and item.total > 1000", log: '' });
  let added = 0;
  let host: Stack | null = null;

  const addProgrammatic = () => {
    const subject = new ExpressionEditor({ label: `Subject ${++added}`, template: true, schema: orderSchema, stretch: true });
    subject.value = 'Order {{ item.id }} is late';
    subject.onValueChanged((e) => (s.log = `${subject.label}: ${e.value}`));
    host?.controls.add(subject);
    subject.focus();
  };

  return (
    <>
      <ExpressionEditor label="&When" schema={orderSchema} expect="boolean" x-model={() => s.when} helpText={() => `${s.when.length} characters`} stretch />
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Add a template field programmatically" variant="outline" onclick={addProgrammatic} />
        <output class="ee-log">{() => s.log}</output>
      </Stack>
      <Stack ref={(c: Stack) => (host = c)} />
    </>
  );
}
```

## Schema and problems

`schema` gives the names an expression may use and their types. The editor checks the text against it as it is typed: an unknown name or field, a function given the wrong arguments, and a value of the wrong type are underlined. A field that may be `null` and is read without `?.` is a warning. `expect` asks for the type of the whole value, as a condition asks for `boolean`.

`problems`, `tree` and `resultType` follow the text. An error fails validation with its text in the kit's language; a warning does not. Here `validateOn` is `input`, so the message shows at once.

```tsx
import type { expression } from '@motifx-community/data';

/** The names the examples' expressions are given, and their types. */
export const orderSchema: expression.Schema = {
  item: '{ id: number, customer: text, email: text?, total: number, status: text, dueOn: date, lines: list<{ product: text, quantity: number, price: number }> }',
  rows: 'list<{ id: number, customer: text, total: number, status: text }>',
};

/** Their values. */
export const orderNames = {
  item: {
    id: 1042,
    customer: 'Ada Yılmaz',
    email: null,
    total: 1250,
    status: 'late',
    dueOn: '2026-03-01',
    lines: [
      { product: 'Lamp', quantity: 2, price: 400 },
      { product: 'Shade', quantity: 3, price: 150 },
    ],
  },
  rows: [
    { id: 1041, customer: 'Can Demir', total: 380, status: 'open' },
    { id: 1042, customer: 'Ada Yılmaz', total: 1250, status: 'late' },
    { id: 1043, customer: 'Ece Kaya', total: 2100, status: 'late' },
  ],
};
```

## Words for the caret

Typing a name, or a dot after a value, opens a list of what may be written there: after a dot the fields of the value, elsewhere the names of the schema, the parameters of the short functions the caret is in, the functions and the words of the language. After a value, the words that join it to the next come. Ctrl+Space opens the list at any place, and `suggest={false}` keeps it closed while typing.

Inside a call, a box above the caret shows the function's parameters, the one being written in bold, and what the function does; when the caret is on a problem, it says the problem.

## Templates

With `template`, the text is plain text with expressions in `{{ … }}`: a mail's subject or body, a message of a step. Only the expressions are checked and completed. `multiline` lets the text run over several lines.

```tsx
import type { expression } from '@motifx-community/data';

/** The names the examples' expressions are given, and their types. */
export const orderSchema: expression.Schema = {
  item: '{ id: number, customer: text, email: text?, total: number, status: text, dueOn: date, lines: list<{ product: text, quantity: number, price: number }> }',
  rows: 'list<{ id: number, customer: text, total: number, status: text }>',
};

/** Their values. */
export const orderNames = {
  item: {
    id: 1042,
    customer: 'Ada Yılmaz',
    email: null,
    total: 1250,
    status: 'late',
    dueOn: '2026-03-01',
    lines: [
      { product: 'Lamp', quantity: 2, price: 400 },
      { product: 'Shade', quantity: 3, price: 150 },
    ],
  },
  rows: [
    { id: 1041, customer: 'Can Demir', total: 380, status: 'open' },
    { id: 1042, customer: 'Ada Yılmaz', total: 1250, status: 'late' },
    { id: 1043, customer: 'Ece Kaya', total: 2100, status: 'late' },
  ],
};
```

## Functions of the application

`functions` adds the application's own functions to those of the library. They are offered, checked and described as the library's are; give the same list to `expression.run` to work them out. `insertText` writes a text at the caret, for a list of fields beside the editor.

```tsx
import type { expression } from '@motifx-community/data';

/** The names the examples' expressions are given, and their types. */
export const orderSchema: expression.Schema = {
  item: '{ id: number, customer: text, email: text?, total: number, status: text, dueOn: date, lines: list<{ product: text, quantity: number, price: number }> }',
  rows: 'list<{ id: number, customer: text, total: number, status: text }>',
};

/** Their values. */
export const orderNames = {
  item: {
    id: 1042,
    customer: 'Ada Yılmaz',
    email: null,
    total: 1250,
    status: 'late',
    dueOn: '2026-03-01',
    lines: [
      { product: 'Lamp', quantity: 2, price: 400 },
      { product: 'Shade', quantity: 3, price: 150 },
    ],
  },
  rows: [
    { id: 1041, customer: 'Can Demir', total: 380, status: 'open' },
    { id: 1042, customer: 'Ada Yılmaz', total: 1250, status: 'late' },
    { id: 1043, customer: 'Ece Kaya', total: 2100, status: 'late' },
  ],
};
```

## Read-only, disabled and required

Read-only and disabled keep the colors and offer no words.

```tsx
import type { expression } from '@motifx-community/data';

/** The names the examples' expressions are given, and their types. */
export const orderSchema: expression.Schema = {
  item: '{ id: number, customer: text, email: text?, total: number, status: text, dueOn: date, lines: list<{ product: text, quantity: number, price: number }> }',
  rows: 'list<{ id: number, customer: text, total: number, status: text }>',
};

/** Their values. */
export const orderNames = {
  item: {
    id: 1042,
    customer: 'Ada Yılmaz',
    email: null,
    total: 1250,
    status: 'late',
    dueOn: '2026-03-01',
    lines: [
      { product: 'Lamp', quantity: 2, price: 400 },
      { product: 'Shade', quantity: 3, price: 150 },
    ],
  },
  rows: [
    { id: 1041, customer: 'Can Demir', total: 380, status: 'open' },
    { id: 1042, customer: 'Ada Yılmaz', total: 1250, status: 'late' },
    { id: 1043, customer: 'Ece Kaya', total: 2100, status: 'late' },
  ],
};
```

## Keyboard

| Key | Description |
| --- | --- |
| `Ctrl + Space` | Shows the words that may be written at the caret. |
| `Arrow Down, Arrow Up, Page Down, Page Up` | While the list is open, move the highlight in it. |
| `Enter, Tab` | While the list is open, write the highlighted word. With no list, Enter starts a new line with `multiline` and does nothing on one line. |
| `Escape` | Closes the list, then the box above the caret. The key goes no further while either is open. |
| `Alt + key (`&Name`)` | Moves focus to the field (Control + Option + key on Apple platforms). |

## Accessibility

| Topic | Details |
| --- | --- |
| `Element` | A native `<textarea>` associated with its `<label>` through `for`; `aria-multiline` says whether it takes several lines. The colored copy under it is hidden from screen readers. |
| `List of words` | `aria-autocomplete="list"`. While the list is open, `aria-controls` names it and `aria-activedescendant` the highlighted word, so the focus stays in the text. The list is named "Suggestions". |
| `Box above the caret` | A status region: the call the caret is in and the problem there are read when they change. |
| `Errors` | Color alone does not tell a problem: each has a line under it, and the first error is the field's message after validation (`aria-invalid="true"`, a polite live region). |

## Localization

The problems' texts, what each function of the library does and the name of the list come from `uiLocale.strings` (`expressionProblem…`, `expressionFunction…`, `expressionEditorSuggestions`). The language's own words, its types and function names, stay as they are written.

Outside the editor, `expressionProblemText(problem)` gives the text of a problem in the kit's language, for a list of problems an app shows itself, such as the problems of the expressions of a whole flow.

## Styling

The colors of the pieces, the problems' lines and the parts of the list and of the box above the caret are units of the editor's tokens (`expression-editor.*`); the font of the text is `expression-editor.font-family`. The copy lies under the text typed, so a design gives its pieces colors and lines only, never a weight or a size that would move the text.

| Hook | Description |
| --- | --- |
| `.mx-field.mx-expression-editor` | The field. `data-multiline`, `data-problems` while the text has an error, and the field attributes (`data-size`, `data-variant`, `data-invalid`, `data-readonly`, `data-disabled`, `data-filled`). |
| `.mx-expression-editor__input` | The textarea. Its own glyphs are not painted: the copy under it shows the text. |
| `.mx-expression-editor__layer` | The colored copy of the text, under it. |
| `.mx-expression-editor__piece[data-kind]` | A piece of the text: `number`, `text`, `date`, `name`, `function`, `field`, `keyword`, `constant`, `operator`, `punct`, `template`, `mark` or `error`. `data-problem="error"` or `"warning"` draws the line under it. |
| `.mx-expression-editor__popup` | The list of words: `.mx-list`, then `.mx-expression-editor__detail` for the highlighted function. |
| `.mx-expression-editor__help` | The box above the caret: `.mx-expression-editor__signature`, `.mx-expression-editor__param[data-current]`, `.mx-expression-editor__description` and `.mx-expression-editor__help-problem`. |

## API reference

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `Bind<string>` | `''` | The text of the expression or the template. `x-model` provides two-way binding. |
| `label` | `Bind<string>` | `''` | The field label. Writing `&Name` assigns Alt+N as the access key. |
| `schema` | `Bind<expression.Schema>` | — | The names the expression is given and their types, such as `{ item: '{ total: number }' }`. The list of words offers them, and the text is checked against them. Without a schema only the writing is checked. |
| `template` | `Bind<boolean>` | `false` | The text is a template: plain text with `{{ … }}` expressions in it. |
| `multiline` | `Bind<boolean>` | `false` | The text may run over several lines, and Enter starts a new one. On one line, Enter breaks nothing and a pasted line break becomes a space. |
| `rows` | `Bind<number>` | `3` | The number of lines shown with `multiline`. |
| `expect` | `Bind<expression.Type \| string>` | — | The type the value is wanted as, such as `boolean` for a condition. A text that gives another type is a problem. |
| `functions` | `Bind<readonly expression.Function[]>` | `[]` | Functions of the application, besides those of the library. They are offered, checked and described as the library's are. |
| `placeholder` | `Bind<string>` | `''` | Displayed when the field is empty. |
| `suggest` | `Bind<boolean>` | `true` | Offers the words for the caret while typing. Ctrl+Space offers them either way. |
| `helpText, hint, prefix, suffix, icon, buttons` | see TextBox |  | Parts common to all fields. |
| `readOnly, required, size, variant, stretch` | see TextBox |  | States and appearance common to all fields. |
| `rules, error, validateOn, validationGroup` | see TextBox |  | Validation works the same way as for all fields. An error of the text fails it, with its message; a warning does not. |
| `enabled / disabled, visible, tabStop, tabIndex` | see Control |  | Properties shared by all controls. |

### Properties

| Property | Access | Description |
| --- | --- | --- |
| `every prop above` | read/write, reactive | Accepts a value or a function, the same as the prop. |
| `tree` | read-only, reactive | What the text reads as, a plain JSON tree; `null` while it does not read, or is empty. |
| `problems` | read-only, reactive | The problems of the text, errors and warnings, with where they are (`at`), their `code` and `params`. |
| `resultType` | read-only, reactive | The type of the value the expression gives, with a `schema`. |
| `isValid, validationMessage, validating` | read-only, reactive | The validation result. |
| `textAreaPart` | read-only | The native `<textarea>`. |
| `selectionStart, selectionEnd` | read-only | Where the selection starts and ends in the text; the caret when nothing is selected. |

### Methods

| Method | Returns | Description |
| --- | --- | --- |
| `insertText(text)` | `void` | Writes a text over the selection, or at the caret, as typing it would; the browser's undo takes it back. |
| `showSuggestions()` | `void` | Shows the words for the caret, as Ctrl+Space does. |
| `closeSuggestions()` | `void` | Closes the list of words. |
| `problemText(problem)` | `string` | The text of a problem in the kit's language, with what it names. |
| `functionText(fn)` | `string` | What a function does: in the kit's language for those of the library, its own `description` for the application's. |
| `validate()` | `Promise<boolean>` | Validates the value and displays the result. |
| `resetValidation()` | `void` | Clears the results of previous validation. |
| `focus()` | `boolean` | Sets focus on the text. |
| `select()` | `void` | Selects all text. |
| `setSelectionRange(start, end?)` | `void` | Selects from `start` to `end`, or puts the caret at `start` alone. |

### Events

| Event | When |
| --- | --- |
| `onValueChanged(e)` | Occurs when the value changes. `e`: `{ value, previousValue, byUser, source, event? }`. |
| `onValidated(e)` | Occurs when validation finishes. `e`: `{ valid, message, source }`. |
| `oninput, onkeydown, onfocusin, onfocusout` | DOM events from the textarea bubble up to the field. |

## Feedback

Loading issues…

## Example files

`Checking.tsx`

```tsx
import { reactive } from '@motifx/core';
import { expression } from '@motifx-community/data';
import { ExpressionEditor } from '@motifx-community/ui';
import { orderNames, orderSchema } from './order';

/** Checked against the schema as it is typed: the problems where they are, the type it gives, and its value. */
export default function Checking() {
  const s = reactive({ text: "count(filter(rows, r => r.status = 'late')) > 0 and item.emial = null" });
  let editor: ExpressionEditor | null = null;

  // Read with the text, so they follow it from the first value on.
  const problems = () => (void s.text, (editor?.problems ?? []).map((p) => `${p.severity} at ${p.at[0]}–${p.at[1]}: ${editor!.problemText(p)}`).join('\n'));
  const type = () => (void s.text, editor?.resultType ? expression.typeText(editor.resultType) : '—');

  const value = () => {
    try {
      return JSON.stringify(expression.run(s.text, orderNames));
    } catch (e) {
      return e instanceof expression.ExpressionError ? `${e.code}: ${e.message}` : String(e);
    }
  };

  return (
    <>
      <ExpressionEditor ref={(c: ExpressionEditor) => (editor = c)} label="Condition" schema={orderSchema} expect="boolean" validateOn="input" x-model={() => s.text} stretch />
      <pre class="ee-problems" tabindex="0" aria-label="The problems">
        {() => problems() || 'No problems'}
      </pre>
      <output class="ee-type">{() => `Type: ${type()}`}</output>
      <output class="ee-value">{() => `Value: ${value()}`}</output>
    </>
  );
}
```

`order.ts`

```tsx
import type { expression } from '@motifx-community/data';

/** The names the examples' expressions are given, and their types. */
export const orderSchema: expression.Schema = {
  item: '{ id: number, customer: text, email: text?, total: number, status: text, dueOn: date, lines: list<{ product: text, quantity: number, price: number }> }',
  rows: 'list<{ id: number, customer: text, total: number, status: text }>',
};

/** Their values. */
export const orderNames = {
  item: {
    id: 1042,
    customer: 'Ada Yılmaz',
    email: null,
    total: 1250,
    status: 'late',
    dueOn: '2026-03-01',
    lines: [
      { product: 'Lamp', quantity: 2, price: 400 },
      { product: 'Shade', quantity: 3, price: 150 },
    ],
  },
  rows: [
    { id: 1041, customer: 'Can Demir', total: 380, status: 'open' },
    { id: 1042, customer: 'Ada Yılmaz', total: 1250, status: 'late' },
    { id: 1043, customer: 'Ece Kaya', total: 2100, status: 'late' },
  ],
};
```

`Template.tsx`

```tsx
import { reactive } from '@motifx/core';
import { expression } from '@motifx-community/data';
import { ExpressionEditor } from '@motifx-community/ui';
import { orderNames, orderSchema } from './order';

/** A template over several lines: plain text with expressions in {{ }}, and the text it writes. */
export default function Template() {
  const s = reactive({
    text: "Dear {{ item.customer }},\nyour order {{ item.id }} of {{ format(item.total, '#,##0.00', 'en-US') }} is {{ diffDays(item.dueOn, today()) }} days late.\nIt has {{ count(item.lines) }} lines: {{ join(map(item.lines, l => l.product), ', ') }}.",
  });

  const written = () => {
    try {
      return expression.render(s.text, orderNames, { now: new Date('2026-03-10T09:00:00Z'), timeZone: 'UTC' });
    } catch (e) {
      return e instanceof expression.ExpressionError ? e.message : String(e);
    }
  };

  return (
    <>
      <ExpressionEditor label="Message" template multiline rows={4} schema={orderSchema} x-model={() => s.text} stretch />
      <pre class="ee-written">{() => written()}</pre>
    </>
  );
}
```

`OwnFunctions.tsx`

```tsx
import { reactive } from '@motifx/core';
import { expression } from '@motifx-community/data';
import { Button, ExpressionEditor, Stack } from '@motifx-community/ui';
import { orderNames, orderSchema } from './order';

/** A function of the application: offered, checked and described as the library's are. */
const vat: expression.Function = {
  name: 'vat',
  category: 'number',
  params: [
    { name: 'amount', kinds: ['number'] },
    { name: 'rate', kinds: ['number'], optional: true },
  ],
  returns: () => ({ name: 'number' }),
  run: ([amount, rate]) => Math.round((amount as number) * ((rate as number | undefined) ?? 0.2) * 100) / 100,
  description: 'The value added tax of an amount, at a rate (0.2 when none is given).',
  example: 'vat(item.total)',
};

const FIELDS = ['item.total', 'item.customer', 'item.dueOn', 'count(item.lines)'];

/** The application's function, and buttons that write a field at the caret. */
export default function OwnFunctions() {
  const s = reactive({ text: 'item.total + vat(item.total)' });
  let editor: ExpressionEditor | null = null;

  const value = () => {
    try {
      return JSON.stringify(expression.run(s.text, orderNames, { functions: [vat] }));
    } catch (e) {
      return e instanceof expression.ExpressionError ? e.message : String(e);
    }
  };

  return (
    <>
      <ExpressionEditor ref={(c: ExpressionEditor) => (editor = c)} label="Total with tax" schema={orderSchema} functions={[vat]} expect="number" x-model={() => s.text} stretch />
      <Stack orientation="horizontal" wrap>
        {FIELDS.map((field) => (
          <Button key={field} text={field} variant="outline" size="sm" onclick={() => editor?.insertText(field)} />
        ))}
      </Stack>
      <output class="ee-value">{() => `Value: ${value()}`}</output>
    </>
  );
}
```

`States.tsx`

```tsx
import { ExpressionEditor } from '@motifx-community/ui';
import { orderSchema } from './order';

/** Read-only and disabled keep the colors; required fails while it is empty. */
export default function States() {
  return (
    <>
      <ExpressionEditor label="Read-only" schema={orderSchema} value="sum(rows, r => r.total)" readOnly />
      <ExpressionEditor label="Disabled" schema={orderSchema} value="item.total * 1.2" disabled />
      <ExpressionEditor label="Required" schema={orderSchema} required placeholder="item.total > 0" />
    </>
  );
}
```
