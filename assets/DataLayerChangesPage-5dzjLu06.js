import{er as e,n as t,rr as n,tr as r}from"./next-id-DbvtDfrt.js";import{i,n as a,o,r as s,t as c}from"./docs-DbRScy4v.js";import{t as l}from"./slow-adapter-file-BJ0xGM0X.js";import{t as u}from"./sources-BXVvOiIY.js";import{t as d}from"./dist-Cx78bF5W.js";import{t as f}from"./Badge-D-neTjLl.js";import{t as p}from"./NumberBox-Dfaf28vs.js";import{t as m}from"./Stack-DWR3HM66.js";import{t as h}from"./TextBox-rpjNbQEf.js";import{t as g}from"./slow-adapter-BTUhHLNs.js";function _(){return[{id:1,name:`Walnut desk`,price:420,stock:8},{id:2,name:`Oak bookshelf`,price:260,stock:14},{id:3,name:`Beech chair`,price:95,stock:40},{id:4,name:`Pine side table`,price:70,stock:22},{id:5,name:`Cherry cabinet`,price:540,stock:5}]}var v=class extends g{constructor(){super({data:_(),key:`id`,createKey:(e,t)=>Math.max(0,...t.map(e=>e.id))+1})}insertRow(e){return this.write(e.name,null,()=>super.insertRow(e))}updateRow(e,t){return this.write(t.name,e,()=>super.updateRow(e,t))}removeRow(e){return this.write(void 0,e,()=>super.removeRow(e))}async write(e,t,n){if(await new Promise(e=>setTimeout(e,600)),e!==void 0&&this.rows.some(n=>n.id!==t&&n.name.trim().toLowerCase()===e.trim().toLowerCase()))throw d.DataError.create(`MJD202`,{operation:`save`,fields:{name:`Another product already has this name.`}},`The service rejected the row`);return n()}},y={new:`info`,changed:`accent`,removed:`caution`,saving:`standard`,failed:`danger`,invalid:`danger`};function b(){let i=n({edits:0,pending:0,note:``}),a=new d.DataSource({adapter:new v,loadMode:`all`}),o=new d.ChangeTracker({source:a,saveMode:`batch`,createRow:()=>({name:``,price:0,stock:0}),validateField:(e,t)=>e===`price`&&Number(t)<0?`The price cannot be below zero.`:null}),s=()=>{i.edits++,i.pending=o.pendingCount};a.onChanged(s),o.onChanged(s),a.load();let c=()=>(i.edits,[...a.rows,...o.newRows.filter(e=>!a.rows.includes(e))]);function l(e){return()=>(i.edits,e())}let u=()=>void o.saveChanges().then(e=>i.note=`${e.saved} saved, ${e.failed} failed`),g=n=>{let r=n.row;return e(m,{orientation:`horizontal`,align:`control`,runover:{},childs:[e(h,{label:`Product`,value:l(()=>o.getValue(r,`name`)),error:l(()=>o.errorOf(r,`name`)||null),onValueChanged:e=>e.byUser&&o.setValue(r,`name`,e.value),runover:{},childs:[]}),e(p,{label:`Price`,style:`inline-size: 8rem`,value:l(()=>o.getValue(r,`price`)),error:l(()=>o.errorOf(r,`price`)||null),onValueChanged:e=>e.byUser&&o.setValue(r,`price`,e.value),runover:{},childs:[]}),e(t,{text:l(()=>o.statusOf(r)===`removed`?`Restore`:`Delete`),size:`sm`,variant:`ghost`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>o.statusOf(r)===`removed`?o.restore(r):void o.remove(r))}},childs:[]}),e(f,{text:l(()=>o.statusOf(r)),tone:l(()=>y[o.statusOf(r)]??`standard`),visible:l(()=>o.statusOf(r)!==``),runover:{},childs:[]})]})};return r({initializeComponent:n=>{{n.bindings.list(()=>{let e;return c&&(e=c())!=null?typeof e==`function`?e():e:[]},t=>e(g,{indexkey:()=>o.rowIdOf(t),row:t,runover:{},childs:[]}));let r=e(m,{orientation:`horizontal`,align:`center`,wrap:!0,runover:{},childs:[e(t,{text:`Add`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>void o.add())}},childs:[]}),e(t,{text:`Save changes`,tone:`accent`,enabled:()=>i.pending>0,runover:{initializeComponent:e=>{e.motif.on(`click`,u)}},childs:[]}),e(t,{text:`Discard`,variant:`ghost`,enabled:()=>i.pending>0,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>o.discardChanges())}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`dl-changes-note`),e.bindings.method(()=>`${i.pending} unsaved${i.note?` · ${i.note}`:``}`)}},1)]});n.controls.add(r)}}})}function x(){let i=n({edits:0,log:[]}),a=new d.DataSource({adapter:new v,loadMode:`all`}),o=new d.ChangeTracker({source:a,saveMode:`wait`});a.onChanged(()=>i.edits++),o.onChanged(()=>i.edits++),a.load();let s=()=>(i.edits,[...a.rows]),c=0,l=e=>{i.log.push({id:++c,line:e}),i.log.length>6&&i.log.shift()};o.onSaving(e=>{for(let t of e.changes)t.type===`update`?l(`sent: update key ${t.key} ${JSON.stringify(t.data)} (original name "${t.original?.name}")`):l(`sent: ${t.type}`)}),o.onSaved(e=>{for(let t of e.outcomes)l(t.ok?`answer: saved`:`answer: failed, ${t.error.plainMessage}`)});function u(e){return()=>(i.edits,e())}let f=n=>{let r=n.row;return e(m,{orientation:`horizontal`,align:`control`,runover:{},childs:[e(h,{label:`Product`,value:u(()=>o.getValue(r,`name`)),error:u(()=>o.errorOf(r,`name`)||null),onValueChanged:e=>e.byUser&&o.setValue(r,`name`,e.value),runover:{},childs:[]}),e(t,{text:`Save`,size:`sm`,variant:`outline`,enabled:u(()=>o.isChanged(r)),runover:{initializeComponent:e=>{e.motif.on(`click`,()=>void o.commit(r))}},childs:[]})]})};return r({initializeComponent:t=>{{t.bindings.list(()=>{let e;return s&&(e=s())!=null?typeof e==`function`?e():e:[]},t=>e(f,{indexkey:()=>o.rowIdOf(t),row:t,runover:{},childs:[]}));let n=e(`ul`,{initializeComponent:t=>{t.attr.add({"aria-label":`Requests and answers`}),t.class.add(`dl-changes-log`);let n=e({initializeComponent:t=>{t.bindings.list(()=>i&&i.log!==null&&i.log!==void 0?i.log:[],t=>e(`li`,{indexkey:()=>t.id,initializeComponent:n=>{let r=e(`code`,{initializeComponent:n=>{let r=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,t,`line`)},__childExpr:()=>t.line});n.controls.add(r)}},1);n.controls.add(r)}}))}});t.controls.add(n)}},1);t.controls.add(n)}}})}var S=u(Object.assign({"./examples/BatchList.tsx":`import { reactive } from '@motifx/core';\r
import { data } from '@motifx-community/data';\r
import { Badge, Button, NumberBox, Stack, TextBox } from '@motifx-community/ui';\r
import { ProductService, type Product } from './products';\r
\r
const TONES: Partial<Record<data.RowStatus, 'info' | 'accent' | 'caution' | 'standard' | 'danger'>> = {\r
  new: 'info',\r
  changed: 'accent',\r
  removed: 'caution',\r
  saving: 'standard',\r
  failed: 'danger',\r
  invalid: 'danger',\r
};\r
\r
/** Products edited through a tracker and saved together; a price below zero keeps its row back. The service runs in the page. */\r
export default function BatchList() {\r
  const s = reactive({ edits: 0, pending: 0, note: '' });\r
  const source = new data.DataSource<Product, number>({ adapter: new ProductService(), loadMode: 'all' });\r
  const tracker = new data.ChangeTracker<Product, number>({\r
    source,\r
    saveMode: 'batch',\r
    createRow: () => ({ name: '', price: 0, stock: 0 }),\r
    validateField: (field, value) => (field === 'price' && Number(value) < 0 ? 'The price cannot be below zero.' : null),\r
  });\r
\r
  // The tracker is not reactive: \`onChanged\` bumps \`s.edits\`, which every binding below reads.\r
  const refresh = () => {\r
    s.edits++;\r
    s.pending = tracker.pendingCount;\r
  };\r
  source.onChanged(refresh);\r
  tracker.onChanged(refresh);\r
  void source.load();\r
\r
  // The rows to show: the loaded ones, then the unsaved new ones. The row objects stay as the\r
  // data layer gave them, so the tracker finds its records by them.\r
  const rowsNow = () => {\r
    void s.edits;\r
    return [...source.rows, ...tracker.newRows.filter((row) => !source.rows.includes(row))];\r
  };\r
\r
  function live<V>(read: () => V): () => V {\r
    return () => {\r
      void s.edits;\r
      return read();\r
    };\r
  }\r
\r
  const save = () => void tracker.saveChanges().then((r) => (s.note = \`\${r.saved} saved, \${r.failed} failed\`));\r
\r
  const Row = (props: { row: Product }) => {\r
    const row = props.row;\r
    return (\r
      <Stack orientation="horizontal" align="control">\r
        <TextBox\r
          label="Product"\r
          value={live(() => tracker.getValue(row, 'name') as string)}\r
          error={live(() => tracker.errorOf(row, 'name') || null)}\r
          onValueChanged={(e) => e.byUser && tracker.setValue(row, 'name', e.value)}\r
        />\r
        <NumberBox\r
          label="Price"\r
          style="inline-size: 8rem"\r
          value={live(() => tracker.getValue(row, 'price') as number | null)}\r
          error={live(() => tracker.errorOf(row, 'price') || null)}\r
          onValueChanged={(e) => e.byUser && tracker.setValue(row, 'price', e.value)}\r
        />\r
        <Button\r
          text={live(() => (tracker.statusOf(row) === 'removed' ? 'Restore' : 'Delete'))}\r
          size="sm"\r
          variant="ghost"\r
          onclick={() => (tracker.statusOf(row) === 'removed' ? tracker.restore(row) : void tracker.remove(row))}\r
        />\r
        <Badge text={live(() => tracker.statusOf(row))} tone={live(() => TONES[tracker.statusOf(row)] ?? 'standard')} visible={live(() => tracker.statusOf(row) !== '')} />\r
      </Stack>\r
    );\r
  };\r
\r
  return (\r
    <>\r
      {rowsNow().map((row) => (\r
        <Row key={tracker.rowIdOf(row)} row={row} />\r
      ))}\r
      <Stack orientation="horizontal" align="center" wrap>\r
        <Button text="Add" variant="outline" onclick={() => void tracker.add()} />\r
        <Button text="Save changes" tone="accent" enabled={() => s.pending > 0} onclick={save} />\r
        <Button text="Discard" variant="ghost" enabled={() => s.pending > 0} onclick={() => tracker.discardChanges()} />\r
        <output class="dl-changes-note">{() => \`\${s.pending} unsaved\${s.note ? \` · \${s.note}\` : ''}\`}</output>\r
      </Stack>\r
    </>\r
  );\r
}\r
`,"./examples/RejectedSave.tsx":`import { reactive } from '@motifx/core';\r
import { data } from '@motifx-community/data';\r
import { Button, Stack, TextBox } from '@motifx-community/ui';\r
import { ProductService, type Product } from './products';\r
\r
/** A save the service turns down: \`onSaving\` logs what goes out, \`onSaved\` each outcome, and the field message reaches the editor. The service runs in the page. */\r
export default function RejectedSave() {\r
  const s = reactive({ edits: 0, log: [] as { id: number; line: string }[] });\r
  const source = new data.DataSource<Product, number>({ adapter: new ProductService(), loadMode: 'all' });\r
  const tracker = new data.ChangeTracker<Product, number>({ source, saveMode: 'wait' });\r
\r
  source.onChanged(() => s.edits++);\r
  tracker.onChanged(() => s.edits++);\r
  void source.load();\r
\r
  // The row objects stay as the data layer gave them, so the tracker finds its records by them.\r
  const rowsNow = () => {\r
    void s.edits;\r
    return [...source.rows];\r
  };\r
\r
  let lineId = 0;\r
  const log = (line: string) => {\r
    s.log.push({ id: ++lineId, line });\r
    if (s.log.length > 6) s.log.shift();\r
  };\r
  tracker.onSaving((e) => {\r
    for (const change of e.changes) {\r
      if (change.type === 'update') log(\`sent: update key \${change.key} \${JSON.stringify(change.data)} (original name "\${change.original?.name}")\`);\r
      else log(\`sent: \${change.type}\`);\r
    }\r
  });\r
  tracker.onSaved((e) => {\r
    for (const outcome of e.outcomes) log(outcome.ok ? 'answer: saved' : \`answer: failed, \${outcome.error.plainMessage}\`);\r
  });\r
\r
  function live<V>(read: () => V): () => V {\r
    return () => {\r
      void s.edits;\r
      return read();\r
    };\r
  }\r
\r
  const Row = (props: { row: Product }) => {\r
    const row = props.row;\r
    return (\r
      <Stack orientation="horizontal" align="control">\r
        <TextBox\r
          label="Product"\r
          value={live(() => tracker.getValue(row, 'name') as string)}\r
          error={live(() => tracker.errorOf(row, 'name') || null)}\r
          onValueChanged={(e) => e.byUser && tracker.setValue(row, 'name', e.value)}\r
        />\r
        <Button text="Save" size="sm" variant="outline" enabled={live(() => tracker.isChanged(row))} onclick={() => void tracker.commit(row)} />\r
      </Stack>\r
    );\r
  };\r
\r
  return (\r
    <>\r
      {rowsNow().map((row) => (\r
        <Row key={tracker.rowIdOf(row)} row={row} />\r
      ))}\r
      <ul class="dl-changes-log" aria-label="Requests and answers">\r
        {s.log.map((entry) => (\r
          <li key={entry.id}>\r
            <code>{entry.line}</code>\r
          </li>\r
        ))}\r
      </ul>\r
    </>\r
  );\r
}\r
`,"./examples/products.ts":`import { data } from '@motifx-community/data';\r
import { SlowAdapter } from '../../../../shared/slow-adapter';\r
\r
export interface Product {\r
  id: number;\r
  name: string;\r
  price: number;\r
  stock: number;\r
}\r
\r
/** A few products, fresh objects every time, so each example edits its own. */\r
export function makeProducts(): Product[] {\r
  return [\r
    { id: 1, name: 'Walnut desk', price: 420, stock: 8 },\r
    { id: 2, name: 'Oak bookshelf', price: 260, stock: 14 },\r
    { id: 3, name: 'Beech chair', price: 95, stock: 40 },\r
    { id: 4, name: 'Pine side table', price: 70, stock: 22 },\r
    { id: 5, name: 'Cherry cabinet', price: 540, stock: 5 },\r
  ];\r
}\r
\r
/** Products in memory that answer like a server: writes take a moment, and a name another product already has is rejected with a field message. */\r
export class ProductService extends SlowAdapter<Product, number> {\r
  constructor() {\r
    super({ data: makeProducts(), key: 'id', createKey: (_values, rows) => Math.max(0, ...rows.map((r) => r.id)) + 1 });\r
  }\r
\r
  protected override insertRow(values: Partial<Product>): Promise<Partial<Product>> {\r
    return this.write(values.name, null, () => super.insertRow(values));\r
  }\r
\r
  protected override updateRow(key: number, changes: Partial<Product>): Promise<Partial<Product>> {\r
    return this.write(changes.name, key, () => super.updateRow(key, changes));\r
  }\r
\r
  protected override removeRow(key: number): Promise<void> {\r
    return this.write(undefined, key, () => super.removeRow(key));\r
  }\r
\r
  private async write<R>(name: string | undefined, key: number | null, save: () => Promise<R>): Promise<R> {\r
    await new Promise((done) => setTimeout(done, 600));\r
    const taken = name !== undefined && this.rows.some((row) => row.id !== key && row.name.trim().toLowerCase() === name.trim().toLowerCase());\r
    if (taken) {\r
      const message = 'Another product already has this name.';\r
      throw data.DataError.create('MJD202', { operation: 'save', fields: { name: message } }, 'The service rejected the row');\r
    }\r
    return save();\r
  }\r
}\r
`})),C=`import { data } from '@motifx-community/data';

const orders = new data.DataSource<Order, number>({ adapter, loadMode: 'all' });
await orders.load();

const tracker = new data.ChangeTracker<Order, number>({ source: orders });
const row = orders.rowByKey(1)!;

tracker.setValue(row, 'amount', 12); // shown with tracker.getValue(row, 'amount')
await tracker.commit(row);           // the user left the row: it is checked and saved
const added = tracker.add({ customer: 'Ada' });`,w=`const changes = tracker.changes();
// [
//   { type: 'remove', key: 2, original: { id: 2, name: 'Oak bookshelf', … } },
//   { type: 'update', key: 1, data: { price: 450 }, original: { id: 1, name: 'Walnut desk', price: 420, … } },
//   { type: 'insert', data: { name: 'Pine stool', price: 49 } },
// ]`,T=[[`'wait'`,"A row is sent when the user leaves it (`commit`), and the caller waits for the answer: `commit` resolves to whether the row was saved. The default."],[`'background'`,"The same, through one queue, without waiting: `commit` returns `true` at once, and rows are sent in the order they were left. A row changed again while it is being saved is sent again, unless it is `currentRow`."],[`'batch'`,"Only `saveChanges()` sends. Edits, new rows and deletion marks collect until then."]],E=[[`row`,"The row itself, which keeps its values as they were read until the row is saved. `validateField` receives it in the context; `validateRow` receives it as its first argument."],[`values`,`The entered values by field, not saved yet.`],[`isNew`,`Indicates whether the row was added and never saved.`],[`changed`,"The fields with entered values (`validateRow` only)."],[`getValue(field)`,`The value the field would be saved with: the entered one when there is one, else the row's.`]],D=[[`''`,`Nothing to save: the tracker holds nothing for the row.`],[`'new'`,`Added and never saved.`],[`'changed'`,`Entered values wait to be saved.`],[`'removed'`,"Marked for deletion (`'batch'`), or being deleted."],[`'saving'`,`Sent; the answer has not come yet.`],[`'failed'`,`The last save failed.`],[`'invalid'`,`A check left a message.`]],O=[[`rowId`,"The id edits are kept under: the key as text, or `+1`, `+2`, … for a new row."],[`row`,"The row object; for a new row, the one in `newRows`."],[`isNew`,`Added and never saved.`],[`removed`,"Marked for deletion (`'batch'`), or being deleted."],[`saving`,`Sent; the answer has not come yet.`],[`failed`,`The last save failed.`],[`draft`,`The entered values by field.`],[`errors`,"Messages by field; `''` holds the message of the whole row."]],k=[[`'edited'`,`Values, marks or messages changed.`],[`'added'`,`New rows were added.`],[`'dropped'`,`New rows were taken away before they were saved.`],[`'saving'`,`Rows were sent.`],[`'saved'`,`The answer came and the rows were saved.`],[`'failed'`,`The answer came and the rows were not saved.`],[`'released'`,"Saved new rows left `newRows` because the source now has them."]],A=[[`source`,`—`,"The `DataSource` the changes are kept over and saved through. Its adapter must name a key; without one the constructor throws `MJD303`."],[`saveMode`,"`'wait'`",`When rows are sent ([Save modes](#save-modes)).`],[`createRow`,`—`,`The values a new row starts with.`],[`validateField`,`—`,`Checks a value as it is entered and before the row is saved; returns a message, or nothing when the value passes ([Validation](#validation)).`],[`validateRow`,`—`,"Checks a row before it is saved: messages by field (`''` for the whole row), or one message for the whole row."],[`keepSavedNewRows`,"`false`","Saved new rows stay in `newRows` until the source's `reload()` or `releaseSaved()`, even when the source has them, so a component can keep showing them where they were entered."],[`saveOrder`,"`['remove', 'update', 'insert']`","The order `saveChanges()` sends the changes in. The default sends deletions first, so unique values are free again."],[`sameValue(a, b, field)`,`—`,"Whether an entered value is the one the row has, so it is no change. By default empty values (`null`, `undefined`, `''`) are the same, dates compare by their moment, and everything else with `Object.is`."]],j=[[`source`,"The `DataSource` the tracker was created over."],[`saveMode`,`The save mode the tracker was created with.`],[`currentRow`,"The row the user is in, set by the editing component. A message in it does not count in `failedCount` yet, and `'background'` does not send it again while it is edited."],[`newRows`,"The rows added here: unsaved ones, and saved ones until the source has them among its rows or a new query starts (with `keepSavedNewRows`, until the source's `reload()`)."],[`pendingCount`,`The number of rows with something to save. An untouched new row does not count.`],[`failedCount`,"The number of rows with a failed save, plus the rows with a message other than `currentRow`."],[`savingCount`,`The number of rows being saved.`],[`hasChanges`,"Indicates whether `pendingCount` is above zero."]],M=[[`getValue(row, field)`,"`unknown`",`The value to show: the entered one when there is one, else the row's.`],[`setValue(row, field, value)`,"`void`",`Records an entered value in the row's draft and checks the field at once. The value the row already has is no change.`],[`setError(row, field, message)`,"`void`",`Places a message on a field from outside, such as an editor that cannot read its text.`],[`isChanged(row, field?)`,"`boolean`",`Whether the field, or without a field the row, has something to save.`],[`commit(row)`,"`boolean | Promise<boolean>`","The user left the row: it is checked and sent as the save mode says. `false` when it has a message; in `'wait'`, a promise of whether it was saved. An untouched new row is dropped."],[`add(values?, position?)`,"`T`","Adds a new row at a position of `newRows` (default: the end) and returns it. `values` count as entered values."],[`isUntouched(row)`,"`boolean`","A new row nothing was entered in; leaving it (`commit`) drops it."],[`remove(row)`,"`Promise<boolean>`","Deletes a row as the save mode says: `'batch'` marks it, the other modes send it. A new row is dropped."],[`removeRows(rows)`,"`Promise<boolean>`",`Deletes several rows in one save: one request when the adapter saves in batches, else one per row. Resolves to whether every row was deleted.`],[`removeKeys(keys)`,"`Promise<boolean>`","`removeRows` by key; a key whose row is not found counts as not deleted."],[`restore(row)`,"`void`",`Takes a deletion mark back.`],[`discard(row)`,"`void`",`Drops the edits, marks and messages of a row; a new row is dropped altogether. A row being saved stays.`],[`discardChanges()`,"`void`",`Drops every unsaved change; rows being saved stay.`],[`validate(row)`,"`string | null`","Checks the row now. Returns the first field with a message (`''`: the whole row), or `null` when it passes."],[`statusOf(row)`,"`RowStatus`",`What the row shows ([The state of a row](#status)).`],[`errorsOf(row)`,"`Record<string, string>`","The messages by field; `''` holds the message of the whole row."],[`errorOf(row, field)`,"`string`","One field's message, or `''`."],[`messageOf(row)`,"`string`",`The message of the whole row, or the first field message.`],[`editOf(row)`,"`RowEditState | undefined`","Everything the tracker holds for the row, or `undefined` when it holds nothing."],[`editById(rowId)`,"`RowEditState | undefined`","`editOf` by the id from `rowIdOf`."],[`rowIdOf(row)`,"`string`","The id edits are kept under: the key as text, or `+1`, `+2`, … for a new row."],[`pendingRows()`,"`T[]`",`The rows with something to save, in the order they would be saved.`],[`failedRows()`,"`T[]`",`The rows with a failed save or a message.`],[`changes()`,"`Change<T, K>[]`",`The unsaved changes, in the order they would be saved, without sending them.`],[`saveChanges()`,"`Promise<{ saved, failed }>`",`Saves every unsaved change at once. Rows with a message are not sent and count as failed.`],[`saveRows(rows)`,"`Promise<{ saved, failed }>`",`Saves the changes of these rows at once, whatever the save mode; the other rows keep theirs. Rows with a message are not sent and count as failed.`],[`releaseSaved()`,"`void`","Takes saved new rows out of `newRows`, whether the source has them yet or not."],[`dispose()`,"`void`",`Stops the tracker: the queue is dropped and the source subscription is removed.`]],N=[[`onChanged`,"`{ reason, rows }`",`Occurs on every change the tracker makes, with the reason and the rows concerned ([Events](#events)).`],[`onSaving`,"`{ changes, rows, skip(row), cancel }`","Occurs when rows are about to be sent: change a change's `data`, keep a row back with `skip(row)`, or set `cancel` to keep every row back."],[`onSaved`,"`{ changes, rows, outcomes }`",`Occurs when the answer to a save came, with one outcome per change, in the order they were sent.`]];function P(){return r({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(s,{text:"`ChangeTracker` keeps the unsaved edits, new rows and deletions over a [`DataSource`](/data-layer/data-source) and saves them through its adapter. Edits are kept by row key, not by position, so they survive paging, sorting and scrolling; the row object changes only when the row is saved.",runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(i,{anchor:`tracker`,title:`What a change tracker is`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"A component that edits rows (a grid, a form over a list) holds the entered values in a `ChangeTracker` instead of writing them onto the rows. Each row's draft is stored under its key, so it stays while the source pages, sorts or scrolls, and the row keeps the values it was read with until its save succeeds. The source's adapter must name a key; without one the constructor throws `MJD303`.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{code:C,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"The kit's [DataGrid](/datagrid/editing) creates a change tracker of its own over its data source, configured through the grid's `saveMode`, `newRow` and `validateRow` props, and exposes it through its `changeTracker` property.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(r);let u=e(i,{anchor:`editing`,title:`Editing values`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`setValue(row, field, value)` records an entered value in the row's draft; `getValue(row, field)` returns the value to show: the entered one when there is one, else the row's own. Entering the value the row already has removes the field from the draft, so the row returns to unchanged; the `sameValue` option decides that comparison (by default empty values are the same, dates compare by their moment, and everything else with `Object.is`). `isChanged(row, field?)` indicates whether the field, or without a field the row, has something to save.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`commit(row)` tells the tracker the user left the row: the row is checked and sent as the [save mode](#save-modes) says. A row with a message is not sent and `commit` returns `false`. When the save succeeds, the saved values are written onto the row object, which stays the same object.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"The tracker is not reactive state: components subscribe to [`onChanged`](#events) and read again what they show, as the example below does with the `live` bindings.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{title:`An editable list over a tracker`,files:[...S(`BatchList.tsx`,`products.ts`),l],stack:!0,runover:{},childs:[e(b,{runover:{},childs:[]})]}),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"Every editor above reads through `getValue` and writes through `setValue`; the badge shows `statusOf`, and the field messages come from `errorOf`. With `saveMode: 'batch'`, Delete marks a row and “Save changes” sends everything at once; a price below zero gets a message and its row is kept back. The service answers after a moment and runs in the page; it also rejects a product name another product already has, so two rows with the same name show how server messages reach the editors.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(u);let d=e(i,{anchor:`new-rows`,title:`New rows`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`add(values?, position?)` adds a new row at a position of `newRows` (default: the end) and returns it. The row starts with the values of the `createRow` option; `values` count as entered values and join the draft. The row has no key yet: the tracker identifies it as `+1`, `+2`, … (`rowIdOf`).",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"A new row is the tracker's own object, the one in `newRows`. When it is saved, the entered values are written onto that object and the same object is sent, so a backend that keeps objects, such as an `ArrayAdapter`, keeps this one. A new row whose save failed stays in `newRows` with its values, until it is saved or discarded; a new row nothing was entered in (`isUntouched`) is dropped by `commit` and never sent.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"A saved new row leaves `newRows` once the source has it among its rows, or when a new query starts. With `keepSavedNewRows: true` it stays until the source's `reload()` (or `releaseSaved()`), so a component can keep showing it where it was entered.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(d);let f=e(i,{anchor:`deleting`,title:`Deleting rows`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`remove(row)` deletes a row as the save mode says: `'batch'` marks it (status `'removed'`), the other modes send the deletion at once. A new row is dropped instead of sent. `restore(row)` takes a deletion mark back. When a deletion fails outside `'batch'`, the mark is cleared and the row stays, with status `'failed'` and the server's message; in `'batch'` the mark stays, so `saveChanges()` sends it again.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`removeRows(rows)` deletes several rows in one save: one request when the adapter saves in batches (OData `$batch`, a REST batch endpoint, a SOAP `save` operation), else one request per row. It resolves to whether every row was deleted; in `'batch'` and `'background'`, to whether every row was marked or queued. `removeKeys(keys)` does the same by key; a key whose row is not found counts as not deleted.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(f);let p=e(i,{anchor:`save-modes`,title:`Save modes`,runover:{},childs:[e(c,{head:[`Mode`,`Rows are sent`],rows:T,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`saveChanges()` saves every unsaved change at once and resolves to `{ saved, failed }`. Rows with a message are not sent and count as failed. The changes go out in the order of `saveOrder` (default `['remove', 'update', 'insert']`: deletions first, so unique values are free again), in one request when the adapter saves in batches, else one by one ([the adapter contract](/data-layer/api)). It works in every mode; in `'wait'` and `'background'` it is the way to send failed rows again. `saveRows(rows)` does the same for the given rows only, and the other rows keep their changes: in `'batch'` it is a Save on one row.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`currentRow` names the row the user is in. A message in it does not count in `failedCount` yet, and `'background'` does not send that row again while it is edited.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(p);let m=e(i,{anchor:`sent`,title:`What is sent`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"The tracker saves `Change` objects through the adapter. An update carries only the changed fields in `data`, with the row as it was read in `original`; a deletion carries the key and `original`; an insert carries the values of the new row. Because `original` is the row exactly as the backend returned it, a version the backend needs travels with it: the [OData adapter](/data-layer/odata#writing) sends the `@odata.etag` of `original` as `If-Match`, and a [SOAP or WCF service](/data-layer/soap) can rebuild the whole record from `original` and the changed fields.",runover:{},childs:[]});t.controls.add(n)}},1),e(o,{code:w,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`changes()` returns the unsaved changes in the order they would be saved, without sending them.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(m);let h=e(i,{anchor:`validation`,title:`Validating rows`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`validateField(field, value, context)` is called as a value is entered (`setValue`) and again before the row is saved; it returns a message, or nothing when the value passes. `validateRow(row, context)` is called before the row is saved; it returns messages by field (`''` for the whole row), or one message for the whole row. For the same field, the message of `validateField` takes precedence. The checks receive the row itself, which keeps its values as they were read, and the entered values apart:",runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Context field`,`Description`],rows:E,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"A row with a message is not sent: `commit` returns `false`, and `saveChanges()` counts the row as failed. `validate(row)` runs the checks on demand and returns the first field with a message (`''` for the whole row), or `null` when the row passes.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`errorsOf(row)` returns the messages by field; the key `''` holds the message of the whole row. `errorOf(row, field)` returns one field's message and `messageOf(row)` the row's message, or the first field message. When a save fails, the messages come from the answer: the `fields` of the [`DataError`](/data-layer/api) become the field messages and its text the row message. `setError(row, field, message)` places a message from outside, such as an editor that cannot read its text.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(h);let g=e(i,{anchor:`status`,title:`The state of a row`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`statusOf(row)` returns what the row shows. When several apply, the first of this list wins: `saving`, `failed`, `removed`, `invalid`, `new`, `changed`.",runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Status`,`Meaning`],rows:D,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`editOf(row)` returns everything the tracker holds for a row as a `RowEditState`, or `undefined` when it holds nothing; `editById(id)` looks it up by the id from `rowIdOf(row)`. The state is the tracker's own record and follows every change:",runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Member`,`Description`],rows:O,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`pendingRows()` lists the rows with something to save, in the order they would be saved; `failedRows()` the rows with a failed save or a message; `changes()` the changes themselves. `pendingCount`, `failedCount`, `savingCount` and `hasChanges` count the same without building lists. `discard(row)` drops the edits, marks and messages of a row (a new row is dropped altogether), and `discardChanges()` does it for every row; rows being saved stay.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(g);let _=e(i,{anchor:`events`,title:`Events`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`onChanged` occurs on every change the tracker makes, with a `reason` and the `rows` concerned:",runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Reason`,`Meaning`],rows:k,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`onSaving` occurs when rows are about to be sent. `changes` holds what goes out and `rows` the row of each change. A listener may change a change's `data` to change what is sent, call `skip(row)` to keep one row back (its edits and marks stay, unsent), or set `cancel` to keep every row back; in `'wait'`, a row kept back makes `commit` resolve `false`. During the event an insert's `data` holds the values to save; after it the tracker writes them onto its row object and sends that object.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`onSaved` occurs when the answer came: `changes` and `rows` as they were sent, and one outcome per change, in the same order. An outcome is `{ change, ok: true, key, row? }`, or `{ change, ok: false, error }` with a [`DataError`](/data-layer/api).",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{title:`A save the service rejects`,files:[...S(`RejectedSave.tsx`,`products.ts`),l],stack:!0,runover:{},childs:[e(x,{runover:{},childs:[]})]}),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"The service above rejects a product name another product already has, with a message on the `name` field. Give a row the name of another and save it: the update goes out with only the changed field and `original`, the answer fails, and the field message from `DataError.fields` reaches `errorsOf(row)` and the editor. The log writes what `onSaving` sends and what `onSaved` reports. The service runs in the page.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(_);let v=e(i,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"The options of `new data.ChangeTracker(options)`:",runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Option`,`Default`,`Description`],rows:A,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"The properties of a tracker; none of them is reactive, so components follow `onChanged`:",runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Member`,`Description`],rows:j,runover:{},childs:[]}),e(c,{head:[`Member`,`Returns`,`Description`],rows:M,runover:{},childs:[]}),e(c,{head:[`Event`,`Arguments`,`Description`],rows:N,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`RowStatus` and `RowEditState` are described under [The state of a row](#status), `SaveMode` under [Save modes](#save-modes), and the `Change` and `SaveOutcome` types of the adapter contract in the [API reference of the data layer](/data-layer/api).",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(v)}}})}export{P as default};