import { Code, Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import Large from './examples/Large';
import Overview from './examples/Overview';
import Server from './examples/Server';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

export default function PivotGridPage() {
  return (
    <>
      <p class="lead">
        <Rich text="A pivot table: rows summed up by row fields down the side and column fields across the top, with a value of every data field where they cross and totals for every member. The data layer computes it (`loadPivot`), in the browser for rows in memory or on the server where the adapter can. Members open and close, and the table draws only the rows and columns in view." />
      </p>

      <Section anchor="import" title="Import">
        <Code
          code={`
import { PivotGrid, type PivotGridField } from '@motifx-community/ui';
`}
        />
      </Section>

      <Section anchor="overview" title="Rows, columns and values">
        <p>
          <Rich text="Each field has an `area`: `row` fields make the members down the side, `column` fields the members across the top, and `data` fields the values where they cross. A date field grouped by `['year', 'quarter']` makes two levels. Press a member's header, or Enter on it, to open it; its total follows its children. See [Fields and areas](/pivotgrid/fields) and [Totals and layout](/pivotgrid/layout)." />
        </p>
        <Example files={code('Overview.tsx', 'sales.ts')} stack>
          <Overview />
        </Example>
      </Section>

      <Section anchor="data" title="Rows in memory or on a server">
        <p>
          <Rich text="`data` takes rows in memory: the pivot computes every member at once in the browser, so opening one only shows it. `dataSource` takes a `DataSource` of any adapter, and the pivot covers its query (filter, search) and loads again when it changes. An adapter that computes pivots (`capabilities.pivot`: OData with `$apply`, or a REST service with a pivot address) is asked for the members open only, and again when one opens; any other adapter's rows are loaded and pivoted in the browser." />
        </p>
        <p>
          <Rich text="Below, 100,000 sales stand in for a server that answers a little later. A failed load is told under the table with a Retry button, and in `onDataErrorOccurred`." />
        </p>
        <Example files={code('Server.tsx', 'sales-server.ts', 'sales.ts')} stack>
          <Server />
        </Example>
      </Section>

      <Section anchor="large" title="Large results">
        <p>
          <Rich text="100,000 sales by region, city and product down the side and by month across the top, every member open. Only the rows and columns in view are drawn; the headers stay at the top and the start while the cells scroll." />
        </p>
        <Example files={code('Large.tsx', 'sales.ts')} stack>
          <Large />
        </Example>
        <p>
          <Rich text="Measured in Chrome on a desktop computer: the pivot of the 100,000 rows is computed in about a tenth of a second, and the table shows about 0.4 seconds after the page starts loading. Every member is computed at once, so a member opens or closes in about 25 ms." />
        </p>
      </Section>
    </>
  );
}
