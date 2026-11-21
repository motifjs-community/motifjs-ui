import { reactive } from '@motifx/core';
import { Button, ButtonGroup, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'product', title: 'Product', area: 'column' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
];

const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/** Cells selected with the pointer and the keys, summed up, and copied with Ctrl+C or a button. */
export default function Selection() {
  const s = reactive({ mode: 'multiple' as 'none' | 'single' | 'multiple', count: 0, sum: 0, copied: '' });
  let pivot: PivotGrid<Sale> | null = null;

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <ButtonGroup
          label="Selection"
          items={[
            { value: 'none', text: 'None' },
            { value: 'single', text: 'One range' },
            { value: 'multiple', text: 'Several ranges' },
          ]}
          x-model={() => s.mode}
        />
        <Button text="Copy" variant="outline" onclick={() => pivot?.copy()} />
      </Stack>
      <PivotGrid
        class="pg-selection"
        style="block-size: 20rem"
        data={sales}
        fields={fields}
        cellSelection={() => s.mode}
        label="Sales whose cells can be selected and copied"
        onCellSelectionChanged={() => {
          const cells = pivot?.selectedCells ?? [];
          s.count = cells.length;
          // The members' own cells only: a total sums them again.
          s.sum = cells.reduce((sum, c) => sum + (c.rowKind === 'member' && c.columnKind === 'member' && typeof c.value === 'number' ? c.value : 0), 0);
        }}
        onCopying={(e) => (s.copied = e.cells ? `${e.cells} cells copied.` : 'The active cell copied.')}
        ref={(g: PivotGrid<Sale>) => (pivot = g)}
      />
      <p class="pg-selection-note" aria-live="polite">
        {() => `${s.count} cells selected, ${number.format(s.sum)} in the members' own cells. ${s.copied}`}
      </p>
    </>
  );
}
