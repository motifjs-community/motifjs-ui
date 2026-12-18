import{er as e,n as t,rr as n,tr as r}from"./next-id-DbvtDfrt.js";import{i,n as a,o,r as s,t as c}from"./docs-DbRScy4v.js";import{t as l}from"./sources-BXVvOiIY.js";import{n as u}from"./dist-Cx78bF5W.js";import{t as d}from"./ExpressionEditor-CMtBc5wS.js";import{t as f}from"./Stack-DWR3HM66.js";var p={item:`{ id: number, customer: text, email: text?, total: number, status: text, dueOn: date, lines: list<{ product: text, quantity: number, price: number }> }`,rows:`list<{ id: number, customer: text, total: number, status: text }>`},m={item:{id:1042,customer:`Ada Yılmaz`,email:null,total:1250,status:`late`,dueOn:`2026-03-01`,lines:[{product:`Lamp`,quantity:2,price:400},{product:`Shade`,quantity:3,price:150}]},rows:[{id:1041,customer:`Can Demir`,total:380,status:`open`},{id:1042,customer:`Ada Yılmaz`,total:1250,status:`late`},{id:1043,customer:`Ece Kaya`,total:2100,status:`late`}]};function h(){let t=n({text:`count(filter(rows, r => r.status = 'late')) > 0 and item.emial = null`}),i=null,a=()=>(t.text,(i?.problems??[]).map(e=>`${e.severity} at ${e.at[0]}–${e.at[1]}: ${i.problemText(e)}`).join(`
`)),o=()=>(t.text,i?.resultType?u.typeText(i.resultType):`—`),s=()=>{try{return JSON.stringify(u.run(t.text,m))}catch(e){return e instanceof u.ExpressionError?`${e.code}: ${e.message}`:String(e)}};return r({initializeComponent:n=>{{let r=e(d,{ref:e=>i=e,label:`Condition`,schema:p,expect:`boolean`,validateOn:`input`,stretch:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>t.text,e=>{let n=t;n!=null&&typeof n.text!=`function`&&(n.text=e)})}},childs:[]});n.controls.add(r);let c=e(`pre`,{initializeComponent:e=>{e.attr.add({tabindex:`0`,"aria-label":`The problems`}),e.class.add(`ee-problems`),e.bindings.method(()=>a()||`No problems`)}},1);n.controls.add(c);let l=e(`output`,{initializeComponent:e=>{e.class.add(`ee-type`),e.bindings.method(()=>`Type: ${o()}`)}},1);n.controls.add(l);let u=e(`output`,{initializeComponent:e=>{e.class.add(`ee-value`),e.bindings.method(()=>`Value: ${s()}`)}},1);n.controls.add(u)}}})}var g={name:`vat`,category:`number`,params:[{name:`amount`,kinds:[`number`]},{name:`rate`,kinds:[`number`],optional:!0}],returns:()=>({name:`number`}),run:([e,t])=>Math.round(e*(t??.2)*100)/100,description:`The value added tax of an amount, at a rate (0.2 when none is given).`,example:`vat(item.total)`},_=[`item.total`,`item.customer`,`item.dueOn`,`count(item.lines)`];function v(){let i=n({text:`item.total + vat(item.total)`}),a=null,o=()=>{try{return JSON.stringify(u.run(i.text,m,{functions:[g]}))}catch(e){return e instanceof u.ExpressionError?e.message:String(e)}};return r({initializeComponent:n=>{{let r=e(d,{ref:e=>a=e,label:`Total with tax`,schema:p,functions:[g],expect:`number`,stretch:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>i.text,e=>{let t=i;t!=null&&typeof t.text!=`function`&&(t.text=e)})}},childs:[]});n.controls.add(r);let s=e(f,{orientation:`horizontal`,wrap:!0,runover:{},childs:[e({initializeComponent:n=>{n.bindings.list(()=>_??[],n=>e(t,{indexkey:()=>n,text:n,variant:`outline`,size:`sm`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>a?.insertText(n))}},childs:[]}))}})]});n.controls.add(s);let c=e(`output`,{initializeComponent:e=>{e.class.add(`ee-value`),e.bindings.method(()=>`Value: ${o()}`)}},1);n.controls.add(c)}}})}function y(){let i=n({when:`item.status = 'late' and item.total > 1000`,log:``}),a=0,o=null,s=()=>{let e=new d({label:`Subject ${++a}`,template:!0,schema:p,stretch:!0});e.value=`Order {{ item.id }} is late`,e.onValueChanged(t=>i.log=`${e.label}: ${t.value}`),o?.controls.add(e),e.focus()};return r({initializeComponent:n=>{{let r=e(d,{label:`&When`,schema:p,expect:`boolean`,helpText:()=>`${i.when.length} characters`,stretch:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>i.when,e=>{let t=i;t!=null&&typeof t.when!=`function`&&(t.when=e)})}},childs:[]});n.controls.add(r);let a=e(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(t,{text:`Add a template field programmatically`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,s)}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`ee-log`),e.bindings.method(()=>i.log)}},1)]});n.controls.add(a);let c=e(f,{ref:e=>o=e,runover:{},childs:[]});n.controls.add(c)}}})}function b(){return r({initializeComponent:t=>{{let n=e(d,{label:`Read-only`,schema:p,value:`sum(rows, r => r.total)`,readOnly:!0,runover:{},childs:[]});t.controls.add(n);let r=e(d,{label:`Disabled`,schema:p,value:`item.total * 1.2`,disabled:!0,runover:{},childs:[]});t.controls.add(r);let i=e(d,{label:`Required`,schema:p,required:!0,placeholder:`item.total > 0`,runover:{},childs:[]});t.controls.add(i)}}})}function x(){let t=n({text:`Dear {{ item.customer }},
your order {{ item.id }} of {{ format(item.total, '#,##0.00', 'en-US') }} is {{ diffDays(item.dueOn, today()) }} days late.
It has {{ count(item.lines) }} lines: {{ join(map(item.lines, l => l.product), ', ') }}.`}),i=()=>{try{return u.render(t.text,m,{now:new Date(`2026-03-10T09:00:00Z`),timeZone:`UTC`})}catch(e){return e instanceof u.ExpressionError?e.message:String(e)}};return r({initializeComponent:n=>{{let r=e(d,{label:`Message`,template:!0,multiline:!0,rows:4,schema:p,stretch:!0,runover:{initializeComponent:e=>{e.bindings.model(()=>t.text,e=>{let n=t;n!=null&&typeof n.text!=`function`&&(n.text=e)})}},childs:[]});n.controls.add(r);let a=e(`pre`,{initializeComponent:e=>{e.class.add(`ee-written`),e.bindings.method(()=>i())}},1);n.controls.add(a)}}})}var S=l(Object.assign({"./examples/Checking.tsx":`import { reactive } from '@motifx/core';\r
import { expression } from '@motifx-community/data';\r
import { ExpressionEditor } from '@motifx-community/ui';\r
import { orderNames, orderSchema } from './order';\r
\r
/** Checked against the schema as it is typed: the problems where they are, the type it gives, and its value. */\r
export default function Checking() {\r
  const s = reactive({ text: "count(filter(rows, r => r.status = 'late')) > 0 and item.emial = null" });\r
  let editor: ExpressionEditor | null = null;\r
\r
  // Read with the text, so they follow it from the first value on.\r
  const problems = () => (void s.text, (editor?.problems ?? []).map((p) => \`\${p.severity} at \${p.at[0]}–\${p.at[1]}: \${editor!.problemText(p)}\`).join('\\n'));\r
  const type = () => (void s.text, editor?.resultType ? expression.typeText(editor.resultType) : '—');\r
\r
  const value = () => {\r
    try {\r
      return JSON.stringify(expression.run(s.text, orderNames));\r
    } catch (e) {\r
      return e instanceof expression.ExpressionError ? \`\${e.code}: \${e.message}\` : String(e);\r
    }\r
  };\r
\r
  return (\r
    <>\r
      <ExpressionEditor ref={(c: ExpressionEditor) => (editor = c)} label="Condition" schema={orderSchema} expect="boolean" validateOn="input" x-model={() => s.text} stretch />\r
      <pre class="ee-problems" tabindex="0" aria-label="The problems">\r
        {() => problems() || 'No problems'}\r
      </pre>\r
      <output class="ee-type">{() => \`Type: \${type()}\`}</output>\r
      <output class="ee-value">{() => \`Value: \${value()}\`}</output>\r
    </>\r
  );\r
}\r
`,"./examples/OwnFunctions.tsx":`import { reactive } from '@motifx/core';\r
import { expression } from '@motifx-community/data';\r
import { Button, ExpressionEditor, Stack } from '@motifx-community/ui';\r
import { orderNames, orderSchema } from './order';\r
\r
/** A function of the application: offered, checked and described as the library's are. */\r
const vat: expression.Function = {\r
  name: 'vat',\r
  category: 'number',\r
  params: [\r
    { name: 'amount', kinds: ['number'] },\r
    { name: 'rate', kinds: ['number'], optional: true },\r
  ],\r
  returns: () => ({ name: 'number' }),\r
  run: ([amount, rate]) => Math.round((amount as number) * ((rate as number | undefined) ?? 0.2) * 100) / 100,\r
  description: 'The value added tax of an amount, at a rate (0.2 when none is given).',\r
  example: 'vat(item.total)',\r
};\r
\r
const FIELDS = ['item.total', 'item.customer', 'item.dueOn', 'count(item.lines)'];\r
\r
/** The application's function, and buttons that write a field at the caret. */\r
export default function OwnFunctions() {\r
  const s = reactive({ text: 'item.total + vat(item.total)' });\r
  let editor: ExpressionEditor | null = null;\r
\r
  const value = () => {\r
    try {\r
      return JSON.stringify(expression.run(s.text, orderNames, { functions: [vat] }));\r
    } catch (e) {\r
      return e instanceof expression.ExpressionError ? e.message : String(e);\r
    }\r
  };\r
\r
  return (\r
    <>\r
      <ExpressionEditor ref={(c: ExpressionEditor) => (editor = c)} label="Total with tax" schema={orderSchema} functions={[vat]} expect="number" x-model={() => s.text} stretch />\r
      <Stack orientation="horizontal" wrap>\r
        {FIELDS.map((field) => (\r
          <Button key={field} text={field} variant="outline" size="sm" onclick={() => editor?.insertText(field)} />\r
        ))}\r
      </Stack>\r
      <output class="ee-value">{() => \`Value: \${value()}\`}</output>\r
    </>\r
  );\r
}\r
`,"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
import { Button, ExpressionEditor, Stack } from '@motifx-community/ui';\r
import { orderSchema } from './order';\r
\r
/** A condition bound with x-model, and template fields created with \`new\` and added programmatically. */\r
export default function Programmatic() {\r
  const s = reactive({ when: "item.status = 'late' and item.total > 1000", log: '' });\r
  let added = 0;\r
  let host: Stack | null = null;\r
\r
  const addProgrammatic = () => {\r
    const subject = new ExpressionEditor({ label: \`Subject \${++added}\`, template: true, schema: orderSchema, stretch: true });\r
    subject.value = 'Order {{ item.id }} is late';\r
    subject.onValueChanged((e) => (s.log = \`\${subject.label}: \${e.value}\`));\r
    host?.controls.add(subject);\r
    subject.focus();\r
  };\r
\r
  return (\r
    <>\r
      <ExpressionEditor label="&When" schema={orderSchema} expect="boolean" x-model={() => s.when} helpText={() => \`\${s.when.length} characters\`} stretch />\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Add a template field programmatically" variant="outline" onclick={addProgrammatic} />\r
        <output class="ee-log">{() => s.log}</output>\r
      </Stack>\r
      <Stack ref={(c: Stack) => (host = c)} />\r
    </>\r
  );\r
}\r
`,"./examples/States.tsx":`import { ExpressionEditor } from '@motifx-community/ui';\r
import { orderSchema } from './order';\r
\r
/** Read-only and disabled keep the colors; required fails while it is empty. */\r
export default function States() {\r
  return (\r
    <>\r
      <ExpressionEditor label="Read-only" schema={orderSchema} value="sum(rows, r => r.total)" readOnly />\r
      <ExpressionEditor label="Disabled" schema={orderSchema} value="item.total * 1.2" disabled />\r
      <ExpressionEditor label="Required" schema={orderSchema} required placeholder="item.total > 0" />\r
    </>\r
  );\r
}\r
`,"./examples/Template.tsx":`import { reactive } from '@motifx/core';\r
import { expression } from '@motifx-community/data';\r
import { ExpressionEditor } from '@motifx-community/ui';\r
import { orderNames, orderSchema } from './order';\r
\r
/** A template over several lines: plain text with expressions in {{ }}, and the text it writes. */\r
export default function Template() {\r
  const s = reactive({\r
    text: "Dear {{ item.customer }},\\nyour order {{ item.id }} of {{ format(item.total, '#,##0.00', 'en-US') }} is {{ diffDays(item.dueOn, today()) }} days late.\\nIt has {{ count(item.lines) }} lines: {{ join(map(item.lines, l => l.product), ', ') }}.",\r
  });\r
\r
  const written = () => {\r
    try {\r
      return expression.render(s.text, orderNames, { now: new Date('2026-03-10T09:00:00Z'), timeZone: 'UTC' });\r
    } catch (e) {\r
      return e instanceof expression.ExpressionError ? e.message : String(e);\r
    }\r
  };\r
\r
  return (\r
    <>\r
      <ExpressionEditor label="Message" template multiline rows={4} schema={orderSchema} x-model={() => s.text} stretch />\r
      <pre class="ee-written">{() => written()}</pre>\r
    </>\r
  );\r
}\r
`,"./examples/order.ts":`import type { expression } from '@motifx-community/data';\r
\r
/** The names the examples' expressions are given, and their types. */\r
export const orderSchema: expression.Schema = {\r
  item: '{ id: number, customer: text, email: text?, total: number, status: text, dueOn: date, lines: list<{ product: text, quantity: number, price: number }> }',\r
  rows: 'list<{ id: number, customer: text, total: number, status: text }>',\r
};\r
\r
/** Their values. */\r
export const orderNames = {\r
  item: {\r
    id: 1042,\r
    customer: 'Ada Yılmaz',\r
    email: null,\r
    total: 1250,\r
    status: 'late',\r
    dueOn: '2026-03-01',\r
    lines: [\r
      { product: 'Lamp', quantity: 2, price: 400 },\r
      { product: 'Shade', quantity: 3, price: 150 },\r
    ],\r
  },\r
  rows: [\r
    { id: 1041, customer: 'Can Demir', total: 380, status: 'open' },\r
    { id: 1042, customer: 'Ada Yılmaz', total: 1250, status: 'late' },\r
    { id: 1043, customer: 'Ece Kaya', total: 2100, status: 'late' },\r
  ],\r
};\r
`})),C=[[`value`,"`Bind<string>`","`''`","The text of the expression or the template. `x-model` provides two-way binding."],[`label`,"`Bind<string>`","`''`","The field label. Writing `&Name` assigns Alt+N as the access key."],[`schema`,"`Bind<expression.Schema>`",`—`,"The names the expression is given and their types, such as `{ item: '{ total: number }' }`. The list of words offers them, and the text is checked against them. Without a schema only the writing is checked."],[`template`,"`Bind<boolean>`","`false`","The text is a template: plain text with `{{ … }}` expressions in it."],[`multiline`,"`Bind<boolean>`","`false`",`The text may run over several lines, and Enter starts a new one. On one line, Enter breaks nothing and a pasted line break becomes a space.`],[`rows`,"`Bind<number>`","`3`","The number of lines shown with `multiline`."],[`expect`,"`Bind<expression.Type | string>`",`—`,"The type the value is wanted as, such as `boolean` for a condition. A text that gives another type is a problem."],[`functions`,"`Bind<readonly expression.Function[]>`","`[]`",`Functions of the application, besides those of the library. They are offered, checked and described as the library's are.`],[`placeholder`,"`Bind<string>`","`''`",`Displayed when the field is empty.`],[`suggest`,"`Bind<boolean>`","`true`",`Offers the words for the caret while typing. Ctrl+Space offers them either way.`],[`helpText, hint, prefix, suffix, icon, buttons`,`see TextBox`,``,`Parts common to all fields.`],[`readOnly, required, size, variant, stretch`,`see TextBox`,``,`States and appearance common to all fields.`],[`rules, error, validateOn, validationGroup`,`see TextBox`,``,`Validation works the same way as for all fields. An error of the text fails it, with its message; a warning does not.`],[`enabled / disabled, visible, tabStop, tabIndex`,`see Control`,``,`Properties shared by all controls.`]],w=[[`every prop above`,`read/write, reactive`,`Accepts a value or a function, the same as the prop.`],[`tree`,`read-only, reactive`,"What the text reads as, a plain JSON tree; `null` while it does not read, or is empty."],[`problems`,`read-only, reactive`,"The problems of the text, errors and warnings, with where they are (`at`), their `code` and `params`."],[`resultType`,`read-only, reactive`,"The type of the value the expression gives, with a `schema`."],[`isValid, validationMessage, validating`,`read-only, reactive`,`The validation result.`],[`textAreaPart`,`read-only`,"The native `<textarea>`."],[`selectionStart, selectionEnd`,`read-only`,`Where the selection starts and ends in the text; the caret when nothing is selected.`]],T=[[`insertText(text)`,"`void`",`Writes a text over the selection, or at the caret, as typing it would; the browser's undo takes it back.`],[`showSuggestions()`,"`void`",`Shows the words for the caret, as Ctrl+Space does.`],[`closeSuggestions()`,"`void`",`Closes the list of words.`],[`problemText(problem)`,"`string`",`The text of a problem in the kit's language, with what it names.`],[`functionText(fn)`,"`string`","What a function does: in the kit's language for those of the library, its own `description` for the application's."],[`validate()`,"`Promise<boolean>`",`Validates the value and displays the result.`],[`resetValidation()`,"`void`",`Clears the results of previous validation.`],[`focus()`,"`boolean`",`Sets focus on the text.`],[`select()`,"`void`",`Selects all text.`],[`setSelectionRange(start, end?)`,"`void`","Selects from `start` to `end`, or puts the caret at `start` alone."]],E=[[`onValueChanged(e)`,"Occurs when the value changes. `e`: `{ value, previousValue, byUser, source, event? }`."],[`onValidated(e)`,"Occurs when validation finishes. `e`: `{ valid, message, source }`."],[`oninput, onkeydown, onfocusin, onfocusout`,`DOM events from the textarea bubble up to the field.`]],D=[[`Ctrl + Space`,`Shows the words that may be written at the caret.`],[`Arrow Down, Arrow Up, Page Down, Page Up`,`While the list is open, move the highlight in it.`],[`Enter, Tab`,"While the list is open, write the highlighted word. With no list, Enter starts a new line with `multiline` and does nothing on one line."],[`Escape`,`Closes the list, then the box above the caret. The key goes no further while either is open.`],["Alt + key (`&Name`)",`Moves focus to the field (Control + Option + key on Apple platforms).`]],O=[[`Element`,"A native `<textarea>` associated with its `<label>` through `for`; `aria-multiline` says whether it takes several lines. The colored copy under it is hidden from screen readers."],[`List of words`,'`aria-autocomplete="list"`. While the list is open, `aria-controls` names it and `aria-activedescendant` the highlighted word, so the focus stays in the text. The list is named "Suggestions".'],[`Box above the caret`,`A status region: the call the caret is in and the problem there are read when they change.`],[`Errors`,'Color alone does not tell a problem: each has a line under it, and the first error is the field\'s message after validation (`aria-invalid="true"`, a polite live region).']],k=[[`.mx-field.mx-expression-editor`,"The field. `data-multiline`, `data-problems` while the text has an error, and the field attributes (`data-size`, `data-variant`, `data-invalid`, `data-readonly`, `data-disabled`, `data-filled`)."],[`.mx-expression-editor__input`,`The textarea. Its own glyphs are not painted: the copy under it shows the text.`],[`.mx-expression-editor__layer`,`The colored copy of the text, under it.`],[`.mx-expression-editor__piece[data-kind]`,'A piece of the text: `number`, `text`, `date`, `name`, `function`, `field`, `keyword`, `constant`, `operator`, `punct`, `template`, `mark` or `error`. `data-problem="error"` or `"warning"` draws the line under it.'],[`.mx-expression-editor__popup`,"The list of words: `.mx-list`, then `.mx-expression-editor__detail` for the highlighted function."],[`.mx-expression-editor__help`,"The box above the caret: `.mx-expression-editor__signature`, `.mx-expression-editor__param[data-current]`, `.mx-expression-editor__description` and `.mx-expression-editor__help-problem`."]];function A(){return r({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(s,{text:`A field for an expression of the data layer, or for a template with expressions in it. The text is colored as it is typed, its problems are underlined where they are, the words that may be written at the caret come in a list, and the call the caret is in shows its parameters. It has the label, help text and validation common to all fields.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(i,{anchor:`import`,title:`Import`,runover:{},childs:[e(o,{code:`
import { ExpressionEditor, type ExpressionEditorProps } from '@motifx-community/ui';
import { expression } from '@motifx-community/data';
`,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(s,{text:`The language itself, what it reads and how it works out a value, is the data layer's: see [Expression language](/expressions). The editor reads and checks the text with it; the value is the text.`,runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(r);let l=e(i,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"Every prop accepts a value or a function, and `x-model` provides two-way binding for the text. When you create the component with `new`, set the same properties programmatically.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:S(`Programmatic.tsx`),stack:!0,runover:{},childs:[e(y,{runover:{},childs:[]})]})]});t.controls.add(l);let u=e(i,{anchor:`checking`,title:`Schema and problems`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`schema` gives the names an expression may use and their types. The editor checks the text against it as it is typed: an unknown name or field, a function given the wrong arguments, and a value of the wrong type are underlined. A field that may be `null` and is read without `?.` is a warning. `expect` asks for the type of the whole value, as a condition asks for `boolean`.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`problems`, `tree` and `resultType` follow the text. An error fails validation with its text in the kit's language; a warning does not. Here `validateOn` is `input`, so the message shows at once.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:S(`Checking.tsx`,`order.ts`),stack:!0,runover:{},childs:[e(h,{runover:{},childs:[]})]})]});t.controls.add(u);let d=e(i,{anchor:`suggestions`,title:`Words for the caret`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"Typing a name, or a dot after a value, opens a list of what may be written there: after a dot the fields of the value, elsewhere the names of the schema, the parameters of the short functions the caret is in, the functions and the words of the language. After a value, the words that join it to the next come. Ctrl+Space opens the list at any place, and `suggest={false}` keeps it closed while typing.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(s,{text:`Inside a call, a box above the caret shows the function's parameters, the one being written in bold, and what the function does; when the caret is on a problem, it says the problem.`,runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(d);let f=e(i,{anchor:`template`,title:`Templates`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"With `template`, the text is plain text with expressions in `{{ … }}`: a mail's subject or body, a message of a step. Only the expressions are checked and completed. `multiline` lets the text run over several lines.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:S(`Template.tsx`,`order.ts`),stack:!0,runover:{},childs:[e(x,{runover:{},childs:[]})]})]});t.controls.add(f);let p=e(i,{anchor:`functions`,title:`Functions of the application`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`functions` adds the application's own functions to those of the library. They are offered, checked and described as the library's are; give the same list to `expression.run` to work them out. `insertText` writes a text at the caret, for a list of fields beside the editor.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:S(`OwnFunctions.tsx`,`order.ts`),stack:!0,runover:{},childs:[e(v,{runover:{},childs:[]})]})]});t.controls.add(p);let m=e(i,{anchor:`states`,title:`Read-only, disabled and required`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:`Read-only and disabled keep the colors and offer no words.`,runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:S(`States.tsx`,`order.ts`),runover:{},childs:[e(b,{runover:{},childs:[]})]})]});t.controls.add(m);let g=e(i,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[e(c,{head:[`Key`,`Description`],rows:D,runover:{},childs:[]})]});t.controls.add(g);let _=e(i,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(c,{head:[`Topic`,`Details`],rows:O,runover:{},childs:[]})]});t.controls.add(_);let A=e(i,{anchor:`i18n`,title:`Localization`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"The problems' texts, what each function of the library does and the name of the list come from `uiLocale.strings` (`expressionProblem…`, `expressionFunction…`, `expressionEditorSuggestions`). The language's own words, its types and function names, stay as they are written.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"Outside the editor, `expressionProblemText(problem)` gives the text of a problem in the kit's language, for a list of problems an app shows itself, such as the problems of the expressions of a whole flow.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(A);let j=e(i,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"The colors of the pieces, the problems' lines and the parts of the list and of the box above the caret are units of the editor's tokens (`expression-editor.*`); the font of the text is `expression-editor.font-family`. The copy lies under the text typed, so a design gives its pieces colors and lines only, never a weight or a size that would move the text.",runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Hook`,`Description`],rows:k,runover:{},childs:[]})]});t.controls.add(j);let M=e(i,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Prop`,`Type`,`Default`,`Description`],rows:C,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Properties`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Property`,`Access`,`Description`],rows:w,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Methods`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Method`,`Returns`,`Description`],rows:T,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Events`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Event`,`When`],rows:E,runover:{},childs:[]})]});t.controls.add(M)}}})}export{A as default};