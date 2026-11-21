import { Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import DrillDown from './examples/DrillDown';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

export default function PivotGridDrillDownPage() {
  return (
    <>
      <p class="lead">
        <Rich text="A cell sums up rows. `drillDown` gives them as a filter and as a data source: for a `DataGrid` in a window, a report, or rows to export." />
      </p>

      <Section anchor="drill-down" title="Drilling down">
        <p>
          <Rich text="`drillDown(cell)` takes a cell as `onCellClick` gives it or as `selectCells` names it, and resolves to `{ filter, dataSource }`. `onCellDblClick` occurs on a double click on a data cell and on Enter there, so the keys open the rows too; `options` are the data source's (`loadMode`, `pageSize`, `sort`). The data source is the app's to dispose of." />
        </p>
        <Example files={code('DrillDown.tsx', 'sales.ts')} stack>
          <DrillDown />
        </Example>
      </Section>

      <Section anchor="filter" title="The filter">
        <p>
          <Rich text="The filter names the cell's members on every level: a field's value, or its value through the level's interval (`data.where('date', '=', 2024, { interval: 'year' })`), blank for the empty member. A total names its member's levels, the grand total none. With them come the fields' filters and the members they keep, and the data source's query." />
        </p>
      </Section>

      <Section anchor="server" title="On a server">
        <p>
          <Rich text="Where the backend applies the filter, the data source reads the rows from it with the pivot's own adapter, a part at a time: OData writes the parts of dates with `year()`, `month()` and `day()`, REST sends the filter as it is. A field read with `value`, and what a backend cannot write (OData has no day of the week, `canFilter()` says so), have the rows read without it and filtered in the browser." />
        </p>
      </Section>
    </>
  );
}
