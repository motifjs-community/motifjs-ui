import { data } from '@motifx-community/data';
import { afterEach, describe, expect, it } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { uiLocale } from '../../core/ui-locale';
import { PivotGrid } from './PivotGrid';
import type { PivotGridContextMenuPreparingEventArgs } from './pivot-grid-context-menu-preparing-event-args';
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

async function make(props: Partial<PivotGridProps<Sale>> = {}) {
  const grid = mount(new PivotGrid<Sale>({ data: SALES, fields: FIELDS, rowHeight: 30, locale: 'en-US', ...props } as PivotGridProps<Sale>));
  const vp = grid.viewport.element;
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 900 });
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
  (grid as unknown as { askMeasure(): void }).askMeasure();
  await settle();
  return grid;
}

const settle = async () => {
  for (let i = 0; i < 4; i++) await settled();
};
/** The rows drawn, top to bottom: their headers and cells as text. */
const rows = (grid: PivotGrid<Sale>) =>
  [...grid.body.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__row')]
    .map((r) => ({ y: Number(/translateY\((-?[\d.]+)px\)/.exec(r.style.transform)?.[1] ?? 0), text: [...r.children].map((c) => c.textContent!.trim()).join(' | ') }))
    .sort((a, b) => a.y - b.y)
    .map((r) => r.text);
const head = (grid: PivotGrid<Sale>) => [...grid.head.element.querySelectorAll('.mx-pivot-grid__header')].map((c) => c.textContent!.trim());
/** A header of the table by its text. */
const header = (grid: PivotGrid<Sale>, name: string) => [...grid.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__header')].find((h) => h.textContent!.trim() === name)!;
const cell = (grid: PivotGrid<Sale>) => grid.body.element.querySelector<HTMLElement>('.mx-pivot-grid__cell')!;
const corner = (grid: PivotGrid<Sale>, name: string) => [...grid.head.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__corner')].find((c) => c.textContent!.trim() === name)!;

function rightClick(target: Element) {
  const e = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: 40, clientY: 60 });
  target.dispatchEvent(e);
  return e.defaultPrevented;
}
function press(key: string, init: KeyboardEventInit = {}) {
  const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
  (document.activeElement ?? document.body).dispatchEvent(e);
  return e.defaultPrevented;
}
const popup = (grid: PivotGrid<Sale>) => grid.element.querySelector<HTMLElement>('.mx-context-menu .mx-popup');
const opened = (grid: PivotGrid<Sale>) => !!popup(grid) && !popup(grid)!.hidden;
const items = (grid: PivotGrid<Sale>) => [...popup(grid)!.querySelectorAll<HTMLElement>(':scope > .mx-menu > .mx-menu__item')];
/** The items of the open menu as text, a checked one with ✓ and one with a submenu with ›. */
const menu = (grid: PivotGrid<Sale>) =>
  items(grid).map((i) => `${i.querySelector('.mx-menu__label')!.textContent}${i.getAttribute('aria-checked') === 'true' ? ' ✓' : ''}${i.getAttribute('aria-haspopup') ? ' ›' : ''}`);
async function choose(grid: PivotGrid<Sale>, text: string) {
  items(grid)
    .find((i) => i.querySelector('.mx-menu__label')!.textContent === text)!
    .click();
  await settle();
}

afterEach(async () => {
  document.body.innerHTML = '';
  await uiLocale.use('en');
});

describe('PivotGrid context menu', () => {
  it('opens the kit’s menu on a row header: open and close it, the whole level, sort the other axis by it, hide its field, its column’s width, the field chooser', async () => {
    const grid = await make();
    expect(rightClick(header(grid, 'East'))).toBe(true);
    expect(opened(grid)).toBe(true);
    expect(popup(grid)!.querySelector('.mx-menu')!.getAttribute('aria-label')).toBe('East menu');
    expect(menu(grid)).toEqual(['Expand', 'Expand all', 'Collapse all', 'Sort “Product” by this row', 'Hide “Region”', 'Width', 'Field chooser']);
    await choose(grid, 'Expand');
    expect(opened(grid)).toBe(false);
    expect(rows(grid)).toEqual(['East |  |  | ', 'Ankara | 20 | 10 | 30', 'Bursa |  | 5 | 5', 'East total | 20 | 15 | 35', 'West | 7 | 3 | 10', 'Grand total | 27 | 18 | 45']);
    rightClick(header(grid, 'East'));
    expect(menu(grid)[0]).toBe('Collapse');
    // The last level opens nothing; its field sorts the columns and hides.
    rightClick(header(grid, 'Ankara'));
    expect(menu(grid)).toEqual(['Sort “Product” by this row', 'Hide “City”', 'Width', 'Field chooser']);
    await grid.dispose();
  });

  it('opens and closes every member of a level, and from code a level or an axis', async () => {
    const grid = await make({ fields: [...FIELDS.slice(0, 2), { field: 'id', title: 'Id', area: 'row' }, ...FIELDS.slice(2)] });
    rightClick(header(grid, 'East'));
    await choose(grid, 'Expand all');
    const cities = ['East |  |  | ', 'Ankara | 20 | 10 | 30', 'Bursa |  | 5 | 5', 'East total | 20 | 15 | 35', 'West |  |  | ', 'İzmir | 7 | 3 | 10', 'West total | 7 | 3 | 10', 'Grand total | 27 | 18 | 45'];
    expect(rows(grid)).toEqual(cities);
    // One member opened by itself, then its level closed: the level's word wins.
    rightClick(header(grid, 'Ankara'));
    await choose(grid, 'Expand');
    expect(rows(grid).slice(1, 5)).toEqual(['Ankara |  |  | ', '1 |  | 10 | 10', '2 | 20 |  | 20', 'Ankara total | 20 | 10 | 30']);
    rightClick(header(grid, 'Bursa'));
    await choose(grid, 'Collapse all');
    expect(rows(grid)).toEqual(cities);
    grid.collapseAll('row', 0);
    await settle();
    expect(rows(grid)).toEqual(['East | 20 | 15 | 35', 'West | 7 | 3 | 10', 'Grand total | 27 | 18 | 45']);
    grid.expandAll('row', 1);
    await settle();
    // The second level opens; the first stays closed, so nothing shows of it yet.
    expect(rows(grid)).toEqual(['East | 20 | 15 | 35', 'West | 7 | 3 | 10', 'Grand total | 27 | 18 | 45']);
    grid.expandAll('row', 0);
    await settle();
    expect(grid.layout!.rows.length).toBe(16);
    grid.collapseAll('row');
    await settle();
    expect(rows(grid)).toEqual(['East | 20 | 15 | 35', 'West | 7 | 3 | 10', 'Grand total | 27 | 18 | 45']);
    await grid.dispose();
  });

  it('asks a server for every member once a level opens', async () => {
    const server = new Server(SALES);
    const grid = await make({ data: undefined, dataSource: new data.DataSource({ adapter: server }) });
    expect(server.asked.at(-1)!.expandedRows).toEqual([]);
    grid.expandAll('row', 0);
    await settle();
    expect(server.asked.at(-1)!.expandedRows).toBe(true);
    expect(rows(grid)).toEqual(['East |  |  | ', 'Ankara | 20 | 10 | 30', 'Bursa |  | 5 | 5', 'East total | 20 | 15 | 35', 'West |  |  | ', 'İzmir | 7 | 3 | 10', 'West total | 7 | 3 | 10', 'Grand total | 27 | 18 | 45']);
    await grid.dispose();
  });

  it('sorts the other axis by the values of a row or a column, checked while it does, and back with a second choice', async () => {
    const told: boolean[] = [];
    const grid = await make({ onFieldsChanged: (e) => told.push(e.byUser) });
    rightClick(header(grid, 'East'));
    await choose(grid, 'Sort “Product” by this row');
    // East: Figs 20, Tea 15.
    expect(head(grid)).toEqual(['Tea', 'Figs', 'Grand total']);
    expect(grid.fieldOption('product')).toMatchObject({ sortBySummaryField: 'Amount', sortBySummaryPath: ['East'] });
    rightClick(header(grid, 'East'));
    expect(menu(grid)).toContain('Sort “Product” by this row ✓');
    await choose(grid, 'Sort “Product” by this row');
    expect(head(grid)).toEqual(['Figs', 'Tea', 'Grand total']);
    // Tea: East 15, West 3; the grand total column sorts by the grand totals.
    rightClick(header(grid, 'Tea'));
    expect(menu(grid)).toEqual(['Sort “Region” by this column', 'Sort “City” by this column', 'Hide “Product”', 'Width', 'Field chooser']);
    await choose(grid, 'Sort “Region” by this column');
    expect(rows(grid).map((r) => r.split(' | ')[0])).toEqual(['West', 'East', 'Grand total']);
    grid.fieldOption('region', 'sortOrder', 'desc');
    await settle();
    expect(rows(grid).map((r) => r.split(' | ')[0])).toEqual(['East', 'West', 'Grand total']);
    expect(told).toEqual([true, true, true, false]);
    await grid.dispose();
  });

  it('asks which data field to sort by when the header stands over several, and not on a data field’s title', async () => {
    const grid = await make({ fields: [...FIELDS, { field: 'id', title: 'Count', area: 'data' }] });
    rightClick(header(grid, 'Tea'));
    expect(menu(grid)).toEqual(['Sort “Region” by this column ›', 'Sort “City” by this column ›', 'Hide “Product”', 'Field chooser']);
    // Tea, Count: East 2, West 1.
    const titles = [...grid.head.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__header[data-kind="measure"]')];
    const count = titles.find((t, i) => t.textContent!.trim() === 'Count' && i >= 2)!;
    rightClick(count);
    expect(menu(grid)).toEqual(['Sort “Region” by this column', 'Sort “City” by this column', 'Hide “Count”', 'Width', 'Field chooser']);
    await choose(grid, 'Sort “Region” by this column');
    expect(grid.fieldOption('region')).toMatchObject({ sortBySummaryField: 'Count', sortBySummaryPath: ['Tea'] });
    expect(rows(grid).map((r) => r.split(' | ')[0])).toEqual(['West', 'East', 'Grand total']);
    await grid.dispose();
  });

  it('hides a field from its header, and offers no more than the field chooser on a data cell or an empty corner', async () => {
    const told: boolean[] = [];
    const grid = await make({ onFieldsChanged: (e) => told.push(e.byUser) });
    rightClick(header(grid, 'East'));
    await choose(grid, 'Hide “Region”');
    expect([rows(grid).map((r) => r.split(' | ')[0]), told]).toEqual([['Ankara', 'Bursa', 'İzmir', 'Grand total'], [true]]);
    rightClick(cell(grid));
    expect(menu(grid)).toEqual(['Field chooser']);
    await choose(grid, 'Field chooser');
    expect((grid as any).chooser.opened).toBe(true);
    grid.closeFieldChooser();
    await settle();
    await grid.dispose();
  });

  it('holds a level’s items on a title of the corner in the tabular layout', async () => {
    const grid = await make({ rowHeaderLayout: 'tabular', fields: FIELDS.map((f) => (f.field === 'city' ? { ...f, allowDragging: false } : f)) });
    rightClick(corner(grid, 'Region'));
    expect(menu(grid)).toEqual(['Expand all', 'Collapse all', 'Hide “Region”', 'Width', 'Field chooser']);
    rightClick(corner(grid, 'City'));
    expect(menu(grid)).toEqual(['Width', 'Field chooser']);
    await grid.dispose();
  });

  it('opens at the focused cell with Shift and F10 or the Menu key, and gives the focus back', async () => {
    const grid = await make();
    const east = header(grid, 'East');
    east.focus();
    expect(press('F10', { shiftKey: true })).toBe(true);
    expect(opened(grid)).toBe(true);
    expect(document.activeElement).toBe(items(grid)[0]);
    press('Escape');
    await settle();
    expect([opened(grid), document.activeElement]).toEqual([false, east]);
    cell(grid).focus();
    expect(press('ContextMenu')).toBe(true);
    expect(menu(grid)).toEqual(['Field chooser']);
    await grid.dispose();
  });

  it('lets the app add, take away or cancel with onContextMenuPreparing', async () => {
    const seen: Omit<PivotGridContextMenuPreparingEventArgs<Sale>, 'items' | 'cancel'>[] = [];
    let ran = '';
    const grid = await make({
      fieldChooser: { enabled: false },
      onContextMenuPreparing: (e) => {
        seen.push({ area: e.area, kind: e.kind, path: e.path, field: e.field, cell: e.cell });
        if (e.area === 'data') e.items.push({ text: 'Show the rows', click: () => (ran = String(e.cell!.value)) });
        if (e.area === 'column') e.cancel = true;
        if (e.kind === 'grand' && e.area === 'row') e.items = [];
      },
    });
    rightClick(header(grid, 'West'));
    expect(menu(grid)).toEqual(['Expand', 'Expand all', 'Collapse all', 'Sort “Product” by this row', 'Hide “Region”', 'Width']);
    expect(seen[0]).toMatchObject({ area: 'row', kind: 'member', path: ['West'], field: { field: 'region' } });
    press('Escape');
    expect(rightClick(header(grid, 'Tea'))).toBe(false);
    expect(opened(grid)).toBe(false);
    rightClick(cell(grid));
    expect(menu(grid)).toEqual(['Show the rows']);
    expect(seen[2]).toMatchObject({ area: 'data', cell: { rowPath: ['East'], columnPath: ['Figs'], value: 20, dataField: { field: 'amount' } } });
    await choose(grid, 'Show the rows');
    expect(ran).toBe('20');
    // Nothing left to offer: the browser's own menu.
    const grand = [...grid.body.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__header')].find((h) => h.textContent!.trim() === 'Grand total')!;
    expect(rightClick(grand)).toBe(false);
    expect([opened(grid), seen[3]]).toMatchObject([false, { area: 'row', kind: 'grand', path: [] }]);
    await grid.dispose();
  });
});
