import { PivotGrid, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row', expanded: true },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'product', title: 'Product', area: 'column' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
  { field: 'units', title: 'Units', type: 'number', area: 'data', summaryType: 'sum', width: 90 },
];

const sales = makeSales(20000);

export default function Tabular() {
  return <PivotGrid style="block-size: 26rem" data={sales} fields={fields} rowHeaderLayout="tabular" label="Sales by city and product" />;
}
