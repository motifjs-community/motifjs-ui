import { PivotGrid, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'] },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
];

const sales = makeSales(20000);

export default function Overview() {
  return <PivotGrid style="block-size: 26rem" data={sales} fields={fields} label="Sales by region and quarter" />;
}
