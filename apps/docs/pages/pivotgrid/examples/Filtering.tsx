import { data } from '@motifx-community/data';
import { reactive } from '@motifx/core';
import { ButtonGroup, CheckBox, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const REGIONS = ['Aegean', 'Black Sea', 'Central Anatolia', 'Marmara', 'Mediterranean'];
const PERIODS: { value: string; text: string; members?: unknown[] }[] = [
  { value: 'all', text: 'Every quarter' },
  { value: 'first', text: 'First quarters', members: [[2024, 1], [2025, 1]] },
  { value: '2025', text: '2025', members: [2025] },
];

/** Regions kept or left out by their values or with large sales, and quarters kept by their members. */
export default function Filtering() {
  const s = reactive({ regions: ['Aegean', 'Marmara'], large: false, exclude: false, period: 'all' });
  const fields = (): PivotGridField<Sale>[] => [
    {
      field: 'region',
      title: 'Region',
      area: 'row',
      expanded: true,
      filterValues: s.large ? [...s.regions, data.where('amount', '>', 400)] : [...s.regions],
      filterType: s.exclude ? 'exclude' : 'include',
    },
    { field: 'city', title: 'City', area: 'row' },
    { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'], expanded: true, filterValues: PERIODS.find((p) => p.value === s.period)!.members },
    { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
  ];

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <ButtonGroup label="Regions" selection="multiple" items={REGIONS} x-model={() => s.regions} />
        <CheckBox label="Or sales over 400" x-model={() => s.large} />
        <CheckBox label="Leave these out" x-model={() => s.exclude} />
      </Stack>
      <ButtonGroup label="Quarters" items={PERIODS} x-model={() => s.period} />
      <PivotGrid class="pg-filtering" style="block-size: 22rem" data={sales} fields={fields} label="Sales of the chosen regions and quarters" />
    </>
  );
}
