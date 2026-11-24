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
