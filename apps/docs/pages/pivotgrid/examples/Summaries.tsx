import { PivotGrid, type PivotGridCustomSummaryInfo, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

// The amount per unit over a cell's rows: both sums first, divided at the end.
function perUnit(info: PivotGridCustomSummaryInfo<Sale>) {
  const sums = info.totalValue as { amount: number; units: number };
  if (info.summaryProcess === 'start') info.totalValue = { amount: 0, units: 0 };
  else if (info.summaryProcess === 'calculate') {
    sums.amount += info.row!.amount;
    sums.units += info.row!.units;
  } else info.totalValue = sums.units ? sums.amount / sums.units : null;
}

const fields: PivotGridField<Sale>[] = [
  { field: 'product', title: 'Product', area: 'row' },
  { field: 'id', title: 'Sales', area: 'data', summaryType: 'count' },
  { field: 'city', title: 'Cities', area: 'data', summaryType: 'countDistinct' },
  { field: 'amount', title: 'Total', type: 'number', area: 'data', summaryType: 'sum', format: { style: 'currency', currency: 'TRY', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 } },
  { field: 'amount', title: 'Average', type: 'number', area: 'data', summaryType: 'avg', format: { maximumFractionDigits: 2 } },
  { field: 'amount', title: 'Smallest', type: 'number', area: 'data', summaryType: 'min' },
  { field: 'amount', title: 'Largest', type: 'number', area: 'data', summaryType: 'max' },
  { title: 'Per unit', area: 'data', summaryType: 'custom', calculateCustomSummary: perUnit, format: { maximumFractionDigits: 2 } },
];

/** Every built-in summary of a data field, and one of its own. */
export default function Summaries() {
  return <PivotGrid class="pg-summaries" style="block-size: 18rem" data={sales} fields={fields} label="Summaries of the sales by product" />;
}
