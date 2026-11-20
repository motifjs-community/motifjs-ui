import { Code, Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import Cells from './examples/Cells';
import Expanding from './examples/Expanding';
import Tabular from './examples/Tabular';
import Totals from './examples/Totals';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

export default function PivotGridLayoutPage() {
  return (
    <>
      <p class="lead">
        <Rich text="How the result is laid out: the totals and where they stand, the row headers as a tree or in columns, where several data fields run, which members are open, and what a data cell shows. Changing any of these lays the last result out again without loading it." />
      </p>

      <Section anchor="totals" title="Totals">
        <p>
          <Rich text="An open member has a total of its children: `showRowTotals` and `showColumnTotals` switch them on each axis, and a field's `showTotals: false` for its own members. `showRowGrandTotals` and `showColumnGrandTotals` switch the grand totals; an axis without fields shows its grand total anyway, as its only line. Totals follow their members' children, or come before them on the axes `showTotalsPrior` names (`'rows'`, `'columns'` or `'both'`); in the tree layout, a row total before the children stands on its member's own line." />
        </p>
        <Example files={code('Totals.tsx', 'sales.ts')} stack>
          <Totals />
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

      <Section anchor="expanding" title="Opening and closing members">
        <p>
          <Rich text="A field with `expanded` opens every member of its levels at first. A member's header opens and closes it, by the pointer anywhere on it and by Enter or Space. `onExpanding` comes first, with the member's `area`, `path` and `expanded` (`true` when it opens), and `cancel` keeps it as it is; `onExpanded` follows once the table shows it, after a server's answer where the children are loaded. `expandAll(area)` and `collapseAll(area)` open and close every member of an axis at once, without these events." />
        </p>
        <Example files={code('Expanding.tsx', 'sales.ts')} stack>
          <Expanding />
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
