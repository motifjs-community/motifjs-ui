import { ApiTable, Code, Example, Rich, Section } from '../../../shared/doc';
import { slowAdapterFile } from '../../../shared/slow-adapter-file';
import { sources } from '../../../shared/sources';
import BatchList from './examples/BatchList';
import RejectedSave from './examples/RejectedSave';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

const QUICK_START = `import { data } from '@motifx-community/data';

const orders = new data.DataSource<Order, number>({ adapter, loadMode: 'all' });
await orders.load();

const tracker = new data.ChangeTracker<Order, number>({ source: orders });
const row = orders.rowByKey(1)!;

tracker.setValue(row, 'amount', 12); // shown with tracker.getValue(row, 'amount')
await tracker.commit(row);           // the user left the row: it is checked and saved
const added = tracker.add({ customer: 'Ada' });`;

const CHANGES = `const changes = tracker.changes();
// [
//   { type: 'remove', key: 2, original: { id: 2, name: 'Oak bookshelf', … } },
//   { type: 'update', key: 1, data: { price: 450 }, original: { id: 1, name: 'Walnut desk', price: 420, … } },
//   { type: 'insert', data: { name: 'Pine stool', price: 49 } },
// ]`;

const SAVE_MODES = [
  ["'wait'", 'A row is sent when the user leaves it (`commit`), and the caller waits for the answer: `commit` resolves to whether the row was saved. The default.'],
  ["'background'", 'The same, through one queue, without waiting: `commit` returns `true` at once, and rows are sent in the order they were left. A row changed again while it is being saved is sent again, unless it is `currentRow`.'],
  ["'batch'", 'Only `saveChanges()` sends. Edits, new rows and deletion marks collect until then.'],
];

const CHECK_CONTEXT = [
  ['row', 'The row itself, which keeps its values as they were read until the row is saved. `validateField` receives it in the context; `validateRow` receives it as its first argument.'],
  ['values', 'The entered values by field, not saved yet.'],
  ['isNew', 'Indicates whether the row was added and never saved.'],
  ['changed', 'The fields with entered values (`validateRow` only).'],
  ['getValue(field)', "The value the field would be saved with: the entered one when there is one, else the row's."],
];

const STATUSES = [
  ["''", 'Nothing to save: the tracker holds nothing for the row.'],
  ["'new'", 'Added and never saved.'],
  ["'changed'", 'Entered values wait to be saved.'],
  ["'removed'", "Marked for deletion (`'batch'`), or being deleted."],
  ["'saving'", 'Sent; the answer has not come yet.'],
  ["'failed'", 'The last save failed.'],
  ["'invalid'", 'A check left a message.'],
];

const EDIT_STATE = [
  ['rowId', 'The id edits are kept under: the key as text, or `+1`, `+2`, … for a new row.'],
  ['row', 'The row object; for a new row, the one in `newRows`.'],
  ['isNew', 'Added and never saved.'],
  ['removed', "Marked for deletion (`'batch'`), or being deleted."],
  ['saving', 'Sent; the answer has not come yet.'],
  ['failed', 'The last save failed.'],
  ['draft', 'The entered values by field.'],
  ['errors', "Messages by field; `''` holds the message of the whole row."],
];

const REASONS = [
  ["'edited'", 'Values, marks or messages changed.'],
  ["'added'", 'New rows were added.'],
  ["'dropped'", 'New rows were taken away before they were saved.'],
  ["'saving'", 'Rows were sent.'],
  ["'saved'", 'The answer came and the rows were saved.'],
  ["'failed'", 'The answer came and the rows were not saved.'],
  ["'released'", 'Saved new rows left `newRows` because the source now has them.'],
];

const OPTIONS = [
  ['source', '—', 'The `DataSource` the changes are kept over and saved through. Its adapter must name a key; without one the constructor throws `MJD303`.'],
  ['saveMode', "`'wait'`", 'When rows are sent ([Save modes](#save-modes)).'],
  ['createRow', '—', 'The values a new row starts with.'],
  ['validateField', '—', 'Checks a value as it is entered and before the row is saved; returns a message, or nothing when the value passes ([Validation](#validation)).'],
  ['validateRow', '—', "Checks a row before it is saved: messages by field (`''` for the whole row), or one message for the whole row."],
  ['keepSavedNewRows', '`false`', "Saved new rows stay in `newRows` until the source's `reload()` or `releaseSaved()`, even when the source has them, so a component can keep showing them where they were entered."],
  ['saveOrder', "`['remove', 'update', 'insert']`", 'The order `saveChanges()` sends the changes in. The default sends deletions first, so unique values are free again.'],
  ['sameValue(a, b, field)', '—', 'Whether an entered value is the one the row has, so it is no change. By default empty values (`null`, `undefined`, `\'\'`) are the same, dates compare by their moment, and everything else with `Object.is`.'],
];

const PROPERTIES = [
  ['source', 'The `DataSource` the tracker was created over.'],
  ['saveMode', 'The save mode the tracker was created with.'],
  ['currentRow', 'The row the user is in, set by the editing component. A message in it does not count in `failedCount` yet, and `\'background\'` does not send it again while it is edited.'],
  ['newRows', 'The rows added here: unsaved ones, and saved ones until the source has them among its rows or a new query starts (with `keepSavedNewRows`, until the source\'s `reload()`).'],
  ['pendingCount', 'The number of rows with something to save. An untouched new row does not count.'],
  ['failedCount', 'The number of rows with a failed save, plus the rows with a message other than `currentRow`.'],
  ['savingCount', 'The number of rows being saved.'],
  ['hasChanges', 'Indicates whether `pendingCount` is above zero.'],
];

const METHODS = [
  ['getValue(row, field)', '`unknown`', 'The value to show: the entered one when there is one, else the row\'s.'],
  ['setValue(row, field, value)', '`void`', 'Records an entered value in the row\'s draft and checks the field at once. The value the row already has is no change.'],
  ['setError(row, field, message)', '`void`', 'Places a message on a field from outside, such as an editor that cannot read its text.'],
  ['isChanged(row, field?)', '`boolean`', 'Whether the field, or without a field the row, has something to save.'],
  ['commit(row)', '`boolean | Promise<boolean>`', "The user left the row: it is checked and sent as the save mode says. `false` when it has a message; in `'wait'`, a promise of whether it was saved. An untouched new row is dropped."],
  ['add(values?, position?)', '`T`', 'Adds a new row at a position of `newRows` (default: the end) and returns it. `values` count as entered values.'],
  ['isUntouched(row)', '`boolean`', 'A new row nothing was entered in; leaving it (`commit`) drops it.'],
  ['remove(row)', '`Promise<boolean>`', "Deletes a row as the save mode says: `'batch'` marks it, the other modes send it. A new row is dropped."],
  ['removeRows(rows)', '`Promise<boolean>`', 'Deletes several rows in one save: one request when the adapter saves in batches, else one per row. Resolves to whether every row was deleted.'],
  ['removeKeys(keys)', '`Promise<boolean>`', '`removeRows` by key; a key whose row is not found counts as not deleted.'],
  ['restore(row)', '`void`', 'Takes a deletion mark back.'],
  ['discard(row)', '`void`', 'Drops the edits, marks and messages of a row; a new row is dropped altogether. A row being saved stays.'],
  ['discardChanges()', '`void`', 'Drops every unsaved change; rows being saved stay.'],
  ['validate(row)', '`string | null`', "Checks the row now. Returns the first field with a message (`''`: the whole row), or `null` when it passes."],
  ['statusOf(row)', '`RowStatus`', 'What the row shows ([The state of a row](#status)).'],
  ['errorsOf(row)', '`Record<string, string>`', "The messages by field; `''` holds the message of the whole row."],
  ['errorOf(row, field)', '`string`', "One field's message, or `''`."],
  ['messageOf(row)', '`string`', 'The message of the whole row, or the first field message.'],
  ['editOf(row)', '`RowEditState | undefined`', 'Everything the tracker holds for the row, or `undefined` when it holds nothing.'],
  ['editById(rowId)', '`RowEditState | undefined`', '`editOf` by the id from `rowIdOf`.'],
  ['rowIdOf(row)', '`string`', 'The id edits are kept under: the key as text, or `+1`, `+2`, … for a new row.'],
  ['pendingRows()', '`T[]`', 'The rows with something to save, in the order they would be saved.'],
  ['failedRows()', '`T[]`', 'The rows with a failed save or a message.'],
  ['changes()', '`Change<T, K>[]`', 'The unsaved changes, in the order they would be saved, without sending them.'],
  ['saveChanges()', '`Promise<{ saved, failed }>`', 'Saves every unsaved change at once. Rows with a message are not sent and count as failed.'],
  ['saveRows(rows)', '`Promise<{ saved, failed }>`', 'Saves the changes of these rows at once, whatever the save mode; the other rows keep theirs. Rows with a message are not sent and count as failed.'],
  ['releaseSaved()', '`void`', 'Takes saved new rows out of `newRows`, whether the source has them yet or not.'],
  ['dispose()', '`void`', 'Stops the tracker: the queue is dropped and the source subscription is removed.'],
];

const EVENTS = [
  ['onChanged', '`{ reason, rows }`', 'Occurs on every change the tracker makes, with the reason and the rows concerned ([Events](#events)).'],
  ['onSaving', '`{ changes, rows, skip(row), cancel }`', "Occurs when rows are about to be sent: change a change's `data`, keep a row back with `skip(row)`, or set `cancel` to keep every row back."],
  ['onSaved', '`{ changes, rows, outcomes }`', 'Occurs when the answer to a save came, with one outcome per change, in the order they were sent.'],
];

export default function DataLayerChangesPage() {
  return (
    <>
      <p class="lead">
        <Rich text="`ChangeTracker` keeps the unsaved edits, new rows and deletions over a [`DataSource`](/data-layer/data-source) and saves them through its adapter. Edits are kept by row key, not by position, so they survive paging, sorting and scrolling; the row object changes only when the row is saved." />
      </p>

      <Section anchor="tracker" title="What a change tracker is">
        <p>
          <Rich text="A component that edits rows (a grid, a form over a list) holds the entered values in a `ChangeTracker` instead of writing them onto the rows. Each row's draft is stored under its key, so it stays while the source pages, sorts or scrolls, and the row keeps the values it was read with until its save succeeds. The source's adapter must name a key; without one the constructor throws `MJD303`." />
        </p>
        <Code code={QUICK_START} />
        <p>
          <Rich text="The kit's [DataGrid](/datagrid/editing) creates a change tracker of its own over its data source, configured through the grid's `saveMode`, `newRow` and `validateRow` props, and exposes it through its `changeTracker` property." />
        </p>
      </Section>

      <Section anchor="editing" title="Editing values">
        <p>
          <Rich text="`setValue(row, field, value)` records an entered value in the row's draft; `getValue(row, field)` returns the value to show: the entered one when there is one, else the row's own. Entering the value the row already has removes the field from the draft, so the row returns to unchanged; the `sameValue` option decides that comparison (by default empty values are the same, dates compare by their moment, and everything else with `Object.is`). `isChanged(row, field?)` indicates whether the field, or without a field the row, has something to save." />
        </p>
        <p>
          <Rich text="`commit(row)` tells the tracker the user left the row: the row is checked and sent as the [save mode](#save-modes) says. A row with a message is not sent and `commit` returns `false`. When the save succeeds, the saved values are written onto the row object, which stays the same object." />
        </p>
        <p>
          <Rich text="The tracker is not reactive state: components subscribe to [`onChanged`](#events) and read again what they show, as the example below does with the `live` bindings." />
        </p>
        <Example title="An editable list over a tracker" files={[...code('BatchList.tsx', 'products.ts'), slowAdapterFile]} stack>
          <BatchList />
        </Example>
        <p>
          <Rich text="Every editor above reads through `getValue` and writes through `setValue`; the badge shows `statusOf`, and the field messages come from `errorOf`. With `saveMode: 'batch'`, Delete marks a row and “Save changes” sends everything at once; a price below zero gets a message and its row is kept back. The service answers after a moment and runs in the page; it also rejects a product name another product already has, so two rows with the same name show how server messages reach the editors." />
        </p>
      </Section>

      <Section anchor="new-rows" title="New rows">
        <p>
          <Rich text="`add(values?, position?)` adds a new row at a position of `newRows` (default: the end) and returns it. The row starts with the values of the `createRow` option; `values` count as entered values and join the draft. The row has no key yet: the tracker identifies it as `+1`, `+2`, … (`rowIdOf`)." />
        </p>
        <p>
          <Rich text="A new row is the tracker's own object, the one in `newRows`. When it is saved, the entered values are written onto that object and the same object is sent, so a backend that keeps objects, such as an `ArrayAdapter`, keeps this one. A new row whose save failed stays in `newRows` with its values, until it is saved or discarded; a new row nothing was entered in (`isUntouched`) is dropped by `commit` and never sent." />
        </p>
        <p>
          <Rich text="A saved new row leaves `newRows` once the source has it among its rows, or when a new query starts. With `keepSavedNewRows: true` it stays until the source's `reload()` (or `releaseSaved()`), so a component can keep showing it where it was entered." />
        </p>
      </Section>

      <Section anchor="deleting" title="Deleting rows">
        <p>
          <Rich text="`remove(row)` deletes a row as the save mode says: `'batch'` marks it (status `'removed'`), the other modes send the deletion at once. A new row is dropped instead of sent. `restore(row)` takes a deletion mark back. When a deletion fails outside `'batch'`, the mark is cleared and the row stays, with status `'failed'` and the server's message; in `'batch'` the mark stays, so `saveChanges()` sends it again." />
        </p>
        <p>
          <Rich text="`removeRows(rows)` deletes several rows in one save: one request when the adapter saves in batches (OData `$batch`, a REST batch endpoint, a SOAP `save` operation), else one request per row. It resolves to whether every row was deleted; in `'batch'` and `'background'`, to whether every row was marked or queued. `removeKeys(keys)` does the same by key; a key whose row is not found counts as not deleted." />
        </p>
      </Section>

      <Section anchor="save-modes" title="Save modes">
        <ApiTable head={['Mode', 'Rows are sent']} rows={SAVE_MODES} />
        <p>
          <Rich text="`saveChanges()` saves every unsaved change at once and resolves to `{ saved, failed }`. Rows with a message are not sent and count as failed. The changes go out in the order of `saveOrder` (default `['remove', 'update', 'insert']`: deletions first, so unique values are free again), in one request when the adapter saves in batches, else one by one ([the adapter contract](/data-layer/api)). It works in every mode; in `'wait'` and `'background'` it is the way to send failed rows again. `saveRows(rows)` does the same for the given rows only, and the other rows keep their changes: in `'batch'` it is a Save on one row." />
        </p>
        <p>
          <Rich text="`currentRow` names the row the user is in. A message in it does not count in `failedCount` yet, and `'background'` does not send that row again while it is edited." />
        </p>
      </Section>

      <Section anchor="sent" title="What is sent">
        <p>
          <Rich text="The tracker saves `Change` objects through the adapter. An update carries only the changed fields in `data`, with the row as it was read in `original`; a deletion carries the key and `original`; an insert carries the values of the new row. Because `original` is the row exactly as the backend returned it, a version the backend needs travels with it: the [OData adapter](/data-layer/odata#writing) sends the `@odata.etag` of `original` as `If-Match`, and a [SOAP or WCF service](/data-layer/soap) can rebuild the whole record from `original` and the changed fields." />
        </p>
        <Code code={CHANGES} />
        <p>
          <Rich text="`changes()` returns the unsaved changes in the order they would be saved, without sending them." />
        </p>
      </Section>

      <Section anchor="validation" title="Validating rows">
        <p>
          <Rich text="`validateField(field, value, context)` is called as a value is entered (`setValue`) and again before the row is saved; it returns a message, or nothing when the value passes. `validateRow(row, context)` is called before the row is saved; it returns messages by field (`''` for the whole row), or one message for the whole row. For the same field, the message of `validateField` takes precedence. The checks receive the row itself, which keeps its values as they were read, and the entered values apart:" />
        </p>
        <ApiTable head={['Context field', 'Description']} rows={CHECK_CONTEXT} />
        <p>
          <Rich text="A row with a message is not sent: `commit` returns `false`, and `saveChanges()` counts the row as failed. `validate(row)` runs the checks on demand and returns the first field with a message (`''` for the whole row), or `null` when the row passes." />
        </p>
        <p>
          <Rich text="`errorsOf(row)` returns the messages by field; the key `''` holds the message of the whole row. `errorOf(row, field)` returns one field's message and `messageOf(row)` the row's message, or the first field message. When a save fails, the messages come from the answer: the `fields` of the [`DataError`](/data-layer/api) become the field messages and its text the row message. `setError(row, field, message)` places a message from outside, such as an editor that cannot read its text." />
        </p>
      </Section>

      <Section anchor="status" title="The state of a row">
        <p>
          <Rich text="`statusOf(row)` returns what the row shows. When several apply, the first of this list wins: `saving`, `failed`, `removed`, `invalid`, `new`, `changed`." />
        </p>
        <ApiTable head={['Status', 'Meaning']} rows={STATUSES} />
        <p>
          <Rich text="`editOf(row)` returns everything the tracker holds for a row as a `RowEditState`, or `undefined` when it holds nothing; `editById(id)` looks it up by the id from `rowIdOf(row)`. The state is the tracker's own record and follows every change:" />
        </p>
        <ApiTable head={['Member', 'Description']} rows={EDIT_STATE} />
        <p>
          <Rich text="`pendingRows()` lists the rows with something to save, in the order they would be saved; `failedRows()` the rows with a failed save or a message; `changes()` the changes themselves. `pendingCount`, `failedCount`, `savingCount` and `hasChanges` count the same without building lists. `discard(row)` drops the edits, marks and messages of a row (a new row is dropped altogether), and `discardChanges()` does it for every row; rows being saved stay." />
        </p>
      </Section>

      <Section anchor="events" title="Events">
        <p>
          <Rich text="`onChanged` occurs on every change the tracker makes, with a `reason` and the `rows` concerned:" />
        </p>
        <ApiTable head={['Reason', 'Meaning']} rows={REASONS} />
        <p>
          <Rich text="`onSaving` occurs when rows are about to be sent. `changes` holds what goes out and `rows` the row of each change. A listener may change a change's `data` to change what is sent, call `skip(row)` to keep one row back (its edits and marks stay, unsent), or set `cancel` to keep every row back; in `'wait'`, a row kept back makes `commit` resolve `false`. During the event an insert's `data` holds the values to save; after it the tracker writes them onto its row object and sends that object." />
        </p>
        <p>
          <Rich text="`onSaved` occurs when the answer came: `changes` and `rows` as they were sent, and one outcome per change, in the same order. An outcome is `{ change, ok: true, key, row? }`, or `{ change, ok: false, error }` with a [`DataError`](/data-layer/api)." />
        </p>
        <Example title="A save the service rejects" files={[...code('RejectedSave.tsx', 'products.ts'), slowAdapterFile]} stack>
          <RejectedSave />
        </Example>
        <p>
          <Rich text="The service above rejects a product name another product already has, with a message on the `name` field. Give a row the name of another and save it: the update goes out with only the changed field and `original`, the answer fails, and the field message from `DataError.fields` reaches `errorsOf(row)` and the editor. The log writes what `onSaving` sends and what `onSaved` reports. The service runs in the page." />
        </p>
      </Section>

      <Section anchor="api" title="API reference">
        <p>
          <Rich text="The options of `new data.ChangeTracker(options)`:" />
        </p>
        <ApiTable head={['Option', 'Default', 'Description']} rows={OPTIONS} />
        <p>
          <Rich text="The properties of a tracker; none of them is reactive, so components follow `onChanged`:" />
        </p>
        <ApiTable head={['Member', 'Description']} rows={PROPERTIES} />
        <ApiTable head={['Member', 'Returns', 'Description']} rows={METHODS} />
        <ApiTable head={['Event', 'Arguments', 'Description']} rows={EVENTS} />
        <p>
          <Rich text="`RowStatus` and `RowEditState` are described under [The state of a row](#status), `SaveMode` under [Save modes](#save-modes), and the `Change` and `SaveOutcome` types of the adapter contract in the [API reference of the data layer](/data-layer/api)." />
        </p>
      </Section>
    </>
  );
}
