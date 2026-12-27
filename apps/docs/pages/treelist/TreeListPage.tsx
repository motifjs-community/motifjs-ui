import { ApiTable, Code, Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import BudgetTree from './examples/BudgetTree';
import DragTree from './examples/DragTree';
import EditTree from './examples/EditTree';
import ExportTree from './examples/ExportTree';
import Filtering from './examples/Filtering';
import Folders from './examples/Folders';
import LargeTree from './examples/LargeTree';
import LoadChildren from './examples/LoadChildren';
import OrgChart from './examples/OrgChart';
import SelectBranches from './examples/SelectBranches';
import ServerTree from './examples/ServerTree';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

const PROPS = [
  ['rows, dataSource', 'see DataGrid', '—', 'Flat rows with a `parentId`, or nested rows with a `children` array. A source with `loadMode: \'all\'` is read whole; any other is read on demand.'],
  ['rowKey', '`string | (row) => unknown`', "`'id'`", 'The key of a row. Parents are named by it.'],
  ['parentField', '`ItemField<T>`', "`'parentId'`", 'Flat rows: the key of a row\'s parent. Setting it, or rows with a `parentId`, makes the rows flat. A row whose parent is empty, `rootValue` or not among the rows is a root.'],
  ['childrenField', '`ItemField<T>`', "`'children'`", 'Nested rows: the rows right below a row.'],
  ['rootValue', '`unknown`', '—', 'Flat rows: the parent key of the roots, besides `null` and `undefined`.'],
  ['loadChildren', '`(row) => T[] | Promise<T[]>`', '—', 'Loads the rows right below a row the first time it opens.'],
  ['hasChildrenField', '`ItemField<T>`', "`'hasChildren'`", 'On demand: whether a row has rows below it before they load. `false` means none, so the row has no arrow. A row that does not say keeps its arrow until it opens empty.'],
  ['autoExpandAll', '`boolean`', '`false`', 'Opens every row at the start. Rows read on demand then load level by level.'],
  ['expandedKeys', '`Bind<unknown[]>`', '`[]`', 'The open rows. `onRowExpanded` and `onRowCollapsed` report the rows the user opens and closes. An open row read on demand loads the rows below it once it shows.'],
  ['filterMode', "`Bind<'withAncestors' | 'fullBranch' | 'matchOnly'>`", "`'withAncestors'`", 'How filtered rows show: with the rows above them, also with every row below a row that matches, or the matches alone as a flat list.'],
  ['treeColumn', '`string`', 'the first visible column', 'The column that shows the indent and the arrow.'],
  ['rowDragging', 'see DataGrid', '—', 'With `allowReordering`, a row is dragged beside other rows; with `allowDropInsideItem`, onto a row too. The list moves the row in the data itself: `onReorder` is not raised.'],
  ['recursiveSelection', '`Bind<boolean>`', '`false`', 'With `selection: \'multiple\'`: selecting a row selects every row below it, and a row is selected while every row below it is. A row with some of them selected shows a mixed check box.'],
  ['nodeSummary', '`Bind<TreeListNodeSummaryItem[]>`', '`[]`', 'Summaries of the rows below a row: each item\'s `column` shows, in every row with rows below it, their `summaryType` (`sum`, `count`, `min`, `max`, `avg` or `custom` with `calculate(rows, row)`) in place of the row\'s own value, read only. `leavesOnly` counts the rows with nothing below them; `valueField` reads the value from a field of the row; `displayFormat` and `customizeText` write the text.'],
  ['layoutKey', '`string`', '—', 'As in a DataGrid (the columns, the sort, the filters, the search), and the open rows and the selection too.'],
  ['deleteMode', "`Bind<'cascade' | 'restrict'>`", "`'cascade'`", 'Deleting a row deletes the rows below it too, or, with `restrict`, a row with rows below it is not deleted: its delete action is off.'],
  ['every other DataGrid prop', 'see DataGrid', '', 'Columns, editing, selection, filters, search, summaries, export and scrolling work as in a DataGrid. Grouping is off.'],
];

const METHODS = [
  ['expandRow(key), collapseRow(key)', '`boolean`', 'Opens or closes a row. Returns whether it changed: a row with nothing below it does not open. The cancelable events run.'],
  ['isRowExpanded(key)', '`boolean`', 'Whether the rows below the row show. Reactive.'],
  ['expandAll(), collapseAll()', '`void`', 'Opens or closes every row, with no event per row.'],
  ['reloadRows()', '`void`', 'On demand: drops every row that loaded, the roots of a source too, and reads them again, the rows below the open rows as well.'],
  ['getNode(key)', '`TreeListNode | null`', 'The row and where it stands: `{ key, row, level, parentKey, childKeys, hasChildren, expanded }`.'],
  ['getSelectedRowKeys(mode?)', '`unknown[]`', 'The keys of the selected rows: `all` (the default), `leavesOnly` those with no rows below them, or `excludeRecursive` the tops of the selected branches.'],
  ['addChildRow(parentKey, values?)', '`Promise<boolean>`', 'Opens the row and adds a new row below it, its `parentField` written. Saved, the row goes into the given rows (the parent\'s `children` for nested rows) or to the source.'],
  ['moveNode(key, parentKey, index?)', '`Promise<boolean>`', 'Moves a row below the row with `parentKey` (`null`: a root), at `index` among the rows beside it there (last when not given), as a drop does. A row does not go into its own branch.'],
  ['deleteRow(row), deleteRows(rows)', '`Promise<boolean>`', 'As in a DataGrid, with `deleteMode`: the rows below go too, or a row with rows below it stays.'],
  ['exportSheet(options), exportCsv(options), exportRows(options)', 'see DataGrid', 'The rows in tree order: those that show open, or every row with `collapsedRows: true`. In a sheet a row has its level, and the cell of the tree column has it as `indent`.'],
  ['every other DataGrid method', 'see DataGrid', 'Editing, selection, focus and the rest.'],
];

const EVENTS = [
  ['onRowExpanding(e), onRowCollapsing(e)', 'Occurs before a row opens or closes. `e`: `{ kind: \'node\', key, row, cancel }`. Set `e.cancel = true` to keep it as it is.'],
  ['onRowExpanded(e), onRowCollapsed(e)', 'Occurs after a row opens or closes. `e`: `{ kind: \'node\', key, row }`. A row whose rows load on demand opens when they arrive.'],
  ['onRowReordering(e)', 'Occurs before a row moves: dropped, moved with the keys, or by `moveNode()`. `e`: `{ key, row, parentKey, index, fromParentKey, fromIndex, cancel }`. Set `e.cancel = true` to keep it where it is.'],
  ['onRowReordered(e)', 'Occurs after a row moved, the data with it. `e`: as in `onRowReordering`, without `cancel`.'],
  ['onDataErrorOccurred(e)', 'Occurs when the roots or the rows below a row fail to load. `e`: `{ error, operation: \'load\', row? }`, with `row` for the row whose rows below failed.'],
];

const KEYS = [
  ['Right', 'In the tree column: opens a closed row, or moves to the first row below an open one. On right-to-left pages, use Left.'],
  ['Left', 'In the tree column: closes an open row, or moves to the row above. On right-to-left pages, use Right.'],
  ['*', 'Opens the row and every row beside it.'],
  ['Ctrl+Shift+Up, Ctrl+Shift+Down', 'With `rowDragging`: moves the row a place up or down among the rows beside it (`moveUpKeys`, `moveDownKeys`).'],
  ['Alt+Shift+Right, Alt+Shift+Left', 'With `rowDragging`: moves the row below the row before it, or out beside its parent, right after it. On right-to-left pages, the other way round.'],
  ['Other keys', 'As in a DataGrid. In the other columns the arrows move between cells.'],
];

const A11Y = [
  ['Table', '`role="treegrid"`, named by `label`.'],
  ['Rows', '`aria-level`, `aria-setsize`, `aria-posinset`, and `aria-expanded` on a row with rows below it.'],
  ['Arrow', 'Hidden from assistive technology: the row\'s `aria-expanded` and the keys do its work.'],
  ['Loading', 'A row whose rows below are loading has `aria-busy="true"`. A failure is announced, and Right or the arrow tries again.'],
];

const HOOKS = [
  ['.mx-tree-list', 'The root, together with `.mx-data-grid`.'],
  ['.mx-data-grid__tree', 'The indent and the arrow, at the start of the tree column\'s cell, with `--_level`.'],
  ['.mx-data-grid__tree-toggle', 'The arrow. `data-leaf` on a row with nothing below it (the arrow keeps its room).'],
  ['.mx-data-grid__tree-spinner, .mx-data-grid__tree-error', 'In place of the arrow while the rows below load, or when they failed to (pressing it tries again).'],
  ['[data-node-summary]', 'On a cell that shows the summary of the rows below its row (`nodeSummary`).'],
];

const TOKENS = [
  ['datagrid.tree-indent', 'The indent of each level.'],
  ['datagrid.tree-gap', 'The space between the arrow and the cell\'s text.'],
  ['datagrid.tree', 'Unit: the indent and the arrow.'],
  ['datagrid.tree-error', 'Unit: the mark of a row whose rows below failed to load.'],
];

export default function TreeListPage() {
  return (
    <>
      <p class="lead">
        <Rich text="A table whose rows make a tree. Every row has the columns of a DataGrid, and the rows below a row show while it is open. Editing, selection, filters, search, export and virtual scrolling work as in a DataGrid." />
      </p>

      <Section anchor="import" title="Import">
        <Code
          code={`
import { TreeList } from '@motifx-community/ui';
`}
        />
      </Section>

      <Section anchor="flat" title="Flat rows: an organization chart">
        <p>
          <Rich text="Flat rows name their parent's key in `parentField` (`parentId` by default). A row whose parent is not among the rows is a root. `autoExpandAll` opens every row at the start. Saved edits go into the given rows." />
        </p>
        <Example files={code('OrgChart.tsx', 'staff.ts')} stack>
          <OrgChart />
        </Example>
      </Section>

      <Section anchor="nested" title="Nested rows: folders">
        <p>
          <Rich text="Nested rows hold the rows below them in `childrenField` (`children` by default). `expandedKeys` sets the open rows, and `onRowExpanded` and `onRowCollapsed` report the rows the user opens and closes. `expandAll()` and `collapseAll()` open and close every row." />
        </p>
        <Example files={code('Folders.tsx')} stack>
          <Folders />
        </Example>
      </Section>

      <Section anchor="filtering" title="Sorting and filtering">
        <p>
          <Rich text="Sorting puts the rows beside each other in order, each parent staying where it is. The search, the filter row, the header filter and the filter builder work as in a DataGrid. `filterMode` says how the rows that match show: `withAncestors` (the default) with the rows above them, `fullBranch` also with every row below a row that matches, `matchOnly` alone, as a flat list. While filtered every row shows open; the open rows before come back when the filter goes." />
        </p>
        <p>
          <Rich text="Rows that load on demand are filtered as they are loaded: rows still to load are not searched." />
        </p>
        <Example files={code('Filtering.tsx', 'staff.ts')} stack>
          <Filtering />
        </Example>
      </Section>

      <Section anchor="selection" title="Selecting branches">
        <p>
          <Rich text="With `selection: 'multiple'` and `recursiveSelection`, selecting a row selects every row below it, and a row is selected while every row below it is. A row with only some of them selected shows a mixed check box. `getSelectedRowKeys()` gives every selected key, `leavesOnly` those with no rows below them, and `excludeRecursive` the tops of the selected branches." />
        </p>
        <Example files={code('SelectBranches.tsx', 'staff.ts')} stack>
          <SelectBranches />
        </Example>
      </Section>

      <Section anchor="editing" title="Editing the tree">
        <p>
          <Rich text="The `addChild` action and `addChildRow(parentKey)` add a new row below a row, its `parentField` written; once saved it shows in its place below the row. A new parent key moves a row and the rows below it. Deleting a row deletes the rows below it too; with `deleteMode: 'restrict'` a row with rows below it is not deleted, and its delete action is off." />
        </p>
        <Example files={code('EditTree.tsx', 'staff.ts')} stack>
          <EditTree />
        </Example>
      </Section>

      <Section anchor="moving" title="Moving rows">
        <p>
          <Rich text="With `rowDragging`, a row dragged by its handle goes beside other rows (`allowReordering`), or onto a row, as the last row below it (`allowDropInsideItem`). A line shows where it lands between rows, and the row it goes onto is marked; a row does not go into its own branch. The list moves the row in the data: the parent key of flat rows, the `children` arrays of nested rows, or the source. `onRowReordering` can keep it where it is (here the chief executive stays at the top), and `onRowReordered` follows." />
        </p>
        <p>
          <Rich text="With the keys, Ctrl+Shift+Up and Down move the row among the rows beside it, Alt+Shift+Right moves it below the row before it, and Alt+Shift+Left moves it out beside its parent. Each move is announced. While the rows are sorted, a row keeps its place in the order; only its parent changes." />
        </p>
        <Example files={code('DragTree.tsx', 'staff.ts')} stack>
          <DragTree />
        </Example>
      </Section>

      <Section anchor="summaries" title="Summaries of branches">
        <p>
          <Rich text="`nodeSummary` shows, in a column of every row with rows below it, a summary of those rows: `sum` (the default), `count`, `min`, `max`, `avg`, or `custom` with `calculate(rows, row)`. It takes the place of the row's own value, and the cell is read only. `leavesOnly` counts only the rows with nothing below them, as the task count here does. Only the rows the list holds count: those the filter leaves, and on demand those that have loaded; `valueField` reads a value a server worked out from a field of the row instead. Edits count as soon as they are made. The totals row (`summary`) works as in a DataGrid." />
        </p>
        <Example files={code('BudgetTree.tsx', 'budget.ts')} stack>
          <BudgetTree />
        </Example>
      </Section>

      <Section anchor="export" title="Export and saved layout">
        <p>
          <Rich text="Excel and PDF take the rows in tree order. In Excel each row has its level as its outline level, so the branches fold, and the text of the tree column is indented by level; in PDF it is indented by `treeIndent` per level. The rows below closed rows are left out unless `collapsedRows` is `true`. Summaries of branches are written as numbers where they read as the column's values." />
        </p>
        <p>
          <Rich text="With `layoutKey`, the open rows and the selection are saved with the columns, the sort, the filters and the search, and come back when the list is created again: open and close rows here, then reload the page." />
        </p>
        <Example files={code('ExportTree.tsx', 'budget.ts')} stack>
          <ExportTree />
        </Example>
      </Section>

      <Section anchor="on-demand" title="Loading on demand">
        <p>
          <Rich text="`loadChildren` loads the rows below a row the first time it opens. The row shows busy meanwhile. If loading fails, the row is marked, `onDataErrorOccurred` comes, and opening it again tries again (“Shared” fails once in this example). `hasChildren: false` marks a row with nothing below it; a folder that does not say keeps its arrow until it opens empty." />
        </p>
        <Example files={code('LoadChildren.tsx')} stack>
          <LoadChildren />
        </Example>
        <p>
          <Rich text="A `dataSource` whose `loadMode` is not `all` is read on demand: the roots first (`parentField` blank, or `rootValue`), then the rows whose `parentField` is a row's key, the first time it opens. This server holds 10,010 rows and answers after 400 ms. `reloadRows()` drops what loaded and reads it again: the roots, then the rows below the open rows. Rows that are open already (`expandedKeys`, `autoExpandAll`, a saved layout) load their rows below once they show, level by level." />
        </p>
        <Example files={code('ServerTree.tsx')} stack>
          <ServerTree />
        </Example>
      </Section>

      <Section anchor="large" title="Large trees">
        <p>
          <Rich text="Only the rows on screen are drawn, however many rows are open. This example has 11,100 rows, all open. Give the list a height so that it scrolls inside." />
        </p>
        <Example files={code('LargeTree.tsx')} stack>
          <LargeTree />
        </Example>
      </Section>

      <Section anchor="keyboard" title="Keyboard">
        <ApiTable head={['Key', 'Description']} rows={KEYS} />
      </Section>

      <Section anchor="a11y" title="Accessibility">
        <ApiTable head={['Topic', 'Details']} rows={A11Y} />
      </Section>

      <Section anchor="styling" title="Styling">
        <ApiTable head={['Hook', 'Description']} rows={HOOKS} />
        <h3>
          <Rich text="Component tokens" />
        </h3>
        <ApiTable head={['Token', 'Description']} rows={TOKENS} />
      </Section>

      <Section anchor="api" title="API reference">
        <h3>
          <Rich text="Props" />
        </h3>
        <ApiTable head={['Prop', 'Type', 'Default', 'Description']} rows={PROPS} />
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
