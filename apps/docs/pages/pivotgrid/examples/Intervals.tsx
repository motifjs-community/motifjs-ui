import { reactive } from '@motifx/core';
import { ButtonGroup, PivotGrid, type PivotGridField, type PivotGridGroupInterval } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const INTERVALS: { value: string; text: string; interval: PivotGridGroupInterval }[] = [
  { value: 'tree', text: 'Year, quarter, month', interval: ['year', 'quarter', 'month'] },
  { value: 'month', text: 'Month', interval: 'month' },
  { value: 'weekday', text: 'Day of the week', interval: 'dayOfWeek' },
];

/** Dates grouped by their parts, and amounts by ranges of 100. */
export default function Intervals() {
  const s = reactive({ by: 'tree' });
  const fields = (): PivotGridField<Sale>[] => [
    { field: 'date', title: 'Date', type: 'date', area: 'row', groupInterval: INTERVALS.find((i) => i.value === s.by)!.interval },
    { field: 'amount', title: 'Amount', type: 'number', area: 'column', groupInterval: 100, format: { maximumFractionDigits: 0 } },
    { field: 'id', title: 'Sales', area: 'data', summaryType: 'count' },
  ];

  return (
    <>
      <ButtonGroup label="Dates by" items={INTERVALS} x-model={() => s.by} />
      <PivotGrid class="pg-intervals" style="block-size: 22rem" data={sales} fields={fields} label="Sales by date and amount" />
    </>
  );
}
