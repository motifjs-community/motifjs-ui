import { data } from '@motifx-community/data';
import { afterEach, describe, expect, it } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { PivotGrid } from './PivotGrid';
import type { PivotGridField } from './pivot-grid-field';
import type { PivotGridProps } from './pivot-grid-props';

type Sale = { id: number; region: string; city: string; product: string; amount: number };

// East: Figs 20, Tea 15 (Ankara 20 and 10, Bursa 5); West: Figs 7, Tea 3 (İzmir); 45 in all.
const SALES: Sale[] = [
  { id: 1, region: 'East', city: 'Ankara', product: 'Tea', amount: 10 },
  { id: 2, region: 'East', city: 'Ankara', product: 'Figs', amount: 20 },
  { id: 3, region: 'East', city: 'Bursa', product: 'Tea', amount: 5 },
  { id: 4, region: 'West', city: 'İzmir', product: 'Figs', amount: 7 },
  { id: 5, region: 'West', city: 'İzmir', product: 'Tea', amount: 3 },
];

const amount = (more: Partial<PivotGridField<Sale>> = {}): PivotGridField<Sale> => ({ field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', ...more });

const fields = (more: Partial<PivotGridField<Sale>> = {}, open = false): PivotGridField<Sale>[] => [
  { field: 'region', title: 'Region', area: 'row', expanded: open },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'product', title: 'Product', area: 'column' },
  amount(more),
];

/** A server (an array adapter) that computes whole pivots itself. */
class Server extends data.ArrayAdapter<Sale, number> {
  constructor() {
    super({ data: SALES, key: 'id' });
  }
  protected override backendCapabilities(): data.Capabilities {
    return { ...super.backendCapabilities(), pivot: true };
  }
  protected override loadPivotGroups(options: data.PivotLoadOptions<Sale>): Promise<unknown> {
    return Promise.resolve(data.pivotGroups(SALES, options));
  }
}

async function make(props: Partial<PivotGridProps<Sale>>) {
  const grid = mount(new PivotGrid<Sale>({ data: SALES, rowHeight: 30, locale: 'en-US', cellSelection: 'multiple', ...props } as PivotGridProps<Sale>));
  const vp = grid.viewport.element;
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 900 });
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
  (grid as unknown as { askMeasure(): void }).askMeasure();
  for (let i = 0; i < 4; i++) await settled();
  return grid;
}

/** Every data cell's text, row by row: `row / column: text`. */
function cells(grid: PivotGrid<Sale>, first: unknown[] = ['East']): string[] {
  grid.selectCells({ rowPath: first, columnPath: ['Figs'] }, { rowPath: [], columnPath: [], rowKind: 'grand', columnKind: 'grand' });
  return grid.selectedCells.map((c) => `${c.rowPath.join('>') || c.rowKind} / ${c.columnPath.join('>') || c.columnKind}: ${c.text}`);
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('PivotGrid display calculations', () => {
  it('shows shares of the grand total, of the row total and of the column total, as percentages', async () => {
    const grid = await make({ fields: fields({ summaryDisplayMode: 'percentOfGrandTotal' }) });
    expect(cells(grid)).toEqual([
      'East / Figs: 44.44%',
      'East / Tea: 33.33%',
      'East / grand: 77.78%',
      'West / Figs: 15.56%',
      'West / Tea: 6.67%',
      'West / grand: 22.22%',
      'grand / Figs: 60%',
      'grand / Tea: 40%',
      'grand / grand: 100%',
    ]);
    grid.fields = fields({ summaryDisplayMode: 'percentOfRowTotal' });
    for (let i = 0; i < 4; i++) await settled();
    expect(cells(grid).filter((c) => c.startsWith('East') || c.startsWith('West'))).toEqual(['East / Figs: 57.14%', 'East / Tea: 42.86%', 'East / grand: 100%', 'West / Figs: 70%', 'West / Tea: 30%', 'West / grand: 100%']);
    grid.fields = fields({ summaryDisplayMode: 'percentOfColumnTotal' });
    for (let i = 0; i < 4; i++) await settled();
    expect(cells(grid).filter((c) => c.startsWith('East') || c.startsWith('grand'))).toEqual(['East / Figs: 74.07%', 'East / Tea: 83.33%', 'East / grand: 77.78%', 'grand / Figs: 100%', 'grand / Tea: 100%', 'grand / grand: 100%']);
    // The value a cell gives is the share; a format of the field's own wins.
    expect(grid.selectedCells[0].value).toBeCloseTo(20 / 27);
    grid.fields = fields({ summaryDisplayMode: 'percentOfColumnTotal', format: { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 } });
    for (let i = 0; i < 4; i++) await settled();
    expect(cells(grid)[0]).toBe('East / Figs: 74.1%');
    await grid.dispose();
  });

  it("shows a member's share of its parent's value", async () => {
    const grid = await make({ fields: fields({ summaryDisplayMode: 'percentOfRowParent' }, true), rowHeaderLayout: 'tabular' });
    const shown = cells(grid, ['East', 'Ankara']).filter((c) => c.includes('/ grand:'));
    // Ankara 30 and Bursa 5 of East's 35; East's total and West's of 45; İzmir all of West.
    expect(shown).toEqual(['East>Ankara / grand: 85.71%', 'East>Bursa / grand: 14.29%', 'East / grand: 77.78%', 'West>İzmir / grand: 100%', 'West / grand: 22.22%', 'grand / grand: 100%']);
    await grid.dispose();
  });

  it('shows how far a value moved from the member before it, as a difference or a share, along the columns or the rows', async () => {
    const grid = await make({ fields: fields({ summaryDisplayMode: 'absoluteVariation' }) });
    // The first column has none before it, nor has the grand total.
    expect(cells(grid)).toEqual(['East / Figs: ', 'East / Tea: -5', 'East / grand: ', 'West / Figs: ', 'West / Tea: -4', 'West / grand: ', 'grand / Figs: ', 'grand / Tea: -9', 'grand / grand: ']);
    grid.fields = fields({ summaryDisplayMode: 'percentVariation' });
    for (let i = 0; i < 4; i++) await settled();
    expect(cells(grid).filter((c) => c.includes('Tea'))).toEqual(['East / Tea: -25%', 'West / Tea: -57.14%', 'grand / Tea: -33.33%']);
    grid.fields = fields({ summaryDisplayMode: 'absoluteVariation', displayAlong: 'row' });
    for (let i = 0; i < 4; i++) await settled();
    // West after East: 7 - 20, 3 - 15, 10 - 35.
    expect(cells(grid).filter((c) => c.startsWith('West'))).toEqual(['West / Figs: -13', 'West / Tea: -12', 'West / grand: -25']);
    await grid.dispose();
  });

  it('adds up running totals among the members of one parent, and works out the display mode on them', async () => {
    const grid = await make({ fields: fields({ runningTotal: 'column' }), rowHeaderLayout: 'tabular' });
    expect(cells(grid)).toEqual(['East / Figs: 20', 'East / Tea: 35', 'East / grand: 35', 'West / Figs: 7', 'West / Tea: 10', 'West / grand: 10', 'grand / Figs: 27', 'grand / Tea: 45', 'grand / grand: 45']);
    grid.fields = fields({ runningTotal: 'row', summaryDisplayMode: 'percentOfColumnTotal' });
    for (let i = 0; i < 4; i++) await settled();
    expect(cells(grid).filter((c) => c.includes('Figs'))).toEqual(['East / Figs: 74.07%', 'West / Figs: 100%', 'grand / Figs: 100%']);
    // Among the cities of each region, apart.
    grid.fields = fields({ runningTotal: 'row' }, true);
    for (let i = 0; i < 4; i++) await settled();
    expect(cells(grid, ['East', 'Ankara']).filter((c) => c.includes('/ grand:'))).toEqual(['East>Ankara / grand: 30', 'East>Bursa / grand: 35', 'East / grand: 35', 'West>İzmir / grand: 10', 'West / grand: 45', 'grand / grand: 45']);
    await grid.dispose();
  });

  it("works out a field's own calculation from the cell and the cells around it", async () => {
    const seen: string[] = [];
    const grid = await make({
      fields: fields(
        {
          calculateSummaryValue: (cell) => {
            if (!cell.rowPath.length || !cell.columnPath.length) return null;
            seen.push(cell.dataField.title!);
            const before = cell.previous('column');
            return `${cell.value()} of ${cell.total('column').value()}${before ? `, after ${before.value()}` : ''} (${cell.grandTotal().value()})`;
          },
        },
        false,
      ),
    });
    expect(cells(grid).slice(0, 3)).toEqual(['East / Figs: 20 of 35 (45)', 'East / Tea: 15 of 35, after 20 (45)', 'East / grand: ']);
    expect(seen[0]).toBe('Amount');
    await grid.dispose();
  });

  it('copies what the cells show, and works on a pivot a server computes', async () => {
    const grid = await make({ data: undefined, dataSource: new data.DataSource<Sale, number>({ adapter: new Server() }), fields: fields({ summaryDisplayMode: 'percentOfRowTotal' }) });
    expect(cells(grid).slice(0, 2)).toEqual(['East / Figs: 57.14%', 'East / Tea: 42.86%']);
    grid.selectCells({ rowPath: ['East'], columnPath: ['Figs'] }, { rowPath: ['East'], columnPath: ['Tea'] });
    expect((await grid.copy()).split('\r\n')[1]).toBe('East\t57.14%\t42.86%');
    await grid.dispose();
  });
});
