import { reactive } from '@motifx/core';
import { PivotGrid, type PivotGridCellContext, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'column' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 }, width: 150 },
];

// The largest amount of a city: the bars are measured against it.
const byCity = new Map<string, number>();
for (const sale of sales) byCity.set(sale.city, (byCity.get(sale.city) ?? 0) + sale.amount);
const largest = Math.max(...byCity.values());

// A bar before the text in the cells of a region and a city; the context is written in place, so the getters follow.
function cell(ctx: PivotGridCellContext<Sale>) {
  const share = () => (ctx.rowKind === 'member' && ctx.columnKind === 'member' && typeof ctx.value === 'number' ? Math.round((ctx.value / largest) * 40) : 0);
  return (
    <span style="display: flex; align-items: center; gap: var(--mx-space-2); inline-size: 100%">
      <span style={() => `flex: none; block-size: 0.375rem; border-radius: var(--mx-radius-full); background: var(--mx-color-accent-fg); inline-size: ${share()}%`} />
      <span style="margin-inline-start: auto">{() => ctx.text}</span>
    </span>
  );
}

/** Content of its own in the data cells, a text where no sale falls, and the cell clicked. */
export default function Cells() {
  const s = reactive({ clicked: 'Click a cell.' });

  return (
    <>
      <PivotGrid
        class="pg-cells"
        style="block-size: 18rem"
        data={sales}
        fields={fields}
        emptyText="–"
        cellTemplate={cell}
        onCellClick={(e) => (s.clicked = `${e.rowPath.join(' › ') || 'Grand total'}, ${e.columnPath.join(' › ') || 'Grand total'}: ${e.value === undefined ? 'no sales' : e.text}`)}
        label="Sales by region and city"
      />
      <output class="pg-cells-clicked">{() => s.clicked}</output>
    </>
  );
}
