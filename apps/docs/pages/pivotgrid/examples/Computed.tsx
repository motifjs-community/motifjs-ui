import { PivotGrid, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const SEASONS = ['Winter', 'Spring', 'Summer', 'Autumn'];

const fields: PivotGridField<Sale>[] = [
  { title: 'Size', area: 'row', value: (sale) => (sale.amount >= 250 ? 'Large' : 'Small') },
  // The season's number orders the members, its name shows.
  { title: 'Season', area: 'column', type: 'number', value: (sale) => Math.floor((Number(sale.date.slice(5, 7)) % 12) / 3), format: (season) => SEASONS[Number(season)] },
  { field: 'units', title: 'Units', type: 'number', area: 'data', summaryType: 'sum', format: (units) => `${units} pcs` },
];

/** Members read from the rows by functions, and members and values shown by functions. */
export default function Computed() {
  return <PivotGrid class="pg-computed" style="block-size: 14rem" data={sales} fields={fields} label="Units by sale size and season" />;
}
