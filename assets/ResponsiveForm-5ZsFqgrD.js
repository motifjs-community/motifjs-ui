var e=`import { reactive } from '@motifx/core';\r
import { FormLayout, type FormItem } from '@motifx-community/ui';\r
\r
const countries = [\r
  { value: 'TR', text: 'Türkiye' },\r
  { value: 'DE', text: 'Germany' },\r
  { value: 'FR', text: 'France' },\r
];\r
\r
/** The fields of a customer on two columns: editors by name or by value, a group, a field shown on a condition, a Save button that checks first. */\r
export default function CustomerForm() {\r
  const customer = reactive({\r
    name: 'Ada Lovelace',\r
    email: '',\r
    phone: '',\r
    birthday: null as Date | null,\r
    country: 'TR' as string | null,\r
    city: 'İstanbul',\r
    vip: false,\r
    credit: 1000,\r
    note: '',\r
  });\r
  const s = reactive({ result: '' });\r
\r
  const items: FormItem[] = [\r
    { field: 'name', label: '&Name', required: true },\r
    { field: 'email', label: 'Email', editor: 'email', required: true },\r
    { field: 'phone', label: 'Phone', editorProps: { mask: '(000) 000 00 00', type: 'tel' } },\r
    { field: 'birthday', label: 'Birthday', editor: 'date', editorProps: { max: new Date() } },\r
    {\r
      group: 'Address',\r
      columns: 2,\r
      items: [\r
        { field: 'country', label: 'Country', editor: 'dropdown', editorProps: { items: countries } },\r
        { field: 'city', label: 'City' },\r
      ],\r
    },\r
    { field: 'vip', label: 'VIP customer', editor: 'switch' },\r
    { field: 'credit', label: 'Credit limit', editorProps: { format: { style: 'currency', currency: 'TRY' }, min: 0 }, visible: () => customer.vip },\r
    { field: 'note', label: 'Note', editor: 'textarea', colSpan: 'all' },\r
    { button: { text: 'Save', tone: 'accent', submit: true } },\r
  ];\r
\r
  return (\r
    <>\r
      <FormLayout\r
        data={customer}\r
        columns={2}\r
        items={items}\r
        onValidSubmit={() => (s.result = \`Saved \${customer.name}.\`)}\r
        onInvalidSubmit={(e) => (s.result = \`\${e.invalid.length} field(s) to fix.\`)}\r
      />\r
      <output class="fl-result">{() => s.result}</output>\r
      <output class="fl-data">{() => \`\${customer.name} · \${customer.email || '—'} · \${customer.city} · vip: \${customer.vip}\`}</output>\r
    </>\r
  );\r
}\r
`,t=`import { reactive } from '@motifx/core';\r
import { jsonSchema } from '@motifx-community/data';\r
import { FormLayout, schemaItems } from '@motifx-community/ui';\r
\r
/** The settings of a step that sends an email: what the step needs, as a schema the form and a server both read. */\r
const emailStep: jsonSchema.JsonSchema = {\r
  type: 'object',\r
  required: ['account', 'to', 'subject'],\r
  properties: {\r
    kind: { const: 'email' },\r
    account: { type: 'string', title: 'Account', description: 'An email account the server knows by name.', enum: ['sales', 'support'] },\r
    to: { type: 'array', title: 'To', items: { type: 'string', format: 'email' } },\r
    subject: { type: 'string', title: 'Subject', maxLength: 120, 'x-editor': 'template' },\r
    body: { type: 'string', title: 'Body', 'x-editor': 'template', 'x-editorProps': { multiline: true, rows: 4 } },\r
    priority: { type: 'string', title: 'Priority', enum: ['low', 'normal', 'high'], default: 'normal' },\r
    retries: { type: 'integer', title: 'Retries', minimum: 0, maximum: 5, default: 2 },\r
    sendOn: { type: ['string', 'null'], title: 'Send on', format: 'date' },\r
    reply: {\r
      type: 'object',\r
      title: 'Reply to',\r
      properties: {\r
        name: { type: 'string', title: 'Name' },\r
        address: { type: 'string', title: 'Address', format: 'email' },\r
      },\r
    },\r
  },\r
};\r
\r
/** The names the templates may use. */\r
const names = { item: '{ id: number, customer: text, total: number, dueOn: date }' };\r
\r
/** A form made from the schema, its data started from the schema's defaults, and the same schema checking the value. */\r
export default function EmailStep() {\r
  const settings = reactive(jsonSchema.defaults(emailStep) as Record<string, unknown>);\r
  const s = reactive({ result: '' });\r
  const items = [...schemaItems(emailStep, { editorProps: { template: { schema: names } } }), { button: { text: 'Check', tone: 'accent' as const, submit: true } }];\r
\r
  const check = () => {\r
    const { valid, problems } = jsonSchema.validate(emailStep, settings);\r
    s.result = valid ? 'The value fits the schema.' : problems.map((p) => \`\${p.path.join('.')}: \${p.message}\`).join('\\n');\r
  };\r
\r
  return (\r
    <>\r
      <FormLayout data={settings} columns={2} items={items} onValidSubmit={check} onInvalidSubmit={check} />\r
      <pre class="fl-schema-value">{() => JSON.stringify(settings, null, 2)}</pre>\r
      <pre class="fl-schema-result">{() => s.result}</pre>\r
    </>\r
  );\r
}\r
`,n=`import { createSignal, reactive } from '@motifx/core';\r
import { FormLayout, Panel, Slider, Stack, type FormItem } from '@motifx-community/ui';\r
\r
/**\r
 * A form laid out by the room it is in: drag the width (wider than the page's column, it scrolls sideways). It goes from\r
 * one column with the labels on top to three columns with the labels beside the boxes, and the note takes the whole\r
 * row until there is room for it beside the others.\r
 */\r
export default function ResponsiveForm() {\r
  const s = reactive({ width: 900 });\r
  const order = reactive({ customer: 'Ada Lovelace', email: '', phone: '', city: 'İstanbul', zip: '', note: '' });\r
  const form = createSignal<FormLayout<typeof order> | null>(null);\r
\r
  const items: FormItem[] = [\r
    { field: 'customer', label: 'Customer' },\r
    { field: 'email', label: 'Email', editor: 'email' },\r
    { field: 'phone', label: 'Phone' },\r
    { field: 'city', label: 'City' },\r
    { field: 'zip', label: 'Zip code' },\r
    { field: 'note', label: 'Note', colSpan: { xs: 'all', lg: 1 } },\r
  ];\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center" gap="md">\r
        <Slider label="Width" x-model={() => s.width} min={320} max={1200} step={10} style="inline-size: 16rem" />\r
        <output class="form-breakpoint">{() => \`\${s.width} px, the form at \${form.value?.breakpoint ?? '…'}\`}</output>\r
      </Stack>\r
      <Panel scrollable="horizontal" text="Responsive form" style="inline-size: 100%">\r
        <Panel variant="outline" padding="sm" class="form-responsive" style={() => \`inline-size: \${s.width}px\`}>\r
          <FormLayout data={order} items={items} columns={{ xs: 1, md: 2, lg: 3 }} labelMode={{ xs: 'top', lg: 'side' }} ref={(f: FormLayout<typeof order>) => (form.value = f)} />\r
        </Panel>\r
      </Panel>\r
    </>\r
  );\r
}\r
`;export{t as n,e as r,n as t};