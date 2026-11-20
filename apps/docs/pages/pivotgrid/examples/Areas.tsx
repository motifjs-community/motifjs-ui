import { reactive } from '@motifx/core';
import { Button, CheckBox, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

/** Fields moved between the areas at run time, a field taken out, and a filter field that only filters. */
export default function Areas() {
  const s = reactive({ swapped: false, product: true });
  // A function is tracked: a new list of fields loads the pivot again.
  const fields = (): PivotGridField<Sale>[] => [
    { field: 'region', title: 'Region', area: s.swapped ? 'column' : 'row' },
    { field: 'product', title: 'Product', area: s.swapped ? 'row' : 'column', visible: s.product },
    { field: 'city', title: 'City', area: 'filter', filterValues: ['İstanbul', 'Bursa', 'Ankara', 'İzmir'] },
    { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
  ];

  return (
    <>
      <PivotGrid class="pg-areas" style="block-size: 18rem" data={sales} fields={fields} label="Sales of four cities by region and product" />
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Swap rows and columns" variant="outline" onclick={() => (s.swapped = !s.swapped)} />
        <CheckBox label="Product field" x-model={() => s.product} />
      </Stack>
    </>
  );
}
