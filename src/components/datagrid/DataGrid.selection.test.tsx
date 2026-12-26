import { readFileSync } from 'node:fs';
import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { afterEach, describe, expect, it } from 'vitest';
import { mount, mountHost, settled } from '../../../tests/helpers';
import { uiLocale } from '../../core/ui-locale';
import { DataGrid } from './DataGrid';
import type { DataGridProps } from './data-grid-props';
import type { GridColumn } from './grid-column';
import type { GridSelection } from './grid-selection';

type Row = { id: number; name: string; city: string };

const columns: GridColumn<Row>[] = [
  { field: 'id', title: 'Id', type: 'number' },
  { field: 'name', title: 'Name' },
  { field: 'city', title: 'City' },
];

const makeRows = (n: number, from = 1): Row[] => Array.from({ length: n }, (_, i) => ({ id: from + i, name: `Name ${from + i}`, city: i % 2 ? 'Ankara' : 'Bursa' }));

/** A pretend server of `size` rows that loads by blocks. */
class ServerAdapter extends data.DataAdapter<Row, number> {
  constructor(private readonly size: number) {
    super({ key: 'id' });
  }

  protected backendCapabilities(): data.Capabilities {
    return { filter: false, sort: true, paging: true, count: true, select: false, group: false, summary: false, insert: false, update: false, remove: false };
  }

  protected async loadRows(options: data.LoadOptions): Promise<data.LoadResult<Row>> {
    const skip = options.skip ?? 0;
    const n = Math.max(0, Math.min(options.take ?? this.size, this.size - skip));
    return { rows: makeRows(n, skip + 1), total: options.count ? this.size : undefined };
  }
}

async function settle() {
  await settled(4);
}

function layout(grid: DataGrid<any>, viewport = 360) {
  const vp = grid.element.querySelector('.mx-data-grid__viewport') as HTMLElement;
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => viewport });
  (grid as any).measure();
}

async function make(props: Partial<DataGridProps<Row>> = {}, rows: Row[] = makeRows(6)) {
  const grid = mount(new DataGrid<Row>({ rowKey: 'id', columns, rows, settings: { selection: 'multiple' }, ...props } as DataGridProps<Row>));
  layout(grid);
  await settle();
  return grid;
}

const rowEl = (grid: DataGrid<any>, i: number) => grid.element.querySelector(`.mx-data-grid__body > .mx-data-grid__row:not([hidden])[aria-rowindex="${i + 2}"]`) as HTMLElement;
const cell = (grid: DataGrid<any>, i: number, f: string) => rowEl(grid, i).querySelector(`[data-field="${f}"]`) as HTMLElement;
const click = (el: Element, init: MouseEventInit = {}) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ...init }));
const key = (el: Element, k: string, init: KeyboardEventInit = {}) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }));
const headerCheck = (grid: DataGrid<any>) => grid.element.querySelector('[role="columnheader"][data-field="mx:select"] [role="checkbox"]') as HTMLElement;

afterEach(async () => {
  document.body.innerHTML = '';
  await uiLocale.use('en');
});

describe('DataGrid selection', () => {
  it('selects with clicks: one row, Ctrl adds, Shift takes the range; rows say so', async () => {
    const changes: GridSelection[] = [];
    const grid = await make({ onSelectionChanged: (e) => changes.push(e.selection) });
    const vp = grid.element.querySelector('[role="grid"]')!;
    expect(vp.getAttribute('aria-multiselectable')).toBe('true');
    click(cell(grid, 0, 'name'));
    click(cell(grid, 2, 'name'), { ctrlKey: true });
    expect(grid.selectedKeys).toEqual([1, 3]);
    click(cell(grid, 4, 'name'), { shiftKey: true });
    expect(grid.selectedKeys).toEqual([1, 3, 4, 5]);
    await settle();
    expect(rowEl(grid, 3).getAttribute('aria-selected')).toBe('true');
    expect(rowEl(grid, 1).getAttribute('aria-selected')).toBe('false');
    expect(cell(grid, 3, 'mx:select').querySelector('[role="checkbox"]')!.getAttribute('aria-checked')).toBe('true');
    expect(grid.selectedRows.map((r) => r.id)).toEqual([1, 3, 4, 5]);
    expect(grid.selectedCount).toBe(4);
    expect(changes.at(-1)).toEqual({ all: false, keys: [1, 3, 4, 5], except: [], filter: null });
    click(cell(grid, 0, 'mx:select'));
    expect(grid.selectedKeys).toEqual([3, 4, 5]);
    await settle();
    expect(grid.element.querySelector('.mx-data-grid__selected')!.textContent).toBe('3 selected');
    await grid.dispose();
  });

  it('maps selected rows to the selection roles of the design language; an active row stays selected', async () => {
    const grid = await make();
    grid.selectedKeys = [2, 3];
    grid.focusedRowIndex = 2;
    await settle();
    expect([1, 2, 3].map((i) => [rowEl(grid, i).hasAttribute('data-selected'), rowEl(grid, i).hasAttribute('data-active')])).toEqual([
      [true, false],
      [true, true],
      [false, false],
    ]);
    expect(grid.element.getAttribute('data-selection')).toBe('multiple');
    const tokens = JSON.parse(readFileSync('tokens/languages/tactile/datagrid.json', 'utf8')).datagrid;
    // The units of the selection: the row's fill and text, the frame and effect over it, the mark at its start.
    const ring = tokens.selection.glow.$value;
    const roles = {
      selected: tokens.row.selected.bg.$value,
      'selected-text': tokens.row.selected.color.$value,
      'selected-border': ring.color,
      'selected-border-width': ring.spread,
      'selected-effect': tokens.selection.shadow.$value,
      'indicator-width': tokens.indicator.width.$value,
      'indicator-length': tokens.indicator.height.$value,
      'indicator-radius': tokens.indicator.radius.$value,
      'indicator-color': tokens.indicator.bg.$value,
    };
    expect(roles).toEqual({
      // A touch of the accent over the selection fill, so a selected row reads against the surface around it.
      selected: 'color-mix(in srgb, {color.accent.solid} 14%, {color.selection.bg})',
      'selected-text': '{color.selection.fg}',
      'selected-border': '{color.selection.border}',
      'selected-border-width': '{selection.border-width}',
      'selected-effect': '{effect.selection}',
      'indicator-width': '{indicator.thickness}',
      'indicator-length': '{indicator.length}',
      'indicator-radius': '{indicator.radius}',
      'indicator-color': '{color.selection.indicator}',
    });
    await grid.dispose();
  });

  it('selects all with the header box and Ctrl+A: a state with the rows taken out', async () => {
    const grid = await make();
    click(grid.element.querySelector('[role="columnheader"][data-field="mx:select"]')!);
    await settle();
    expect(grid.selection).toEqual({ all: true, keys: [], except: [], filter: null });
    expect(headerCheck(grid).getAttribute('aria-checked')).toBe('true');
    click(cell(grid, 1, 'mx:select'));
    await settle();
    expect(grid.selection.except).toEqual([2]);
    expect(grid.selectedCount).toBe(5);
    expect(headerCheck(grid).getAttribute('aria-checked')).toBe('mixed');
    expect(grid.selectionFilter).toEqual(data.not(data.where('id', 'in', [2])));
    click(grid.element.querySelector('[role="columnheader"][data-field="mx:select"]')!);
    expect(grid.selectedCount).toBe(6);
    grid.clearSelection();
    await settle();
    expect(headerCheck(grid).getAttribute('aria-checked')).toBe('false');
    cell(grid, 0, 'name').focus();
    key(cell(grid, 0, 'name'), 'a', { ctrlKey: true });
    expect(grid.selection.all).toBe(true);
    grid.settings.selectAll = false;
    await settle();
    grid.clearSelection();
    key(cell(grid, 0, 'name'), 'a', { ctrlKey: true });
    expect(grid.selectedCount).toBe(0);
    expect(headerCheck(grid)).toBeNull();
    await grid.dispose();
  });

  it('works from the keyboard: Shift+Space, Space where it does not edit, Shift+arrows', async () => {
    const grid = await make({ settings: { selection: 'multiple', editable: true } });
    cell(grid, 0, 'name').focus();
    key(document.activeElement!, ' ', { shiftKey: true });
    expect(grid.selectedKeys).toEqual([1]);
    key(document.activeElement!, 'ArrowDown', { shiftKey: true });
    key(document.activeElement!, 'ArrowDown', { shiftKey: true });
    await settle();
    expect(grid.selectedKeys).toEqual([1, 2, 3]);
    key(document.activeElement!, 'ArrowLeft');
    key(document.activeElement!, 'ArrowLeft');
    await settle();
    expect(grid.activeField).toBe('mx:select');
    key(document.activeElement!, ' ');
    expect(grid.selectedKeys).toEqual([1, 2]);
    // Space on an editable cell still edits.
    key(document.activeElement!, 'ArrowRight');
    key(document.activeElement!, 'ArrowRight');
    await settle();
    key(document.activeElement!, ' ');
    expect(grid.element.querySelector('.mx-data-grid__editor')).not.toBeNull();
    await grid.dispose();
  });

  it('follows the active row in single selection, and can be turned off live', async () => {
    const grid = await make({ settings: { selection: 'single' } });
    expect(grid.element.querySelector('[role="grid"]')!.hasAttribute('aria-multiselectable')).toBe(false);
    expect((grid as any).model.columns.visible()).not.toContain('mx:select');
    cell(grid, 1, 'name').focus();
    key(document.activeElement!, 'ArrowDown');
    await settle();
    expect(grid.selectedKeys).toEqual([3]);
    click(cell(grid, 0, 'name'), { ctrlKey: true });
    expect(grid.selectedKeys).toEqual([1]);
    grid.settings.selection = 'none';
    await settle();
    expect(rowEl(grid, 0).hasAttribute('aria-selected')).toBe(false);
    click(cell(grid, 4, 'name'));
    expect(grid.selectedKeys).toEqual([1]);
    await grid.dispose();
  });

  it('takes the selected keys from the app and tells it changes', async () => {
    const state = reactive({ keys: [2, 4] as unknown[] });
    let grid!: DataGrid<Row>;
    const host = mountHost(
      <DataGrid
        ref={(g: DataGrid<Row>) => (grid = g)}
        rowKey="id"
        columns={columns}
        rows={makeRows(6)}
        settings={{ selection: 'multiple' }}
        selectedKeys={() => state.keys}
        onSelectionChanged={(e) => (state.keys = e.selection.keys)}
      />,
    );
    layout(grid);
    await settle();
    expect(grid.selectedKeys).toEqual([2, 4]);
    click(cell(grid, 0, 'mx:select'));
    await settle();
    expect(state.keys).toEqual([2, 4, 1]);
    state.keys = [6];
    await settle();
    expect(grid.selectedKeys).toEqual([6]);
    await host.dispose();
  });

  it('selects every row of a server without loading them, and drops "all" when the filter changes', async () => {
    const source = new data.DataSource<Row, number>({ adapter: new ServerAdapter(50_000), loadMode: 'blocks', pageSize: 50 });
    const grid = await make({ dataSource: source });
    grid.selectAll();
    click(cell(grid, 2, 'mx:select'));
    expect(grid.selectedCount).toBe(49_999);
    expect(grid.selection.except).toEqual([3]);
    expect(grid.isSelected(source.rowAt(0)!)).toBe(true);
    expect(grid.selectedKeys).not.toContain(3);
    grid.selectRow(source.rowAt(4)!, true);
    grid.filters = { city: { value: 'Ankara' } };
    grid.settings.filterRow = true;
    await settle();
    expect(grid.selection.all).toBe(false);
    expect(grid.selectedCount).toBe(0);
    await grid.dispose();
  });

  it('writes its texts from uiLocale', async () => {
    await uiLocale.use('tr');
    const grid = await make();
    expect(headerCheck(grid).getAttribute('aria-label')).toBe('Tüm satırları seç');
    expect(cell(grid, 0, 'mx:select').querySelector('[role="checkbox"]')!.getAttribute('aria-label')).toBe('Satırı seç');
    grid.selectAll();
    await settle();
    expect(grid.element.querySelector('.mx-data-grid__selected')!.textContent).toBe('6 seçili');
    await grid.dispose();
  });
});

describe('DataGrid select all for the page (selectAllScope)', () => {
  const header = (grid: DataGrid<any>) => grid.element.querySelector('[role="columnheader"][data-field="mx:select"]') as HTMLElement;
  const state = (grid: DataGrid<any>) => headerCheck(grid).getAttribute('aria-checked');
  const page = { selection: 'multiple', selectAllScope: 'page' } as const;
  const paged = { mode: 'paged', pageSize: 3 } as const;

  it('selects every row of the filter by default, with pages and with scrolling, on a server too', async () => {
    const server = (loadMode: 'page' | 'blocks') => new data.DataSource<Row, number>({ adapter: new ServerAdapter(5000), loadMode, pageSize: 50 });
    for (const props of [paged, {}] as Partial<DataGridProps<Row>>[]) {
      const grid = await make(props, makeRows(8));
      click(header(grid));
      expect(grid.selection.all).toBe(true);
      expect(grid.selectedCount).toBe(8);
      await grid.dispose();
    }
    for (const props of [{ mode: 'paged', rows: undefined, dataSource: server('page') }, { rows: undefined, dataSource: server('blocks') }] as Partial<DataGridProps<Row>>[]) {
      const grid = await make(props);
      click(header(grid));
      expect(grid.selection.all).toBe(true);
      expect(grid.selectedCount).toBe(5000);
      await grid.dispose();
    }
  });

  it('selects the rows of the page by key and leaves the other pages alone', async () => {
    const grid = await make({ ...paged, settings: page }, makeRows(8));
    click(header(grid));
    await settle();
    expect(grid.selection).toEqual({ all: false, keys: [1, 2, 3], except: [], filter: null });
    expect(grid.selectedRows.map((r) => r.id)).toEqual([1, 2, 3]);
    expect(state(grid)).toBe('true');

    grid.page = 1;
    await settle();
    expect(state(grid)).toBe('false');
    click(cell(grid, 4, 'mx:select'));
    await settle();
    expect(state(grid)).toBe('mixed');
    click(header(grid));
    await settle();
    expect(grid.selectedKeys).toEqual([1, 2, 3, 5, 4, 6]);
    expect(state(grid)).toBe('true');
    click(header(grid));
    await settle();
    expect(grid.selectedKeys).toEqual([1, 2, 3]);
    expect(state(grid)).toBe('false');

    // The last page is short.
    grid.page = 2;
    await settle();
    cell(grid, 6, 'name').focus();
    key(cell(grid, 6, 'name'), 'a', { ctrlKey: true });
    await settle();
    expect(grid.selectedKeys).toEqual([1, 2, 3, 7, 8]);
    grid.page = 0;
    await settle();
    expect(state(grid)).toBe('true');
    await grid.dispose();
  });

  it('selects the page a server loaded, and the blocks loaded while scrolling', async () => {
    const pages = new data.DataSource<Row, number>({ adapter: new ServerAdapter(5000), loadMode: 'page', pageSize: 4 });
    const one = await make({ mode: 'paged', rows: undefined, dataSource: pages, settings: page });
    one.page = 2;
    await settle();
    click(header(one));
    await settle();
    expect(one.selection.all).toBe(false);
    expect(one.selectedKeys).toEqual([9, 10, 11, 12]);
    expect(state(one)).toBe('true');
    await one.dispose();

    const blocks = new data.DataSource<Row, number>({ adapter: new ServerAdapter(5000), loadMode: 'blocks', pageSize: 50 });
    const two = await make({ rows: undefined, dataSource: blocks, settings: page });
    let loaded = 0;
    blocks.forEachLoaded(() => loaded++);
    expect(loaded).toBeLessThan(5000);
    click(header(two));
    await settle();
    expect(two.selection.all).toBe(false);
    expect(two.selectedCount).toBe(loaded);
    expect(state(two)).toBe('true');
    // More rows come: they are not selected, so the box is mixed.
    blocks.ensureRanges([[1000, 1010]], true);
    await new Promise((done) => setTimeout(done, 100));
    await settle();
    expect(blocks.rowAt(1000)).toBeDefined();
    expect(two.selectedCount).toBe(loaded);
    expect(state(two)).toBe('mixed');
    await two.dispose();
  });

  it('takes the rows shown so far while more load by parts', async () => {
    const grid = await make({ mode: 'infinite', pageSize: 3, settings: page }, makeRows(400));
    const shown = grid.element.querySelectorAll('.mx-data-grid__body > .mx-data-grid__row:not([hidden])').length;
    click(header(grid));
    await settle();
    expect(grid.selection.all).toBe(false);
    expect(grid.selectedCount).toBeGreaterThan(0);
    expect(grid.selectedCount).toBeLessThan(400);
    expect(grid.selectedCount).toBeGreaterThanOrEqual(shown);
    expect(state(grid)).toBe('true');
    await grid.dispose();
  });

  it('leaves out new rows and the rows of a collapsed group', async () => {
    const grid = await make({ mode: 'paged', pageSize: 20, settings: { ...page, editable: true, addRows: true }, columns: columns.map((c) => (c.field === 'city' ? { ...c, groupIndex: 0 } : c)) }, makeRows(6));
    grid.collapseAll();
    await settle();
    click(header(grid));
    expect(grid.selectedCount).toBe(0);
    grid.expandAll();
    await settle();
    void grid.addRow();
    await settle();
    click(header(grid));
    await settle();
    expect([...(grid.selectedKeys as number[])].sort()).toEqual([1, 2, 3, 4, 5, 6]);
    expect(state(grid)).toBe('true');
    await grid.dispose();
  });

  it('is one change, which the app can refuse', async () => {
    const heard: unknown[][] = [];
    const asked: unknown[][] = [];
    let refuse = false;
    const grid = await make(
      {
        ...paged,
        settings: page,
        onSelectionChanging: (e) => {
          asked.push(e.selection.keys as unknown[]);
          e.cancel = refuse;
        },
        onSelectionChanged: (e) => void heard.push(e.selection.keys as unknown[]),
      },
      makeRows(8),
    );
    click(header(grid));
    expect(asked).toEqual([[1, 2, 3]]);
    expect(heard).toEqual([[1, 2, 3]]);
    refuse = true;
    click(header(grid));
    await settle();
    expect(heard).toHaveLength(1);
    expect(grid.selectedKeys).toEqual([1, 2, 3]);
    expect(state(grid)).toBe('true');
    await grid.dispose();
  });

  it('changes live, and selectAll() still means every row of the filter', async () => {
    const s = reactive({ scope: 'page' as 'all' | 'page' });
    const grid = await make({ ...paged, settings: { selection: 'multiple', selectAllScope: () => s.scope } }, makeRows(8));
    expect(headerCheck(grid).getAttribute('aria-label')).toBe('Select all rows on this page');
    grid.selectAll();
    await settle();
    expect(grid.selection.all).toBe(true);
    expect(state(grid)).toBe('true');
    // The page's rows leave "all"; the rest stay.
    click(header(grid));
    await settle();
    expect(grid.selection).toMatchObject({ all: true, except: [1, 2, 3] });
    expect(grid.selectedCount).toBe(5);
    expect(state(grid)).toBe('false');
    s.scope = 'all';
    await settle();
    expect(state(grid)).toBe('mixed');
    expect(headerCheck(grid).getAttribute('aria-label')).toBe('Select all rows');
    click(header(grid));
    expect(grid.selection).toMatchObject({ all: true, except: [] });
    await grid.dispose();
  });

  it('selects nothing from the header while selectAll is off, by Enter too', async () => {
    for (const selectAllScope of ['all', 'page'] as const) {
      const grid = await make({ settings: { selection: 'multiple', selectAll: false, selectAllScope } });
      cell(grid, 0, 'mx:select').focus();
      key(document.activeElement!, 'ArrowUp');
      await settle();
      expect(document.activeElement).toBe(header(grid));
      for (const k of ['Enter', ' ']) key(document.activeElement!, k);
      key(document.activeElement!, 'a', { ctrlKey: true });
      click(header(grid));
      expect(grid.selectedCount).toBe(0);
      grid.settings.selectAll = true;
      await settle();
      key(document.activeElement!, 'Enter');
      expect(grid.selectedCount).toBe(6);
      await grid.dispose();
    }
  });
});
