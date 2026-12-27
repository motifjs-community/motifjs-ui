import { ApiTable, Code, Rich, Section } from '../../shared/doc';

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


const NODE = [
  ['key', '`unknown`', 'The row\'s key.'],
  ['row', '`T`', 'The row.'],
  ['level', '`number`', 'Its depth: 0 for a root.'],
  ['parentKey', '`unknown`', 'The key of the row above it; `null` for a root.'],
  ['childKeys', '`unknown[]`', 'The keys of the rows right below it, in order.'],
  ['hasChildren', '`boolean`', 'It has rows below it, or they are still to load and may be there.'],
  ['expanded', '`boolean`', 'Whether the rows below it show.'],
];

const SUMMARY = [
  ['column', '`string`', '—', 'The column whose values are summarized, and that shows the summary.'],
  ['summaryType', "`'sum' | 'count' | 'min' | 'max' | 'avg' | 'custom'`", "`'sum'`", 'How the values are summarized.'],
  ['leavesOnly', '`boolean`', '`false`', 'Counts only the rows with no rows below them. Otherwise every row below counts, at every level.'],
  ['calculate', '`(rows, row) => unknown`', '—', 'For `custom`: the value, from the rows below the row (in tree order) and the row itself.'],
  ['valueField', '`string`', '—', 'Reads the value from this field of the row instead: one a server works out, which counts the rows that have not loaded.'],
  ['displayFormat', '`string`', '—', "How the text reads, with `{0}` for the value, such as `'Σ {0}'`."],
  ['customizeText', '`(e: { value, valueText }) => string`', '—', 'Writes the text from the value and the value as formatted.'],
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


export default function TreeListApiPage() {
  return (
    <>
      <p class="lead">
        <Rich text="Everything a TreeList adds to a DataGrid: the props of the tree, its methods and events, the types they use, its style hooks and its tokens. Every other prop, method and event is a DataGrid's, as in the [DataGrid API reference](/datagrid/api)." />
      </p>

      <Section anchor="import" title="Import">
        <Code
          code={`
import { TreeList, type TreeListNode, type TreeListNodeSummaryItem } from '@motifx-community/ui';
`}
        />
      </Section>

      <Section anchor="props" title="Props">
        <ApiTable head={['Prop', 'Type', 'Default', 'Description']} rows={PROPS} />
      </Section>

      <Section anchor="methods" title="Methods">
        <ApiTable head={['Method', 'Returns', 'Description']} rows={METHODS} />
      </Section>

      <Section anchor="events" title="Events">
        <ApiTable head={['Event', 'When']} rows={EVENTS} />
      </Section>

      <Section anchor="types" title="Types">
        <h3>
          <Rich text="TreeListNode" />
        </h3>
        <ApiTable head={['Field', 'Type', 'Description']} rows={NODE} />
        <h3>
          <Rich text="TreeListNodeSummaryItem" />
        </h3>
        <ApiTable head={['Field', 'Type', 'Default', 'Description']} rows={SUMMARY} />
      </Section>

      <Section anchor="styling" title="Styling">
        <ApiTable head={['Hook', 'Description']} rows={HOOKS} />
        <h3>
          <Rich text="Component tokens" />
        </h3>
        <ApiTable head={['Token', 'Description']} rows={TOKENS} />
      </Section>
    </>
  );
}
