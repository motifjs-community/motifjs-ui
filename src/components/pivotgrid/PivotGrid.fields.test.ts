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
  { field: 'id', title: 'Sale' },
];

async function make(props: Partial<PivotGridProps<Sale>> = {}) {
  const grid = mount(new PivotGrid<Sale>({ data: SALES, fields: FIELDS, rowHeight: 30, locale: 'en-US', fieldPanel: { visible: true }, ...props } as PivotGridProps<Sale>));
  const vp = grid.viewport.element;
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 900 });
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
  (grid as unknown as { askMeasure(): void }).askMeasure();
  await settled();
  return grid;
}

const rows = (grid: PivotGrid<Sale>) =>
  [...grid.body.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__row')]
    .map((r) => ({ y: Number(/translateY\((-?[\d.]+)px\)/.exec(r.style.transform)?.[1] ?? 0), text: [...r.children].map((c) => c.textContent!.trim()).join(' | ') }))
    .sort((a, b) => a.y - b.y)
    .map((r) => r.text);
const head = (grid: PivotGrid<Sale>) => [...grid.head.element.querySelectorAll('.mx-pivot-grid__header')].map((c) => c.textContent!.trim());
/** The chips of each area of the field panel, as `area: title title`. */
const panel = (grid: PivotGrid<Sale>) =>
  [...grid.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__field-area')]
    .filter((a) => !a.hidden)
    .map((a) => `${a.dataset.area}: ${[...a.querySelectorAll('.mx-pivot-grid__field-chip')].map((c) => c.textContent!.trim()).join(' ')}`);
const chip = (grid: PivotGrid<Sale>, title: string) => [...grid.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__field-chip')].find((c) => c.textContent!.trim() === title)!;
const press = (key: string, init: KeyboardEventInit = {}) => document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }));
const menuItems = () => [...document.querySelectorAll<HTMLElement>('.mx-pivot-grid__menu:not([hidden]) [role^="menuitem"]')].map((i) => i.textContent!.trim());
const menuItem = (text: string) => [...document.querySelectorAll<HTMLElement>('.mx-pivot-grid__menu:not([hidden]) [role^="menuitem"]')].find((i) => i.textContent!.trim() === text)!;

afterEach(async () => {
  document.body.innerHTML = '';
  await uiLocale.use('en');
});

describe('PivotGrid fields', () => {
  it('reads and writes a field through fieldOption over the given fields, and a new list of fields drops the changes', async () => {
    let loads = 0;
    const told: string[] = [];
    const grid = await make({ fieldPanel: {}, onContentReady: () => loads++, onFieldsChanged: (e) => told.push(`${e.byUser} ${e.fields.find((f) => f.field === 'region')!.area}`) });
    expect([grid.fieldOption('Region', 'area'), grid.fieldOption(0)?.title, grid.fieldOption('none')]).toEqual(['row', 'Region', undefined]);
    grid.fieldOption('region', 'area', 'column');
    await settled();
    expect([head(grid), rows(grid), told, grid.fields === FIELDS, grid.arrangedFields[0].area]).toEqual([
      ['East', 'West', 'Grand total'],
      ['Ankara | 30 |  | 30', 'Bursa | 5 |  | 5', 'İzmir |  | 10 | 10', 'Grand total | 35 | 10 | 45'],
      ['false column'],
      true,
      'column',
    ]);
    expect(loads).toBe(2);
    // An order by text lays the result out again without a load.
    grid.fieldOption('city', { sortBy: 'text', sortOrder: undefined });
    await settled();
    expect(loads).toBe(3);
    grid.fieldOption('city', 'sortBy', 'value');
    await settled();
    expect(loads).toBe(3);
    grid.fields = [...FIELDS];
    await settled();
    expect([grid.arrangedFields[0].area, head(grid)]).toEqual(['row', ['Figs', 'Tea', 'Grand total']]);
    await grid.dispose();
  });

  it('draws a chip per field in its area, area by area, and hides an area or the whole panel by its options', async () => {
    const grid = await make();
    expect(panel(grid)).toEqual(['filter: ', 'data: Amount', 'column: Product', 'row: Region City']);
    const area = grid.element.querySelector<HTMLElement>(".mx-pivot-grid__field-area[data-area='filter']")!;
    const caption = area.querySelector('.mx-pivot-grid__field-caption')!;
    expect([caption.textContent, area.getAttribute('aria-labelledby') === caption.id, area.querySelector('.mx-pivot-grid__field-empty')!.textContent]).toEqual(['Filter fields', true, 'Drop a field here']);
    expect([chip(grid, 'Region').getAttribute('aria-label'), chip(grid, 'Amount').getAttribute('aria-label')]).toEqual(['Region, ascending', 'Amount']);
    grid.fieldPanel = { visible: true, showFilterFields: false, showDataFields: false };
    await settled();
    expect(panel(grid)).toEqual(['column: Product', 'row: Region City']);
    grid.fieldPanel = {};
    await settled();
    // Out of the page while it does not show.
    expect(grid.element.querySelector('.mx-pivot-grid__field-panel')).toBeNull();
    await grid.dispose();
  });

  it('turns the order of a row field around when its chip is pressed, as the user did', async () => {
    const told: boolean[] = [];
    const grid = await make({ onFieldsChanged: (e) => told.push(e.byUser) });
    chip(grid, 'Region').click();
    await settled();
    expect([rows(grid), chip(grid, 'Region').dataset.sort, chip(grid, 'Region').getAttribute('aria-label'), told]).toEqual([
      ['West | 7 | 3 | 10', 'East | 20 | 15 | 35', 'Grand total | 27 | 18 | 45'],
      'desc',
      'Region, descending',
      [true],
    ]);
    // A data field's chip has no order.
    chip(grid, 'Amount').click();
    await settled();
    expect(told).toEqual([true]);
    await grid.dispose();
  });

  it('works the chips from the keys: one Tab stop, the arrows from chip to chip, Shift and an arrow to move, Delete to take out', async () => {
    const grid = await make();
    const stops = () => [...grid.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__field-chip[tabindex="0"]')].map((c) => c.textContent!.trim());
    expect(stops()).toEqual(['Amount']);
    chip(grid, 'Amount').focus();
    press('ArrowRight');
    press('ArrowRight');
    expect([document.activeElement!.textContent!.trim(), stops()]).toEqual(['Region', ['Region']]);
    press('ArrowRight', { shiftKey: true });
    await settled();
    expect([panel(grid)[3], document.activeElement!.textContent!.trim(), head(grid)]).toEqual(['row: City Region', 'Region', ['Figs', 'Tea', 'Grand total']]);
    expect(rows(grid)[0]).toBe('Ankara | 20 | 10 | 30');
    const live = grid.element.querySelector('.mx-pivot-grid__field-panel [aria-live]')!;
    expect(live.textContent).toBe('Region: Row fields, position 2 of 2');
    press('Delete');
    await settled();
    expect([panel(grid)[3], document.activeElement!.textContent!.trim(), live.textContent, grid.fieldOption('region', 'area')]).toEqual(['row: City', 'City', 'Region taken out', undefined]);
    press('End');
    press('Home');
    expect(document.activeElement!.textContent!.trim()).toBe('Amount');
    await grid.dispose();
  });

  it('opens a chip menu that moves the field to another area, along its own, or out, and turns its order', async () => {
    const grid = await make();
    chip(grid, 'Region').focus();
    press('ArrowDown', { altKey: true });
    await settled();
    expect(menuItems()).toEqual(['Sort ascending', 'Sort descending', 'Filter values', 'Move to filter fields', 'Move to data fields', 'Move to column fields', 'Move earlier', 'Move later', 'Take out']);
    menuItem('Move to column fields').click();
    await settled();
    expect([panel(grid), head(grid).slice(0, 3)]).toEqual([['filter: ', 'data: Amount', 'column: Product Region', 'row: City'], ['Figs', 'Tea', 'Grand total']]);
    // The chip made again in its new area keeps the focus.
    expect(document.activeElement).toBe(chip(grid, 'Region'));
    press('F10', { shiftKey: true });
    await settled();
    expect(menuItems()).toContain('Move to row fields');
    menuItem('Sort descending').click();
    await settled();
    expect(grid.fieldOption('region', 'sortOrder')).toBe('desc');
    // A field without an area comes back from code, last in its area.
    grid.fieldOption('Sale', 'area', 'filter');
    await settled();
    expect(panel(grid)[0]).toBe('filter: Sale');
    await grid.dispose();
  });

  it('keeps the members open on the levels an axis keeps, and forgets them below a level that changed', async () => {
    const grid = await make();
    [...grid.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__header[data-expandable]')].find((h) => h.textContent!.includes('East'))!.click();
    await settled();
    expect(rows(grid)).toHaveLength(6);
    // A new column field leaves the row levels as they were.
    grid.fieldOption('Sale', { area: 'column' });
    await settled();
    expect(rows(grid).filter((r) => r.startsWith('Ankara'))).toHaveLength(1);
    // City over region: the first level is another, and East is closed.
    grid.fieldOption('city', 'areaIndex', -1);
    await settled();
    expect(rows(grid).map((r) => r.split(' | ')[0])).toEqual(['Ankara', 'Bursa', 'İzmir', 'Grand total']);
    await grid.dispose();
  });

  it('keeps a chip in place when dragging is off for the panel or the field', async () => {
    const grid = await make({ fields: FIELDS.map((f) => (f.field === 'city' ? { ...f, allowDragging: false, allowSorting: false } : f)) });
    chip(grid, 'City').focus();
    press('ArrowLeft', { shiftKey: true });
    press('Delete');
    await settled();
    expect([panel(grid)[3], chip(grid, 'City').hasAttribute('data-locked'), chip(grid, 'City').hasAttribute('data-sortable')]).toEqual(['row: Region City', true, false]);
    press('ArrowDown', { altKey: true });
    await settled();
    // Only its filter is left to choose.
    expect(menuItems()).toEqual(['Filter values']);
    grid.fieldPanel = { visible: true, allowFieldDragging: false };
    await settled();
    chip(grid, 'Region').focus();
    press('Delete');
    await settled();
    expect(panel(grid)[3]).toBe('row: Region City');
    await grid.dispose();
  });
});
