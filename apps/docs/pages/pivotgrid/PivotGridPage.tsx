import { Code, Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import Large from './examples/Large';
import Overview from './examples/Overview';
import Tabular from './examples/Tabular';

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
          <Rich text="Each field has an `area`: `row` fields make the members down the side, `column` fields the members across the top, and `data` fields the values where they cross. A date field grouped by `['year', 'quarter']` makes two levels. Open a member with its arrow; its total follows its children." />
        </p>
        <Example files={code('Overview.tsx', 'sales.ts')} stack>
          <Overview />
        </Example>
      </Section>

      <Section anchor="tabular" title="Tabular layout and several data fields">
        <p>
          <Rich text="With `rowHeaderLayout: 'tabular'`, each row field has a column of its own, and a member spans the rows of its children. Several data fields run across the columns under each member (`dataFieldArea: 'row'` puts them down the rows). A field with `expanded` opens every member of its level." />
        </p>
        <Example files={code('Tabular.tsx', 'sales.ts')} stack>
          <Tabular />
        </Example>
      </Section>

      <Section anchor="large" title="Large results">
        <p>
          <Rich text="100,000 sales by region, city and product down the side and by month across the top, every member open. Only the rows and columns in view are drawn; the headers stay at the top and the start while the cells scroll." />
        </p>
        <Example files={code('Large.tsx', 'sales.ts')} stack>
          <Large />
        </Example>
      </Section>
    </>
  );
}
