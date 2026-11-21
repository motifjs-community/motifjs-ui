import { reactive } from '@motifx/core';
import { Button, ButtonGroup, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City' },
  { field: 'product', title: 'Product', area: 'column' },
  { field: 'date', title: 'Year', type: 'date', groupInterval: 'year' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
  { field: 'units', title: 'Units', type: 'number', summaryType: 'sum' },
];

/** The field chooser, from the panel's button or from code: beside or over the areas, applied at once or with OK. */
export default function FieldChooser() {
  const s = reactive({ layout: 'side' as 'side' | 'stacked', mode: 'instantly' as 'instantly' | 'onDemand' });
  let pivot: PivotGrid<Sale> | null = null;

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <ButtonGroup label="Layout" items={[{ value: 'side', text: 'Side by side' }, { value: 'stacked', text: 'Stacked' }]} x-model={() => s.layout} />
        <ButtonGroup label="Changes" items={[{ value: 'instantly', text: 'At once' }, { value: 'onDemand', text: 'With OK' }]} x-model={() => s.mode} />
        <Button text="Open the field chooser" variant="outline" onclick={() => pivot?.openFieldChooser()} />
      </Stack>
      <PivotGrid
        class="pg-chooser"
        style="block-size: 22rem"
        data={sales}
        fields={fields}
        fieldPanel={{ visible: true }}
        fieldChooser={() => ({ layout: s.layout, applyChangesMode: s.mode })}
        label="Sales arranged in the field chooser"
        ref={(g: PivotGrid<Sale>) => (pivot = g)}
      />
    </>
  );
}
