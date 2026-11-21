import { Code, Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import Cells from './examples/Cells';
import ColumnWidths from './examples/ColumnWidths';
import ContextMenu from './examples/ContextMenu';
import EmptyMembers from './examples/EmptyMembers';
import Expanding from './examples/Expanding';
import Tabular from './examples/Tabular';
import Totals from './examples/Totals';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

export default function PivotGridLayoutPage() {
  return (
    <>
      <p class="lead">
        <Rich text="How the result is laid out: the totals and where they stand, the empty rows and columns, the row headers as a tree or in columns, where several data fields run, which members are open, the menu of the headers and cells, and what a data cell shows. Changing these settings lays the last result out again without loading it." />
      </p>

      <Section anchor="totals" title="Totals">
        <p>
          <Rich text="An open member has a total of its children: `showRowTotals` and `showColumnTotals` switch them on each axis, and a field's `showTotals: false` for its own members. `showRowGrandTotals` and `showColumnGrandTotals` switch the grand totals; an axis without fields shows its grand total anyway, as its only line. Totals follow their members' children, or come before them on the axes `showTotalsPrior` names (`'rows'`, `'columns'` or `'both'`); in the tree layout, a row total before the children stands on its member's own line." />
        </p>
        <Example files={code('Totals.tsx', 'sales.ts')} stack>
          <Totals />
        </Example>
      </Section>

      <Section anchor="empty" title="Empty rows and columns">
        <p>
          <Rich text="`showEmptyRows: false` and `showEmptyColumns: false` leave out the rows and the columns whose data fields are all empty at the grand total of the other axis, each with its children and its total. A count or a sum always has a value, so this is for averages, minimums, maximums and custom summaries of fields that are often empty. A member whose children are all left out stands as one that does not open. A pivot [read in parts](/pivotgrid/remote#parts) asks the data layer for the members that are not empty (`nonEmpty`), so the others are not read at all." />
        </p>
        <Example files={code('EmptyMembers.tsx', 'sales.ts')} stack>
          <EmptyMembers />
        </Example>
      </Section>

      <Section anchor="layout" title="Row headers and data fields">
        <p>
          <Rich text="`rowHeaderLayout: 'tree'` (the default) puts the row headers in one column, each level further in, and an open member on a line of its own over its children. `'tabular'` gives each row field a column, and a member stands beside its children, as tall as they are. Several data fields run across the columns under every column member, or down the rows with `dataFieldArea: 'row'`. A field's `width` sets its column of row headers in the tabular layout, or a data field's cells; `rowHeight` fixes the height of a row, which otherwise follows the design language and the density." />
        </p>
        <Example files={code('Tabular.tsx', 'sales.ts')} stack>
          <Tabular />
        </Example>
      </Section>

      <Section anchor="widths" title="Column widths">
        <p>
          <Rich text="The end of a column's header resizes its column by dragging, and so does the end of a title of the corner for a column of row headers; “Width” in a header's menu resizes it with the arrow keys. A data column takes its data field's width, so every column of that data field follows; a row field's column of row headers is its own, and the tree's one column, the column of data field titles and the data columns of several data fields down the rows have widths of their own." />
        </p>
        <Example files={code('ColumnWidths.tsx', 'sales.ts')} stack>
          <ColumnWidths />
        </Example>
        <p>
          <Rich text="What the user made is kept in the `state` (and with `layoutKey`), over the fields' `width`, and `onColumnResized` tells each column resized with its `width`. `columnWidth(column)` reads a column's width and `resizeColumn(column, width)` sets it from code. `columnResizing` turns resizing off (`enabled: false`) and sets the least width (`minWidth`, 48 by default) and the steps of the keys (`step` and `fineStep`, 10 and 1 pixels); a field's `allowResizing: false` keeps its columns as they are." />
        </p>
        <p>
          <Rich text="`wrapColumnHeaders` lets the text of the column headers and of the corner's titles wrap onto more lines, and the rows of column headers grow to hold it. Row headers and cells keep one line: every row of the body has one height, which is what lets the pivot draw only the rows in view." />
        </p>
      </Section>

      <Section anchor="expanding" title="Opening and closing members">
        <p>
          <Rich text="A field with `expanded` opens every member of its levels at first. A member's header opens and closes it, by the pointer anywhere on it and by Enter or Space. `onExpanding` comes first, with the member's `area`, `path` and `expanded` (`true` when it opens), and `cancel` keeps it as it is; `onExpanded` follows once the table shows it, after a server's answer where the children are loaded. `expandAll(area)` and `collapseAll(area)` open and close every member of an axis at once, and `expandAll(area, level)` and `collapseAll(area, level)` every member of one of its levels (0 is the top level), without these events." />
        </p>
        <Example files={code('Expanding.tsx', 'sales.ts')} stack>
          <Expanding />
        </Example>
        <p>
          <Rich text="A field's `allowExpanding: false` keeps the user from opening and closing its members: their headers have no arrow, Enter and Space do nothing on them, and the menu has no such items. `expanded`, `expandAll`, `collapseAll` and the state open them all the same, as the years above." />
        </p>
      </Section>

      <Section anchor="menu" title="Context menu">
        <p>
          <Rich text="A right click, a long press, the Menu key or Shift and F10 opens the kit's context menu on a header, a title of the corner or a data cell, which becomes the active cell. On a member's header it opens or closes the member, opens or closes every member of its level, sorts each field of the other axis by the values of its row or column (with several data fields, by one picked in a submenu; chosen again, the field has its own order), and hides its field; on a data field's title it sorts by that data field and hides it. Each menu ends with the field chooser while `fieldChooser.enabled` is not `false`. A field's `allowSorting: false` or `allowDragging: false` leaves out its items." />
        </p>
        <p>
          <Rich text="`onContextMenuPreparing` comes before it opens, with the `area` (`'row'`, `'column'`, `'corner'` or `'data'`), a header's `kind` and `path`, the `field` of the header's level or title, a data cell's `cell` as `onCellClick` has it, and the `items`, which it can add to, take from or reorder; `cancel` opens nothing, and so does an empty list, which leaves the browser's own menu." />
        </p>
        <Example files={code('ContextMenu.tsx', 'sales.ts')} stack>
          <ContextMenu />
        </Example>
      </Section>

      <Section anchor="cells" title="Cells">
        <p>
          <Rich text="`emptyText` is shown where no row falls (by default nothing). `cellTemplate` puts content of its own in a data cell, made once per cell; its context (`rowPath`, `columnPath`, `rowKind`, `columnKind`, `dataField`, `value`, `text`) is written in place as the cell shows other values, so read it in getters. `onCellClick` gets the same context and the `event`." />
        </p>
        <Example files={code('Cells.tsx', 'sales.ts')} stack>
          <Cells />
        </Example>
        <p>
          <Rich text="`cellClass` gives a data cell class names, read again whenever its value changes; the look of totals is the design language's, through `data-row-kind` and `data-column-kind`." />
        </p>
        <Code
          code={`
<PivotGrid data={sales} fields={fields} cellClass={(ctx) => (typeof ctx.value === 'number' && ctx.value < 0 ? 'loss' : undefined)} />

.mx-pivot-grid__cell.loss { color: var(--mx-color-danger-fg); }
`}
        />
      </Section>
    </>
  );
}
