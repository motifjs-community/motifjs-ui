import { PivotGrid, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row', expanded: true },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'], expanded: true },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
];

/** A pivot on a right-to-left page: the row headers stand at the right, and Left and Right are swapped. */
export default function RightToLeft() {
  return (
    <div dir="rtl" style="inline-size: 100%">
      <PivotGrid class="pg-rtl" style="block-size: 20rem" data={sales} fields={fields} label="Sales by region and quarter, right to left" />
    </div>
  );
}
