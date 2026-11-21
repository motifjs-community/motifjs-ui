import { PivotGrid, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const amount = (more: Partial<PivotGridField<Sale>>): PivotGridField<Sale> => ({ field: 'amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 }, ...more });

// Down the months of each year: the change from the month before, and the year so far.
const fields: PivotGridField<Sale>[] = [
  { field: 'date', title: 'Date', type: 'date', area: 'row', groupInterval: ['year', 'month'], expanded: true },
  amount({ title: 'Amount' }),
  amount({ name: 'change', title: 'Change', summaryDisplayMode: 'absoluteVariation', displayAlong: 'row' }),
  amount({ name: 'changePercent', title: 'Change %', summaryDisplayMode: 'percentVariation', displayAlong: 'row', format: undefined }),
  amount({ name: 'soFar', title: 'Year so far', runningTotal: 'row' }),
  amount({ name: 'shareSoFar', title: 'Share of the year so far', runningTotal: 'row', summaryDisplayMode: 'percentOfRowParent', format: undefined }),
];

/** Changes from the month before and running totals through each year. */
export default function Variation() {
  return <PivotGrid class="pg-variation" style="block-size: 24rem" data={sales} fields={fields} label="Monthly amounts, their changes and the year so far" />;
}
