import { Code, Example, Rich, Section } from '../../shared/doc';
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
          <Rich text="Only the rows on screen are drawn, however many rows are open. This example has 11,100 rows, all open, and 111,000 at a press; search them from the box. Give the list a height so that it scrolls inside." />
        </p>
        <Example files={code('LargeTree.tsx')} stack>
          <LargeTree />
        </Example>
      </Section>

      <Section anchor="more" title="Keys and reference">
        <p>
          <Rich text="[Keyboard and accessibility](/treelist/keyboard) lists the keys, what assistive technology is told, the strings and right to left. [API reference](/treelist/api) lists the props, methods, events and types, the style hooks and the tokens." />
        </p>
      </Section>
    </>
  );
}
