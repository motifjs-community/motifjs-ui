import { ApiTable, Example, Rich, Section } from '../../shared/doc';
import { slowAdapterFile } from '../../shared/slow-adapter-file';
import { code, withOrders } from './code';
import BarActions from './examples/BarActions';
import BatchSave from './examples/BatchSave';
import CheckColumns from './examples/CheckColumns';
import MultipleValues from './examples/MultipleValues';
import NewRows from './examples/NewRows';
import RowActions from './examples/RowActions';
import SaveModes from './examples/SaveModes';

export default function DataGridEditingPage() {
  return (
    <>
      <Section anchor="editing" title="Editing and save modes">
        <p>
          <Rich text="Typing on a cell, pressing Enter or F2, or double-clicking opens its editor, and only the active cell has one. Entered values go into the row's draft in the grid's `ChangeTracker`, stored by key, and the row is saved when the user leaves it. `wait` sends the row and waits for the response, `background` sends it through a single queue and continues, and `batch` keeps everything until “Save changes”. A row with a validation message cannot be left, and Escape cancels the edit. The service in this example rejects a note that contains “error”." />
        </p>
        <Example files={[...withOrders('SaveModes.tsx', 'order-service.ts'), slowAdapterFile]} stack>
          <SaveModes />
        </Example>
      </Section>

      <Section anchor="batch" title="Saving all changes at once">
        <p>
          <Rich text="With `saveMode: 'batch'`, every edit, new row and deletion waits for `saveChanges()`. Deletions, updates and new rows are then sent, each type in one call, and rows the server rejects keep their marks. The built-in `save` row action and the Save of the edit form or popup send their own row at once, and the other rows keep waiting. This example uses a server that loads by page, so changes persist while the pages change, and the page's own buttons follow `hasChanges`." />
        </p>
        <Example files={[...withOrders('BatchSave.tsx', 'order-service.ts'), slowAdapterFile]} stack>
          <BatchSave />
        </Example>
      </Section>

      <Section anchor="new-rows" title="New rows">
        <p>
          <Rich text="`addRow()` or the toolbar's “New row” opens a row at the bottom (the grid scrolls to the very end, and a virtual list loads only the last block) or at the top, with the first editable cell in edit mode. Tab on the last cell of a new row saves it and opens the next one, Escape discards it, and an untouched row is removed automatically." />
        </p>
        <p>
          <Rich text="With `newRow.pinned` an empty row stays in view at that position while the rows scroll. Typing into it makes it a new row, which stays there while it is edited; once it is left it joins the new rows and the empty row comes back. “New row” and the Tab chain go to it. It is not shown with `editMode` `'form'` or `'popup'`." />
        </p>
        <Example files={withOrders('NewRows.tsx')} stack>
          <NewRows />
        </Example>
      </Section>

      <Section anchor="multiple" title="Columns with several values">
        <p>
          <Rich text="With `multiple: true`, a cell holds a list of values (an array) of the column's `type`: `list` choices, `lookup` keys, numbers or texts. It shows their texts joined the way the locale writes lists (“Red, Navy”) and is edited with a `TagBox`. A pick adds or removes a value and leaves the list open, and a text or number column takes typed texts as values. Enter on the empty input, Tab or leaving the cell keeps the values; Escape closes the list, then clears the typed text, then cancels the edit. An empty list is no value, so `required` asks for at least one." />
        </p>
        <Example files={code('MultipleValues.tsx', 'customers.ts')} stack>
          <MultipleValues />
        </Example>
        <p>
          <Rich text="A filter condition holds when one of the values passes it, and with `<>` when none of them does. The header filter lists the values one by one, a row counted once for each, and the search finds the text of any value. Rows sort and group by the joined texts, copying and exporting write them, and pasted text is split at the locale's separator. With an `ODataAdapter`, name the fields in its `collections` option so that their conditions are written with `any()`." />
        </p>
      </Section>

      <Section anchor="check-columns" title="Check box columns">
        <p>
          <Rich text="With `booleanDisplay: 'check'` (or a column's `display`), a yes/no column shows its values as check boxes. A click on the box or Space on the cell checks and unchecks it without opening an editor, where the column can be edited, and with `toggleable` also in a grid that is not. `saveOnToggle` sends the row at once, as the save mode says, instead of when it is left; batch mode keeps it for “Save changes”. With `applyToSelected`, a box changed on a selected row gives its value to every selected row, and they are sent together. `threeState` shows an empty value as indeterminate. `onCellToggling` can keep a change, and `onCellToggled` tells which rows took which value." />
        </p>
        <p>
          <Rich text="The header of such a column has a check box for every row (`toggleAll`): checked when all the rows are, indeterminate when some are, and a click or Space gives every row the same value, sent in one save. If a save sent by a toggle fails, the boxes go back to their values before it, and `onDataErrorOccurred` tells why." />
        </p>
        <Example files={[...withOrders('CheckColumns.tsx'), slowAdapterFile]} stack>
          <CheckColumns />
        </Example>
        <ApiTable
          head={['Setting', 'Default', 'Description']}
          rows={[
            ['booleanDisplay', "`'text'`", "How yes/no columns show their values: the `yes` and `no` strings (`'text'`) or check boxes (`'check'`). A column's `display` takes precedence."],
            ['toggleable', '`false`', 'The boxes can be checked where the grid is not editable. A column\'s own `editable` takes precedence.'],
            ['saveOnToggle', '`false`', 'A toggled box sends its row at once instead of when the row is left. Batch mode still waits for “Save changes”.'],
            ['applyToSelected', '`false`', 'A box toggled on a selected row gives its value to every loaded selected row, sent together.'],
            ['toggleAll', '`true`', 'The check box in the header of a column whose boxes can be toggled.'],
            ['threeState', '`false`', 'An empty value shows as indeterminate, and a click goes unchecked, checked, indeterminate.'],
          ]}
        />
      </Section>

      <Section anchor="actions" title="Row actions">
        <p>
          <Rich text="`actions` defines the buttons for each row, as a list or as a function of the row and its state (`isNew`, `isEditing`, `isDirty`, `isSaving`, `hasError`, `isRemoved`, `isSelected`). When a value read by the function changes, the row's buttons update. Built-in actions are referenced by name. Buttons that do not fit in the column move to the “more” menu, and those listed first stay visible. The column can be at the start or the end, pinned to its edge or scrolling with the rows." />
        </p>
        <Example files={withOrders('RowActions.tsx')} stack>
          <RowActions />
        </Example>
        <p>
          <Rich text="Actions can also appear in the toolbar (`actionsLocation: 'toolbar'`, with the `rowActions` item) or in the bottom bar (`'bottom'`) for the rows they apply to: the selected rows, or the active row when nothing is selected (`actionsTarget`). With no row, nothing appears. With one row, its own actions appear as the row would show them. With several rows, only the actions common to all of them appear, each with a row count (“Approve (3)”), and an action is disabled if it is disabled for any of the rows (`actionsMultipleEnabled: 'any'` runs it on the rows where it is enabled). An action's `location` takes precedence, so “Approve” can be in the toolbar while “Edit” stays in the row, and the column appears only when it contains an action. `onclickMany` runs once with every row. Without it, `onclick` runs row by row and waits for any promise, with progress and a Stop button over the rows, and the outcome is announced (“2 of 3 done, 1 failed”). The built-in `remove` action marks all the rows in batch mode, and in other modes sends them in one save (`ChangeTracker.removeRows`, which is one request when the adapter saves in batches, such as OData `$batch`, a REST batch endpoint or a SOAP `save`). An action's `tone` colors its button and menu items (`'danger'` for the built-in `remove`, and `'accent'` for `save`)." />
        </p>
        <p>
          <Rich text="Every row's actions also appear in its context menu (right-click or Shift+F10), wherever they are displayed. Within a selection of several rows, the menu shows the actions common to all of them. With `actionsDisplay: 'menu'`, a row shows only its “more” button with every action in its menu, and the bars show one “Actions” menu button. An action's `menu` setting keeps it either always in the menu or always as a button." />
        </p>
        <p>
          <Rich text="After “select all” on a server, the rows are not loaded. Only actions with `onclickSelection` appear in that case, and they receive the selection in the form of `grid.selection` (`all`, `keys`, `except`, `filter`) to send to the server, so that every row does not have to be loaded." />
        </p>
        <Example files={withOrders('BarActions.tsx')} stack>
          <BarActions />
        </Example>
        <ApiTable
          head={['Setting', 'Default', 'Description']}
          rows={[
            ['actionsLocation', "`'row'`", "Where the actions appear: `'row'`, `'toolbar'` (the `rowActions` toolbar item at the start, which can be placed through `toolbar.items` like other items) or `'bottom'` (the start of the bottom bar)."],
            ['actionsTarget', "`'auto'`", "The rows the bars act on: `'selection'`, `'focused'` (the active row) or `'auto'` (the selected rows when selection is on, otherwise the active row)."],
            ['actionsDisplay', "`'auto'`", "`'auto'` shows the buttons that fit, and the rest are in “more”. `'menu'` shows only the “more” button per row (the column is as wide as that button, or `actionsWidth` when an action is always a button) and one “Actions” menu button in the bars. The context menu always lists all of them."],
            ['actionsMultipleEnabled', "`'all'`", "Whether an action on several rows is available when it is enabled for all of them, or for any of them (`'any'` runs it on those rows)."],
            ['actionsShowCount', '`true`', 'Adds the row count after the text of an action that applies to several rows (“Approve (3)”).'],
            ['actionsStopOnError', '`false`', 'When running row by row, a failed row stops the remaining rows.'],
            ['actionsProgress, actionsStopButton', '`true`, `true`', 'The panel over the rows while an action runs on several rows (once one of them has returned a promise), and its Stop button.'],
            ['actionsContextMenu', '`true`', 'Includes a row\'s actions in its context menu.'],
          ]}
        />
        <ApiTable
          head={['Action field', 'Description']}
          rows={[
            ['id, text, icon, showText, hint', 'The same as in the row. Rows share an action through its `id`.'],
            ['tone', "`'standard' | 'accent' | 'danger'`, default `'standard'`. The color of its button and of its item in the “more” menu, the context menu and the bars' “Actions” menu."],
            ['visible, disabled', '`boolean` or `(row, state) => boolean`, evaluated for each row. With several rows, it must be visible for every row, and it is disabled as set by `actionsMultipleEnabled`.'],
            ['location', "`Bind<'row' | 'toolbar' | 'bottom'>`. Takes precedence over `actionsLocation`."],
            ['menu', "`Bind<'auto' | 'always' | 'never'>`, default `'auto'`. Whether it moves to the “more” menu when it does not fit, is always there, or never is (a button even with the `'menu'` display)."],
            ['multiple', '`Bind<boolean>`, default `true` (`false` for the built-in `edit`). Whether it can run on several rows.'],
            ['multipleEnabled, stopOnError, showCount, contextMenu', 'The action\'s own `actionsMultipleEnabled`, `actionsStopOnError`, `actionsShowCount` and `actionsContextMenu`, each of which takes precedence.'],
            ['beginGroup', 'A separator before it in a menu.'],
            ['onclick(row, state)', 'Runs for one row. On several rows, without `onclickMany`, it runs for each one in turn. A promise is awaited, and an exception, a rejection or a promise of `false` counts the row as failed.'],
            ['onclickMany(rows, e)', 'Runs once for several rows, and for one row too if there is no `onclick`. `e` is `{ location, signal, progress(done, total?) }`, and Stop aborts `signal`.'],
            ['onclickSelection(selection, e)', 'Runs for a selection whose rows are not loaded (“select all” on a server), with the selection state. Only these actions appear in that case.'],
          ]}
        />
        <ApiTable
          head={['Member', 'Parameters / return value', 'Description']}
          rows={[
            ['onActionRunning', '`{ action, rows, selection, location, cancel }`', 'Occurs before an action runs (in a row, a bar, a row\'s menu or programmatically). Set `cancel` to stop it. `rows` is empty for a selection that is not loaded.'],
            ['onActionRan', '`{ action, rows, location, done, failed, canceled, errors }`', 'Occurs after an action runs. Without a listener, exceptions from failed rows go to the console.'],
            ['runAction(id, rows?)', '`Promise<GridActionRanEventArgs | null>`', 'Runs an action on `rows`, or on the rows the bars currently act on, where it is visible and enabled. Returns `null` when it is unavailable or was canceled.'],
            ['actionTargets', '`T[]`, reactive', 'The rows the bars currently act on. Empty for a selection that is not loaded.'],
            ['barActions', '`GridBarAction[]`, reactive', 'The actions the toolbar and the bottom bar currently show: `{ action, location, text, count, disabled, rows }`.'],
            ['stopAction()', '`void`', 'Stops the action running on several rows, as its Stop button does.'],
          ]}
        />
      </Section>
    </>
  );
}
