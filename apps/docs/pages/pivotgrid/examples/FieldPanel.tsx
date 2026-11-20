import { reactive } from '@motifx/core';
import { Button, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'date', title: 'Year', type: 'date', area: 'column', groupInterval: 'year' },
  { field: 'product', title: 'Product', area: 'filter' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
  { field: 'units', title: 'Units', type: 'number', summaryType: 'sum' },
];

/** The field panel: chips moved between the areas and along them, orders turned, and what the user did told. */
export default function FieldPanel() {
  const s = reactive({ told: 'Move a chip.' });
  let pivot: PivotGrid<Sale> | null = null;
  const where = (f: PivotGridField<Sale>) => (f.area ? `${f.title} in ${f.area}` : `${f.title} out`);

  return (
    <>
      <PivotGrid
        class="pg-panel"
        style="block-size: 26rem"
        data={sales}
        fields={fields}
        fieldPanel={{ visible: true }}
        onFieldsChanged={(e) => (s.told = e.fields.map(where).join(', '))}
        label="Sales arranged in the field panel"
        ref={(g: PivotGrid<Sale>) => (pivot = g)}
      />
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Units into the data fields" variant="outline" onclick={() => pivot?.fieldOption('units', 'area', 'data')} />
        <Button text="Start again" variant="outline" onclick={() => pivot && (pivot.fields = [...fields])} />
        <output class="pg-panel-told">{() => s.told}</output>
      </Stack>
    </>
  );
}
