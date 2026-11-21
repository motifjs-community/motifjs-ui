import { reactive } from '@motifx/core';
import { ButtonGroup, Chart, PivotGrid, type PivotGridChartData, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'date', title: 'Year', type: 'date', area: 'column', groupInterval: 'year' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
];

const AXES = [
  { value: 'row', text: 'Regions along' },
  { value: 'column', text: 'Years along' },
];

/** The pivot's cells as a chart, which follows it: open a region, and its cities stand in the chart too. */
export default function PivotChart() {
  const s = reactive({ axis: 'row' as 'row' | 'column', made: false });
  let charts: Record<'row' | 'column', PivotGridChartData> | null = null;
  // The pivot's two charts: its rows along the chart's axis, or its columns.
  const made = (pivot: PivotGrid<Sale>) => {
    charts = { row: pivot.chartData({ argumentAxis: 'row', type: 'bar' }), column: pivot.chartData({ argumentAxis: 'column', type: 'bar' }) };
    s.made = true;
  };

  return (
    <>
      <ButtonGroup label="Chart" items={AXES} x-model={() => s.axis} />
      <PivotGrid class="pg-chart" style="block-size: 16rem" data={sales} fields={fields} label="Sales by region and year" ref={made} />
      <Chart class="pg-chart-chart" title="Sales" data={() => (s.made ? charts![s.axis].data() : [])} xField="x" series={() => (s.made ? charts![s.axis].series() : [])} />
    </>
  );
}
