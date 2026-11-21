import { Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import PivotChart from './examples/PivotChart';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

export default function PivotGridChartPage() {
  return (
    <>
      <p class="lead">
        <Rich text="`chartData` gives the kit's `Chart` what a pivot shows: its rows and series follow the pivot as it loads, as a member opens or closes, and as it is arranged anew. The chart knows nothing of the pivot." />
      </p>

      <Section anchor="chart" title="A chart of the pivot">
        <p>
          <Rich text="`chartData(options)` returns `{ data, xField, series }`, given to a `Chart` as they are. The lines of one axis (the rows by default, `argumentAxis`) stand along the chart's axis, a row each; the lines of the other axis are the series, one per data field where there are several. A value and its text are the cell's, its display calculation done. `data` and `series` are tracked functions: the chart draws again with the pivot." />
        </p>
        <Example files={code('PivotChart.tsx', 'sales.ts')} stack>
          <PivotChart />
        </Example>
      </Section>

      <Section anchor="options" title="What it draws">
        <p>
          <Rich text="Members are drawn, totals and grand totals as asked (`totals`, `grandTotals`). `dataFields` names the data fields drawn, by their `name`, `title`, `field` or place. `level` draws every member of one level of the argument axis, each with its summary, wherever the table stands: the regions, say, while the table shows their cities. `type` is how the series draw, `'bar'` by default." />
        </p>
      </Section>

      <Section anchor="parts" title="Read in parts">
        <p>
          <Rich text="A pivot [read in parts](/pivotgrid/remote#parts) draws the lines in view, and the chart follows the scroll. A `level` is read whole from the source: its members, level by level, and their values." />
        </p>
      </Section>
    </>
  );
}
