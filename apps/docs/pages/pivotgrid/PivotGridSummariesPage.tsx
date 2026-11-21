import { Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import Display from './examples/Display';
import OwnCalculation from './examples/OwnCalculation';
import Summaries from './examples/Summaries';
import Variation from './examples/Variation';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

export default function PivotGridSummariesPage() {
  return (
    <>
      <p class="lead">
        <Rich text="A data field sums up the rows of each cell. It shows that value as it is, or as a share of a total or of its parent, a change from the member before, a running total, or a calculation of your own." />
      </p>

      <Section anchor="summaries" title="Summaries">
        <p>
          <Rich text="A data field's `summaryType` sums up the rows of each cell and total: `count` (the default), `countDistinct` (the different values that are not empty), `sum`, `avg`, `min` and `max`. `custom` calls `calculateCustomSummary` once with `summaryProcess: 'start'`, once per row with `'calculate'`, and once with `'finalize'`: it keeps its running value in `totalValue`, which becomes the cell's value. A custom summary is computed in memory, so a server's rows are loaded for it." />
        </p>
        <Example files={code('Summaries.tsx', 'sales.ts')} stack>
          <Summaries />
        </Example>
        <p>
          <Rich text="A count shows as a plain number. `format` takes `Intl` options for numbers and dates, or a function of the value." />
        </p>
      </Section>

      <Section anchor="shares" title="Shares">
        <p>
          <Rich text="`summaryDisplayMode` shows a value as a share: of its row's total (`percentOfRowTotal`), of its column's (`percentOfColumnTotal`), of the grand total (`percentOfGrandTotal`), or of its parent member's value on the rows (`percentOfRowParent`) or the columns (`percentOfColumnParent`); a top member's parent is the grand total. A share shows as a percentage unless the field has a `format` of its own. Two data fields of one `field` show the value beside its share; the second needs a `name`." />
        </p>
        <Example files={code('Display.tsx', 'sales.ts')} stack>
          <Display />
        </Example>
      </Section>

      <Section anchor="running" title="Changes and running totals">
        <p>
          <Rich text="`absoluteVariation` shows how far a value moved from the member before it among its siblings, `percentVariation` by how much of that value; `displayAlong` looks back along the columns (the default) or the rows. The first member has none before it, and its cell stays empty. `runningTotal` adds up the values along the columns or the rows, among the members of one parent, so each year starts again; the display mode then works on the sums: with `percentOfRowParent`, a month shows the share of its year so far." />
        </p>
        <Example files={code('Variation.tsx', 'sales.ts')} stack>
          <Variation />
        </Example>
      </Section>

      <Section anchor="own" title="A calculation of your own">
        <p>
          <Rich text="`calculateSummaryValue` works out what a cell shows from the cell and the cells around it (`PivotGridSummaryCell`): `value()` of its data field or of another, `parent(axis)`, `previous(axis)` and `next(axis)` among its siblings, `total(axis)` and `grandTotal()`. A value is what a field shows before its display calculation. It returns what the cell shows, formatted by the field's `format` when it is a number or a date; `null` leaves the cell empty." />
        </p>
        <Example files={code('OwnCalculation.tsx', 'sales.ts')} stack>
          <OwnCalculation />
        </Example>
      </Section>

      <Section anchor="server" title="On a server and in parts">
        <p>
          <Rich text="Display calculations run in the browser over the values read, whatever computed them. A cell, its text, what Ctrl+C copies and the value `onCellClick` gives are what it shows; the order of members by a data field's total stays by the summaries. Read in parts, the values a cell needs are read with those in view (the totals, the parent, the member before), and a running total comes from the data layer with the values (`running` of `loadPivotCells`); the cell reads as loading until they come." />
        </p>
      </Section>
    </>
  );
}
