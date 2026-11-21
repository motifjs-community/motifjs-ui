import { reactive } from '@motifx/core';
import { CheckBox, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const BANDS = ['Low', 'Medium', 'High'];
const bandOf = (sale: Sale) => (sale.amount < 100 ? 'Low' : sale.amount < 300 ? 'Medium' : 'High');

/** The bands of the sales from low to high, in place of their alphabetical order. */
export default function OwnOrder() {
  const s = reactive({ own: true, descending: false });
  const fields = (): PivotGridField<Sale>[] => [
    { field: 'region', title: 'Region', area: 'row' },
    {
      name: 'band',
      title: 'Sale band',
      value: bandOf,
      area: 'column',
      compare: s.own ? (a, b) => BANDS.indexOf(a as string) - BANDS.indexOf(b as string) : undefined,
      sortOrder: s.descending ? 'desc' : 'asc',
    },
    { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
  ];

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <CheckBox label="In their own order" x-model={() => s.own} />
        <CheckBox label="Descending" x-model={() => s.descending} />
      </Stack>
      <PivotGrid class="pg-own-order" style="block-size: 18rem" data={sales} fields={fields} label="Sales by region and band" />
    </>
  );
}
