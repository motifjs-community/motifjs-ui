import { Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import Areas from './examples/Areas';
import Computed from './examples/Computed';
import Filtering from './examples/Filtering';
import Intervals from './examples/Intervals';
import Sorting from './examples/Sorting';
import Summaries from './examples/Summaries';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

export default function PivotGridFieldsPage() {
  return (
    <>
      <p class="lead">
        <Rich text="A field is a value of the rows placed in an area. Its place, its levels, the order and filter of its members, and how a data field sums up its rows are all set on the field." />
      </p>

      <Section anchor="areas" title="Areas of the pivot">
        <p>
          <Rich text="`area` is `row`, `column`, `data` or `filter`; a field without one takes no part, and neither does one with `visible: false`. Within an area, fields stand in the order of `fields`, or by `areaIndex` where they have one. A `filter` field shows nowhere: it only keeps rows by its `filterValues`. `fields` is a value or a tracked function, and a new list loads the pivot again." />
        </p>
        <Example files={code('Areas.tsx', 'sales.ts')} stack>
          <Areas />
        </Example>
      </Section>

      <Section anchor="intervals" title="Dates and number ranges">
        <p>
          <Rich text="`groupInterval` groups a row or column field's values. A date field takes a part: `year`, `quarter`, `month`, `day` (of the month), `dayOfWeek` or `date` (the day itself); a number field takes the width of its ranges (“0 – 100”). A list makes a level per entry, the largest first: `['year', 'quarter', 'month']` opens a year into its quarters and a quarter into its months. An OData service that takes `compute` computes every part but the day of the week in `$apply`; otherwise the rows are grouped in the browser." />
        </p>
        <Example files={code('Intervals.tsx', 'sales.ts')} stack>
          <Intervals />
        </Example>
      </Section>

      <Section anchor="sorting" title="Order of members">
        <p>
          <Rich text="Members are ordered by their values (`sortBy: 'value'`, the default: months from January), by their texts (`sortBy: 'text'`), or by a data field's grand total (`sortBySummaryField`: the data field's `name`, `title`, `field` or place among the data fields). With `sortBySummaryPath` as well, they are ordered by their values in one member of the other axis instead, named by its keys from the top level down (`['Tea']`); the pivot's menu sets both from a row or column header. `sortOrder: 'desc'` turns any of them around; members with the same total keep their order." />
        </p>
        <Example files={code('Sorting.tsx', 'sales.ts')} stack>
          <Sorting />
        </Example>
      </Section>

      <Section anchor="filtering" title="Filtering">
        <p>
          <Rich text="`filterValues` keeps the rows with those values of the field (`filterType: 'include'`, the default) or every row but those (`'exclude'`); `null` stands for empty values. It applies in every area, and to a field read with `value`. A field grouped by an interval keeps members: a value is a member of its first level (`2025`, a year) and a list a member from the first level down (`[2024, 1]`, the first quarter of 2024). A `dataSource`'s own filter applies first." />
        </p>
        <Example files={code('Filtering.tsx', 'sales.ts')} stack>
          <Filtering />
        </Example>
      </Section>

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

      <Section anchor="computed" title="Values read by a function">
        <p>
          <Rich text="`value` reads a field's value from the row in place of `field`, and `format` as a function shows a member or a value as you write it. A field read with `value` is grouped and summed in memory." />
        </p>
        <Example files={code('Computed.tsx', 'sales.ts')} stack>
          <Computed />
        </Example>
      </Section>
    </>
  );
}
