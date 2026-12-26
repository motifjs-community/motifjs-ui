import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { DataGrid } from './DataGrid';
import type { DataGridProps } from './data-grid-props';
import type { GridColumn } from './grid-column';

type Row = { id: number; name: string };

const columns: GridColumn<Row>[] = [
  { field: 'id', title: 'Id', type: 'number', width: 80 },
  { field: 'name', title: 'Name', width: 160 },
];

const rows = (): Row[] => Array.from({ length: 20 }, (_, i) => ({ id: i + 1, name: `Name ${i + 1}` }));

const STORED = 'motifx-ui:data-grid:dense';

async function settle() {
  await settled(4);
}

function make(props: Partial<DataGridProps<Row>> = {}) {
  const grid = mount(new DataGrid<Row>({ rows: rows(), rowKey: 'id', columns, rowHeight: 36, locale: 'en-US', ...props } as DataGridProps<Row>));
  const vp = grid.element.querySelector('.mx-data-grid__viewport') as HTMLElement;
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 360 });
  (grid as any).measure();
  return grid;
}

const key = (el: Element, k: string, init: KeyboardEventInit = {}) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }));
const click = (el: Element) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));

/** The column menu of `field`, opened with Alt+Down on its header: its items. */
function openMenu(grid: DataGrid<Row>, field = 'name') {
  grid.focusCell(-1, field);
  key(document.activeElement!, 'ArrowDown', { altKey: true });
  return items(grid);
}

const items = (grid: DataGrid<Row>) => Array.from((grid as any).menu.list.element.querySelectorAll('[role^="menuitem"]')) as HTMLElement[];
const compactItem = (grid: DataGrid<Row>) => items(grid).find((el) => el.textContent?.trim() === 'Compact rows');

afterEach(() => {
  document.body.innerHTML = '';
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('DataGrid density', () => {
  it('is standard by default and follows the page; compact makes the grid a compact density place of its own', async () => {
    const grid = make();
    await settle();
    expect(grid.density).toBe('standard');
    expect(grid.element.hasAttribute('data-density')).toBe(false);
    const changed = vi.fn();
    grid.onOptionChanged(changed);
    grid.settings.density = 'compact';
    await settle();
    expect(grid.density).toBe('compact');
    expect(grid.element.getAttribute('data-density')).toBe('compact');
    expect(changed).toHaveBeenCalledWith(expect.objectContaining({ name: 'density', value: 'compact', previous: 'standard' }));
    grid.settings.density = 'standard';
    await settle();
    expect(grid.element.hasAttribute('data-density')).toBe(false);
  });

  it('offers "Compact rows" in the column menu only with densitySelector', async () => {
    const grid = make();
    await settle();
    expect(compactItem(grid) ?? openMenu(grid).find((el) => el.textContent?.trim() === 'Compact rows')).toBeUndefined();
    void grid.dispose();
    const chosen = make({ settings: { densitySelector: true } });
    await settle();
    const texts = openMenu(chosen).map((el) => el.textContent?.trim());
    expect(texts.slice(-3)).toEqual(['Columns', 'Compact rows', 'Reset layout']);
    expect(compactItem(chosen)!.getAttribute('aria-checked')).toBe('false');
  });

  it("the user's choice goes in the layout, comes before the setting and is told as a change of the layout", async () => {
    const grid = make({ settings: { densitySelector: true, density: 'compact' } });
    await settle();
    const layouts = vi.fn();
    grid.onLayoutChange(layouts);
    openMenu(grid);
    expect(compactItem(grid)!.getAttribute('aria-checked')).toBe('true');
    click(compactItem(grid)!);
    await settle();
    expect(grid.density).toBe('standard');
    expect(grid.element.hasAttribute('data-density')).toBe(false);
    expect(grid.layout.density).toBe('standard');
    expect(layouts).toHaveBeenLastCalledWith(expect.objectContaining({ density: 'standard' }));
    // The setting changes; the user's choice stays.
    grid.settings.density = 'compact';
    await settle();
    expect(grid.density).toBe('standard');
    // Reset layout takes the choice back: the setting applies again.
    grid.resetLayout();
    await settle();
    expect(grid.density).toBe('compact');
    expect(grid.layout.density).toBeUndefined();
    expect(grid.element.getAttribute('data-density')).toBe('compact');
  });

  it('a layout given or assigned brings its density; a value it does not know is left out', async () => {
    const grid = make({ layout: { columns: [], sort: [], density: 'compact' } });
    await settle();
    expect(grid.density).toBe('compact');
    grid.layout = { ...grid.layout, density: 'standard' };
    await settle();
    expect(grid.density).toBe('standard');
    grid.layout = { ...grid.layout, density: 'tight' as never };
    await settle();
    expect(grid.layout.density).toBeUndefined();
    expect(grid.density).toBe('standard');
  });

  it('keeps the choice under layoutKey and brings it back', async () => {
    const grid = make({ layoutKey: 'dense', settings: { densitySelector: true } });
    await settle();
    openMenu(grid);
    click(compactItem(grid)!);
    await settle();
    expect(JSON.parse(localStorage.getItem(STORED)!).density).toBe('compact');
    void grid.dispose();
    const again = make({ layoutKey: 'dense', settings: { densitySelector: true } });
    await settle();
    expect(again.density).toBe('compact');
    void again.dispose();
    localStorage.setItem(STORED, JSON.stringify({ columns: [], sort: [], filters: {}, density: 'tight' }));
    const unknown = make({ layoutKey: 'dense' });
    await settle();
    expect(unknown.density).toBe('standard');
  });

  it('the column list ends with "Compact rows", after a line, and stays open when it is pressed', async () => {
    const grid = make({ settings: { densitySelector: true, columnChooserButton: true } });
    await settle();
    grid.showColumnChooser();
    const list = items(grid);
    expect(list.map((el) => el.textContent?.trim())).toEqual(['Id', 'Name', 'Compact rows']);
    expect((grid as any).menu.list.element.querySelectorAll('[role="separator"]').length).toBe(1);
    click(compactItem(grid)!);
    await settle();
    expect(grid.density).toBe('compact');
    expect((grid as any).menu.opened).toBe(true);
    expect(compactItem(grid)!.getAttribute('aria-checked')).toBe('true');
  });

  it('without densitySelector the column list is the columns alone', async () => {
    const grid = make({ settings: { columnChooserButton: true } });
    await settle();
    grid.showColumnChooser();
    expect(items(grid).map((el) => el.textContent?.trim())).toEqual(['Id', 'Name']);
    expect((grid as any).menu.list.element.querySelectorAll('[role="separator"]').length).toBe(0);
  });
});
