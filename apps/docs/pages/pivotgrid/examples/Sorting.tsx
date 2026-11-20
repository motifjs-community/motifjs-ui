import { reactive } from '@motifx/core';
import { ButtonGroup, CheckBox, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const ORDERS = [
  { value: 'value', text: 'By value' },
  { value: 'text', text: 'By text' },
  { value: 'summary', text: 'By amount' },
];

/** The months in their order, by their names, or by their total amount. */
export default function Sorting() {
  const s = reactive({ order: 'value', descending: false });
  const fields = (): PivotGridField<Sale>[] => [
    {
      field: 'date',
      title: 'Month',
      type: 'date',
      area: 'row',
      groupInterval: 'month',
      sortBy: s.order === 'text' ? 'text' : 'value',
      sortBySummaryField: s.order === 'summary' ? 'Amount' : undefined,
      sortOrder: s.descending ? 'desc' : 'asc',
    },
    { field: 'product', title: 'Product', area: 'column' },
    { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
  ];

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <ButtonGroup label="Months" items={ORDERS} x-model={() => s.order} />
        <CheckBox label="Descending" x-model={() => s.descending} />
      </Stack>
      <PivotGrid class="pg-sorting" style="block-size: 22rem" data={sales} fields={fields} label="Sales by month and product" />
    </>
  );
}
