import { data } from '@motifx-community/data';
import { afterEach, describe, expect, it } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { uiLocale } from '../../core/ui-locale';
import { PivotGrid } from './PivotGrid';
import type { PivotGridField } from './pivot-grid-field';
import type { PivotGridProps } from './pivot-grid-props';

type Sale = { id: number; region: string; city: string; product: string; amount: number };

const SALES: Sale[] = [
  { id: 1, region: 'East', city: 'Ankara', product: 'Tea', amount: 10 },
  { id: 2, region: 'East', city: 'Ankara', product: 'Figs', amount: 20 },
  { id: 3, region: 'East', city: 'Bursa', product: 'Tea', amount: 5 },
  { id: 4, region: 'West', city: 'İzmir', product: 'Figs', amount: 7 },
  { id: 5, region: 'West', city: 'İzmir', product: 'Tea', amount: 3 },
];

const FIELDS: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'product', title: 'Product', area: 'column' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum' },
];

/** A server (an array adapter) that computes pivots itself and records what it was asked. */
class Server extends data.ArrayAdapter<Sale, number> {
  readonly asked: data.PivotLoadOptions<Sale>[] = [];
  constructor(private readonly sales: Sale[]) {
    super({ data: sales, key: 'id' });
  }
  protected override backendCapabilities(): data.Capabilities {
    return { ...super.backendCapabilities(), pivot: true };
  }
  protected override loadPivotGroups(options: data.PivotLoadOptions<Sale>): Promise<unknown> {
    this.asked.push(options);
    return Promise.resolve(data.pivotGroups(this.sales, options));
  }
}

/** A storage in memory, as `localStorage` has it. */
function memory() {
  const items = new Map<string, string>();
  return { items, getItem: (key: string) => items.get(key) ?? null, setItem: (key: string, value: string) => void items.set(key, value), removeItem: (key: string) => void items.delete(key) };
}

const settle = async () => {
  for (let i = 0; i < 4; i++) await settled();
};

async function make(props: Partial<PivotGridProps<Sale>> = {}) {
  const grid = mount(new PivotGrid<Sale>({ data: SALES, fields: FIELDS, rowHeight: 30, locale: 'en-US', ...props } as PivotGridProps<Sale>));
  const vp = grid.viewport.element;
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 900 });
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
  (grid as unknown as { askMeasure(): void }).askMeasure();
  await settle();
  return grid;
}

/** The rows drawn, top to bottom, by their first header. */
const rows = (grid: PivotGrid<Sale>) =>
  [...grid.body.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__row')]
    .map((r) => ({ y: Number(/translateY\((-?[\d.]+)px\)/.exec(r.style.transform)?.[1] ?? 0), text: r.children[0].textContent!.trim() }))
    .sort((a, b) => a.y - b.y)
    .map((r) => r.text);
const head = (grid: PivotGrid<Sale>) => [...grid.head.element.querySelectorAll('.mx-pivot-grid__header')].map((c) => c.textContent!.trim());
const toggle = (grid: PivotGrid<Sale>, name: string) => [...grid.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__header[data-expandable]')].find((h) => h.textContent!.trim() === name)!;

afterEach(async () => {
  document.body.innerHTML = '';
  await uiLocale.use('en');
});

describe('PivotGrid state', () => {
  it('reads what the user arranged and opened, and a new pivot given it shows the same', async () => {
    const grid = await make();
    toggle(grid, 'East').click();
    grid.fieldOption('product', { sortOrder: 'desc', filterValues: ['Tea', 'Figs'] });
    grid.fieldOption('city', 'area', undefined);
    await settle();
    const state = grid.state;
    expect(state).toEqual({
      fields: [
        { id: 'city', area: null },
        { id: 'product', sortOrder: 'desc', filterValues: ['Tea', 'Figs'] },
      ],
      expanded: { row: { levels: [], members: [{ path: ['East'], expanded: true }] }, column: { levels: [], members: [] } },
    });
    expect(rows(grid)).toEqual(['East', 'West', 'Grand total']);
    await grid.dispose();
    const again = await make({ fields: [...FIELDS.slice(0, 2).map((f) => ({ ...f, area: 'row' as const })), FIELDS[2], FIELDS[3]], state });
    expect([head(again), rows(again)]).toEqual([['Tea', 'Figs', 'Grand total'], ['East', 'West', 'Grand total']]);
    // Assigned, it starts again from `fields`.
    const told: boolean[] = [];
    again.onFieldsChanged((e) => told.push(e.byUser));
    again.state = { fields: [{ id: 'product', area: 'row' }], expanded: { row: { all: true, levels: [], members: [] }, column: { levels: [], members: [] } } };
    await settle();
    expect([again.arrangedFields.map((f) => f.area), told]).toEqual([['row', 'row', 'row', 'data'], [false]]);
    expect(again.state.expanded.row).toEqual({ all: true, levels: [], members: [] });
    await again.dispose();
  });

  it('keeps the state under layoutKey and takes it back over state; resetState forgets it', async () => {
    const storage = memory();
    const grid = await make({ layoutKey: 'sales', layoutStorage: storage });
    expect(storage.items.size).toBe(0);
    toggle(grid, 'East').click();
    await settle();
    grid.collapseAll('row', 1);
    grid.fieldOption('product', 'sortOrder', 'desc');
    await settle();
    const kept = JSON.parse(storage.items.get('motifx-ui:pivot-grid:sales')!);
    expect(kept).toEqual({ fields: [{ id: 'product', sortOrder: 'desc' }], expanded: { row: { levels: [{ level: 1, expanded: false }], members: [{ path: ['East'], expanded: true }] }, column: { levels: [], members: [] } } });
    await grid.dispose();
    const again = await make({ layoutKey: 'sales', layoutStorage: storage, state: { fields: [{ id: 'product', sortOrder: 'asc' }], expanded: { row: { levels: [], members: [] }, column: { levels: [], members: [] } } } });
    expect([head(again), rows(again)]).toEqual([['Tea', 'Figs', 'Grand total'], ['East', 'Ankara', 'Bursa', 'East total', 'West', 'Grand total']]);
    again.resetState();
    await settle();
    expect([head(again), rows(again), storage.items.size]).toEqual([['Figs', 'Tea', 'Grand total'], ['East', 'West', 'Grand total'], 0]);
    // A new list of fields is the app's word: what was kept is not laid over it.
    toggle(again, 'West').click();
    await settle();
    again.fields = [...FIELDS];
    await settle();
    expect([again.state.fields, storage.items.size]).toEqual([[], 1]);
    await again.dispose();
  });

  it('asks a server for the members a state opens', async () => {
    const server = new Server(SALES);
    const grid = await make({ data: undefined, dataSource: new data.DataSource({ adapter: server }), state: { fields: [], expanded: { row: { levels: [], members: [{ path: ['West'], expanded: true }] }, column: { levels: [], members: [] } } } });
    expect(server.asked[0].expandedRows).toEqual([['West']]);
    expect(rows(grid)).toEqual(['East', 'West', 'İzmir', 'West total', 'Grand total']);
    await grid.dispose();
  });
});
