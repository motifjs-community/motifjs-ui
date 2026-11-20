import { reactive } from '@motifx/core';
import { ButtonGroup, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row', expanded: true },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'product', title: 'Product', area: 'column' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
  { field: 'units', title: 'Units', type: 'number', area: 'data', summaryType: 'sum', width: 90 },
];

const sales = makeSales(20000);

/** Row headers in a column per field or as a tree, and several data fields across the columns or down the rows. */
export default function Tabular() {
  const s = reactive({ layout: 'tabular' as 'tabular' | 'tree', area: 'column' as 'column' | 'row' });

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <ButtonGroup label="Row headers" items={[{ value: 'tabular', text: 'Tabular' }, { value: 'tree', text: 'Tree' }]} x-model={() => s.layout} />
        <ButtonGroup label="Data fields" items={[{ value: 'column', text: 'Across' }, { value: 'row', text: 'Down' }]} x-model={() => s.area} />
      </Stack>
      <PivotGrid
        class="pg-tabular"
        style="block-size: 26rem"
        data={sales}
        fields={fields}
        rowHeaderLayout={() => s.layout}
        dataFieldArea={() => s.area}
        label="Sales by city and product"
      />
    </>
  );
}
