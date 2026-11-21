import { reactive } from '@motifx/core';
import { ButtonGroup, PivotGrid, type PivotGridField, type PivotGridSummaryDisplayMode } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const MODES: { value: PivotGridSummaryDisplayMode; text: string }[] = [
  { value: 'percentOfRowTotal', text: 'Of the row' },
  { value: 'percentOfColumnTotal', text: 'Of the column' },
  { value: 'percentOfGrandTotal', text: 'Of all' },
  { value: 'percentOfRowParent', text: 'Of the region' },
];

/** The amount of each city and year beside its share: of its row, of its column, of all, or of its region. */
export default function Display() {
  const s = reactive({ mode: 'percentOfRowTotal' as PivotGridSummaryDisplayMode });
  const fields = (): PivotGridField<Sale>[] => [
    { field: 'region', title: 'Region', area: 'row', expanded: true },
    { field: 'city', title: 'City', area: 'row' },
    { field: 'date', title: 'Year', type: 'date', area: 'column', groupInterval: 'year' },
    { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
    { field: 'amount', name: 'share', title: 'Share', type: 'number', area: 'data', summaryType: 'sum', summaryDisplayMode: s.mode },
  ];

  return (
    <>
      <ButtonGroup label="Share" items={MODES} x-model={() => s.mode} />
      <PivotGrid class="pg-display" style="block-size: 24rem" data={sales} fields={fields} label="Amounts and their shares by city and year" />
    </>
  );
}
