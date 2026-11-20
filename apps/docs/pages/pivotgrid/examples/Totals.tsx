import { reactive } from '@motifx/core';
import { ButtonGroup, CheckBox, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row', expanded: true },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'], expanded: true },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
];

const PLACES = [
  { value: 'none', text: 'After' },
  { value: 'rows', text: 'Before, rows' },
  { value: 'columns', text: 'Before, columns' },
  { value: 'both', text: 'Before, both' },
];

/** The totals of open members and the grand totals, each switched on its own, after their members or before them. */
export default function Totals() {
  const s = reactive({ rowTotals: true, columnTotals: true, rowGrand: true, columnGrand: true, prior: 'none' as 'none' | 'rows' | 'columns' | 'both' });

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <CheckBox label="Row totals" x-model={() => s.rowTotals} />
        <CheckBox label="Column totals" x-model={() => s.columnTotals} />
        <CheckBox label="Grand total row" x-model={() => s.rowGrand} />
        <CheckBox label="Grand total column" x-model={() => s.columnGrand} />
      </Stack>
      <ButtonGroup label="Totals" items={PLACES} x-model={() => s.prior} />
      <PivotGrid
        class="pg-totals"
        style="block-size: 22rem"
        data={sales}
        fields={fields}
        showRowTotals={() => s.rowTotals}
        showColumnTotals={() => s.columnTotals}
        showRowGrandTotals={() => s.rowGrand}
        showColumnGrandTotals={() => s.columnGrand}
        showTotalsPrior={() => s.prior}
        label="Sales by region and quarter"
      />
    </>
  );
}
