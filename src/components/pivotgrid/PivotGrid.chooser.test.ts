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
  { field: 'city', title: 'City' },
  { field: 'product', title: 'Product', area: 'column' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum' },
  { field: 'id', title: 'Count' },
  { field: 'amount', title: 'Average', name: 'average', type: 'number', summaryType: 'avg' },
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

const settle = async () => {
  for (let i = 0; i < 4; i++) await settled();
};
const chooser = (grid: PivotGrid<Sale>) => (grid as any).chooser;
/** The areas of the pivot's own panel, or of the chooser's, as `area: title title`. */
const areas = (root: Element) =>
  [...root.querySelectorAll<HTMLElement>(':scope .mx-pivot-grid__field-area')].map((a) => `${a.dataset.area}: ${[...a.querySelectorAll('.mx-pivot-grid__field-chip')].map((c) => c.textContent!.trim()).join(' ')}`).join(' | ');
const pivotAreas = (grid: PivotGrid<Sale>) => areas(grid.element.querySelector('.mx-pivot-grid__field-panel')!);
const windowAreas = (grid: PivotGrid<Sale>) => areas(chooser(grid).window.element.querySelector('.mx-pivot-grid__chooser-areas'));
const listed = (grid: PivotGrid<Sale>) => [...chooser(grid).window.element.querySelectorAll('[role="option"]')].map((o: Element) => `${o.textContent!.trim()}${o.getAttribute('aria-selected') === 'true' ? '✓' : ''}`);
const option = (grid: PivotGrid<Sale>, text: string) => ([...chooser(grid).window.element.querySelectorAll('[role="option"]')] as HTMLElement[]).find((o) => o.textContent!.trim() === text)!;

afterEach(async () => {
  document.body.innerHTML = '';
  await uiLocale.use('en');
});

describe('PivotGrid field chooser', () => {
  it('opens from the panel button with every field listed, checked while it is in an area, and the areas as the pivot has them', async () => {
    const grid = await make();
    const button = grid.element.querySelector<HTMLElement>('.mx-pivot-grid__chooser-button')!;
    expect(button.getAttribute('aria-label')).toBe('Field chooser');
    // The kit's glyph, not an image of that address.
    expect([!!button.querySelector('.mx-glyph[data-icon="columns"]'), button.querySelector('img')]).toEqual([true, null]);
    button.click();
    await settle();
    expect(chooser(grid).opened).toBe(true);
    expect(listed(grid)).toEqual(['Region✓', 'City', 'Product✓', 'Amount✓', 'Count', 'Average']);
    expect(windowAreas(grid)).toBe('filter:  | data: Amount | column: Product | row: Region');
    grid.closeFieldChooser();
    await settle();
    expect(chooser(grid).opened).toBe(false);
    await grid.dispose();
  });

  it('puts a field checked at once into the area it was given, else by what it sums up, and takes one unchecked out', async () => {
    const told: boolean[] = [];
    const grid = await make({ onFieldsChanged: (e) => told.push(e.byUser) });
    grid.openFieldChooser();
    await settle();
    option(grid, 'City').click();
    await settle();
    option(grid, 'Average').click();
    await settle();
    option(grid, 'Product').click();
    await settle();
    expect([pivotAreas(grid), windowAreas(grid), told]).toEqual(['filter:  | data: Amount Average | column:  | row: Region City', 'filter:  | data: Amount Average | column:  | row: Region City', [true, true, true]]);
    expect(listed(grid)).toEqual(['Region✓', 'City✓', 'Product', 'Amount✓', 'Count', 'Average✓']);
    // A field the app gave an area goes back to it.
    option(grid, 'Product').click();
    await settle();
    expect(pivotAreas(grid)).toBe('filter:  | data: Amount Average | column: Product | row: Region City');
    await grid.dispose();
  });

  it('keeps every change for OK with applyChangesMode onDemand: Cancel leaves the pivot as it was', async () => {
    const grid = await make({ fieldChooser: { applyChangesMode: 'onDemand', layout: 'stacked' } });
    grid.openFieldChooser();
    await settle();
    expect(chooser(grid).window.element.querySelector('.mx-pivot-grid__chooser')!.getAttribute('data-layout')).toBe('stacked');
    option(grid, 'Count').click();
    await settle();
    expect([pivotAreas(grid), windowAreas(grid)]).toEqual(['filter:  | data: Amount | column: Product | row: Region', 'filter:  | data: Amount | column: Product | row: Region Count']);
    chooser(grid).window.element.querySelector('.mx-pivot-grid__dismiss')!.click();
    await settle();
    expect([chooser(grid).opened, pivotAreas(grid)]).toEqual([false, 'filter:  | data: Amount | column: Product | row: Region']);
    grid.openFieldChooser();
    await settle();
    option(grid, 'Count').click();
    await settle();
    chooser(grid).window.element.querySelector('.mx-pivot-grid__apply')!.click();
    await settle();
    expect(pivotAreas(grid)).toBe('filter:  | data: Amount | column: Product | row: Region Count');
    await grid.dispose();
  });

  it('moves a chip of its areas from the keys, as the panel does', async () => {
    const grid = await make();
    grid.openFieldChooser();
    await settle();
    const chip = ([...chooser(grid).window.element.querySelectorAll('.mx-pivot-grid__field-chip')] as HTMLElement[]).find((c) => c.textContent!.trim() === 'Product')!;
    chip.focus();
    chip.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true, cancelable: true }));
    await settled();
    [...document.querySelectorAll<HTMLElement>('.mx-pivot-grid__menu:not([hidden]) [role^="menuitem"]')].find((i) => i.textContent!.trim() === 'Move to row fields')!.click();
    await settle();
    expect([pivotAreas(grid), windowAreas(grid)]).toEqual(['filter:  | data: Amount | column:  | row: Region Product', 'filter:  | data: Amount | column:  | row: Region Product']);
    await grid.dispose();
  });

  it('offers no chooser when it is not enabled', async () => {
    const grid = await make({ fieldChooser: { enabled: false } });
    expect(grid.element.querySelector('.mx-pivot-grid__chooser-button')).toBeNull();
    grid.openFieldChooser();
    await settle();
    expect(chooser(grid).opened).toBe(false);
    await grid.dispose();
  });
});
