import { reactive } from '@motifx/core';
import { CheckBox, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

type Rated = Sale & { rating: number | null };

// Ratings were taken from the second half of 2024, nowhere in the Black Sea and never in Muğla.
const sales: Rated[] = makeSales(20000).map((s) => ({ ...s, rating: s.date < '2024-07-01' || s.region === 'Black Sea' || s.city === 'Muğla' ? null : 1 + (s.id % 5) }));

const fields: PivotGridField<Rated>[] = [
  { field: 'region', title: 'Region', area: 'row', expanded: true },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'], expanded: true },
  { field: 'rating', title: 'Rating', type: 'number', area: 'data', summaryType: 'avg', format: { maximumFractionDigits: 2 } },
];

/** Rows and columns whose average rating is empty, shown or left out. */
export default function EmptyMembers() {
  const s = reactive({ rows: true, columns: true });

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <CheckBox label="Empty rows" x-model={() => s.rows} />
        <CheckBox label="Empty columns" x-model={() => s.columns} />
      </Stack>
      <PivotGrid
        class="pg-empty"
        style="block-size: 22rem"
        data={sales}
        fields={fields}
        showEmptyRows={() => s.rows}
        showEmptyColumns={() => s.columns}
        label="Average rating by region and quarter"
      />
    </>
  );
}
