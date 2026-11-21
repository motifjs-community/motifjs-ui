import { data } from '@motifx-community/data';
import { PivotGrid, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const COAST = ['Aegean', 'Black Sea', 'Marmara', 'Mediterranean'];

const fields: PivotGridField<Sale>[] = [
  {
    field: 'region',
    title: 'Region',
    area: 'row',
    // The regions, after an entry of the app's own.
    headerFilterItems: async ({ values }) => [{ text: 'On the coast', value: data.where('region', 'in', COAST) }, ...(await values())],
  },
  { field: 'date', title: 'Year', type: 'date', area: 'column', groupInterval: 'year' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
  {
    name: 'size',
    field: 'amount',
    title: 'Sale size',
    area: 'filter',
    headerFilterItems: [
      { text: 'Under 100', value: data.where('amount', '<', 100) },
      { text: '100 to 300', value: data.and(data.where('amount', '>=', 100), data.where('amount', '<', 300)) },
      { text: '300 and over', value: data.where('amount', '>=', 300) },
    ],
  },
];

/** Header filters with entries of their own: a group of regions beside the regions, and ranges of amounts. */
export default function FilterItems() {
  return <PivotGrid class="pg-filter-items" style="block-size: 20rem" data={sales} fields={fields} fieldPanel={{ visible: true }} label="Sales by region and year" />;
}
