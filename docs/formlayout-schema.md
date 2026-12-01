# FormLayout: From a schema

> Navigation · @motifx-community/ui 0.1.0-beta.24

A form can be made from a schema of its data object: a field for each property, with the editor its type, values and format call for, its title as the label and its description as the help text. The same schema checks the value in the form, in the application and on a server, with the data layer's `jsonSchema`, a subset of JSON Schema.

## Import

```tsx
import { FormLayout, schemaItems } from '@motifx-community/ui';
import { jsonSchema } from '@motifx-community/data';
```

## A form from a schema

`schemaItems` makes the items; put your own after them, such as a button. The data starts from the schema's defaults with `jsonSchema.defaults`, and `jsonSchema.validate` checks the value the form wrote, as a server would. The subject and the body are templates (`x-editor`), and their names come from `options.editorProps`.

```tsx
import { reactive } from '@motifx/core';
import { jsonSchema } from '@motifx-community/data';
import { FormLayout, schemaItems } from '@motifx-community/ui';

/** The settings of a step that sends an email: what the step needs, as a schema the form and a server both read. */
const emailStep: jsonSchema.JsonSchema = {
  type: 'object',
  required: ['account', 'to', 'subject'],
  properties: {
    kind: { const: 'email' },
    account: { type: 'string', title: 'Account', description: 'An email account the server knows by name.', enum: ['sales', 'support'] },
    to: { type: 'array', title: 'To', items: { type: 'string', format: 'email' } },
    subject: { type: 'string', title: 'Subject', maxLength: 120, 'x-editor': 'template' },
    body: { type: 'string', title: 'Body', 'x-editor': 'template', 'x-editorProps': { multiline: true, rows: 4 } },
    priority: { type: 'string', title: 'Priority', enum: ['low', 'normal', 'high'], default: 'normal' },
    retries: { type: 'integer', title: 'Retries', minimum: 0, maximum: 5, default: 2 },
    sendOn: { type: ['string', 'null'], title: 'Send on', format: 'date' },
    reply: {
      type: 'object',
      title: 'Reply to',
      properties: {
        name: { type: 'string', title: 'Name' },
        address: { type: 'string', title: 'Address', format: 'email' },
      },
    },
  },
};

/** The names the templates may use. */
const names = { item: '{ id: number, customer: text, total: number, dueOn: date }' };

/** A form made from the schema, its data started from the schema's defaults, and the same schema checking the value. */
export default function EmailStep() {
  const settings = reactive(jsonSchema.defaults(emailStep) as Record<string, unknown>);
  const s = reactive({ result: '' });
  const items = [...schemaItems(emailStep, { editorProps: { template: { schema: names } } }), { button: { text: 'Check', tone: 'accent' as const, submit: true } }];

  const check = () => {
    const { valid, problems } = jsonSchema.validate(emailStep, settings);
    s.result = valid ? 'The value fits the schema.' : problems.map((p) => `${p.path.join('.')}: ${p.message}`).join('\n');
  };

  return (
    <>
      <FormLayout data={settings} columns={2} items={items} onValidSubmit={check} onInvalidSubmit={check} />
      <pre class="fl-schema-value">{() => JSON.stringify(settings, null, 2)}</pre>
      <pre class="fl-schema-result">{() => s.result}</pre>
    </>
  );
}
```

## What the schema says

| Keyword | In the form | In validate |
| --- | --- | --- |
| `type` | The editor, with `format` and `enum`. | The type of the value. A list of types such as `["string", "null"]` lets the value be `null`. |
| `title, description` | The label and the help text. | — |
| `default` | — | —; `jsonSchema.defaults` starts a value with it. |
| `enum` | A drop-down of the values. | The value is one of them. |
| `const` | Not shown: the value is the data's. | The value is it. |
| `minimum, maximum` | The number box's bounds. | A number at or above, at or below. |
| `minLength, maxLength` | The text box stops at `maxLength`. | The characters of a text. |
| `pattern` | — | A regular expression the text matches somewhere; write `^…$` for the whole text. |
| `format` | A date box for `date` and `date-time`, an email box for `email`. | `date`, `date-time` (with its offset), `email`, `uri`. |
| `required` | The field asks for a value. | The field is there. |
| `properties` | A field each; an object is a group that edits the object in it. | Each field that is there, against its schema. |
| `items` | A list of texts, numbers or values of an `enum` is a tag box. | Each item, against the schema. |
| `x-editor, x-editorProps` | An editor of `FormLayout.editors` by name, and its props. | Not read: keys that start with `x-` are the application's. |

A field the user empties is left out of the data, or written as `null` where its type allows it, so the form and `validate` agree: an empty field that is not required passes both, and a required one fails both. A required text with nothing in it is not there.

## Editors

The editor of a property comes from its schema, in this order:

| Schema | Editor |
| --- | --- |
| `enum` | DropDown (`dropdown`) |
| `boolean` | CheckBox (`checkbox`) |
| `integer, number` | NumberBox (`number`); an integer takes no decimals |
| `string` | TextBox (`text`) |
| `string, format: date` | DateBox (`date`); the value is kept as `2026-01-31` |
| `string, format: date-time` | DateBox (`datetime`); the value is kept with its offset, `2026-01-31T06:30:00.000Z` |
| `string, format: email` | TextBox (`email`) |
| `string, format: uri` | TextBox (`text`, of type `url`) |
| `array of string, number or enum` | TagBox (`tagbox`); typed texts are added, numbers read as numbers |
| `object with properties` | A group with the object's fields |
| `const` | No field |

`x-editor` picks any editor of `FormLayout.editors` instead, by name: `expression` and `template` are the kit's ExpressionEditor, and an application registers its own once (`FormLayout.editors.set('schedule', (props) => new ScheduleEditor(props))`). `x-editorProps` gives that one field its props, and `options.editorProps` gives every field of an editor the same ones. The value still goes through the schema's checks.

## Checks

Each field runs the data layer's `jsonSchema.validate` on its own value with its property's schema, the same check an application or a server makes, and shows the first problem with the kit's text in its language. The editors' own checks come first: a number box's bounds, a date box's dates.

```tsx
const { valid, problems } = jsonSchema.validate(emailStep, settings);
// problems: [{ code: 'required', path: ['subject'], params: { name: 'subject' }, message: 'subject is required.' }]
```

## What is not read

A key the subset does not read is not left out silently. `jsonSchema.check` lists every such key and every key whose value is not what it should be, each where it is; in development, `schemaItems` tells them once, with the properties no editor can hold (a value of two types, a list of objects) and an `x-editor` that is not registered.

```tsx
jsonSchema.check({ type: 'object', additionalProperties: false });
// [{ code: 'unsupportedKeyword', path: ['additionalProperties'],
//    message: 'additionalProperties is not read; the value is not checked against it.' }]
```

## API reference

| Member | Returns | Description |
| --- | --- | --- |
| `schemaItems(schema, options?)` | `FormItem[]` | The items of a form from a schema. `options.editorProps` gives the editors props by their name: `{ template: { schema: names } }`. |
| `jsonSchema.validate(schema, value)` | `{ valid, problems }` | Every problem of a value, each with its `code`, its `path` down to the value, its `params` and its English `message`. |
| `jsonSchema.check(schema)` | `SchemaProblem[]` | The problems of a schema itself: a key that is not read (`unsupportedKeyword`) and a key whose value is not what it should be (`badKeyword`). |
| `jsonSchema.defaults(schema)` | `unknown` | The value a schema starts with: its `const` or `default`, and for an object the fields that have one. |
| `jsonSchema.matchesFormat(format, text)` | `boolean` | Whether a text is in one of the four formats. |
| `jsonSchema.SCHEMA_PROBLEM_TEXTS` | `Record<SchemaProblemCode, string>` | The English text of each problem; an interface gives its own by the code. |

## Feedback

Loading issues…
