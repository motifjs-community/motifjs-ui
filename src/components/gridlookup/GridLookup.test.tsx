import { reactive, type Component } from '@motifx/core';
import { data } from '@motifx-community/data';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import { DataGrid } from '../datagrid/DataGrid';
import type { GridColumnItem } from '../datagrid/grid-column-item';
import { GridLookup } from './GridLookup';
import type { GridLookupProps } from './grid-lookup-props';

type Customer = { id: number; name: string; city: string; since: string };

const CITIES = ['Ankara', 'Bursa', 'İzmir'];
const makeRows = (n: number): Customer[] =>
  Array.from({ length: n }, (_, i) => ({ id: i + 1, name: `Customer ${i + 1}`, city: CITIES[i % 3], since: `2026-01-${String((i % 28) + 1).padStart(2, '0')}` }));

const columns: GridColumnItem<Customer>[] = [
  { field: 'name', title: 'Name' },
  { field: 'city', title: 'City' },
  { field: 'since', title: 'Since', type: 'date' },
];

/** A pretend server: every load is recorded. */
class ServerAdapter extends data.ArrayAdapter<Customer, number> {
  readonly requests: data.LoadOptions[] = [];
  protected override loadRows(options: data.LoadOptions): Promise<data.LoadResult<Customer>> {
    this.requests.push(options);
    return super.loadRows(options);
  }
}

const mounted: { dispose(): unknown }[] = [];
afterEach(async () => {
  for (const c of mounted.splice(0)) await c.dispose();
});

const settle = () => settled(6);

function server(n = 200, options: Partial<data.DataSourceOptions<Customer, number>> = {}) {
  const adapter = new ServerAdapter({ data: makeRows(n), key: 'id' });
  return { adapter, source: new data.DataSource<Customer, number>({ adapter, loadMode: 'blocks', pageSize: 50, ...options }) };
}

async function make(props: Partial<GridLookupProps<Customer, number>>) {
  const field = mount(new GridLookup<Customer, number>({ label: '&Customer', textField: 'name', valueField: 'id', columns, settings: { filterDelay: 0 }, ...props } as GridLookupProps<Customer, number>));
  mounted.push(field);
  await settle();
  return field;
}

const display = (field: GridLookup<any, any>) => field.element.querySelector('.mx-drop-down__display') as HTMLElement;
const text = (field: GridLookup<any, any>) => field.element.querySelector('.mx-drop-down__value')!.textContent;
const key = (el: Element, name: string, init: KeyboardEventInit = {}) => {
  const e = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, composed: true, ...init });
  el.dispatchEvent(e);
  return e;
};

/** Opens it and gives the grid a height, as a browser would. */
async function open(field: GridLookup<any, any>, how: () => unknown = () => field.open()) {
  how();
  const vp = field.grid!.element.querySelector('.mx-data-grid__viewport') as HTMLElement;
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 360 });
  field.grid!.measure();
  await settle();
  return field.grid!;
}

/** The shown rows in reading order. */
const rows = (grid: DataGrid<any>) =>
  [...grid.element.querySelectorAll<HTMLElement>('.mx-data-grid__body > .mx-data-grid__row:not([hidden])')].sort((a, b) => Number(a.getAttribute('aria-rowindex')) - Number(b.getAttribute('aria-rowindex')));
const cell = (grid: DataGrid<any>, name: string) => rows(grid).flatMap((r) => [...r.querySelectorAll<HTMLElement>('.mx-data-grid__cell')]).find((c) => c.textContent === name)!;
const filterBox = (grid: DataGrid<any>, field: string) => grid.element.querySelector(`.mx-data-grid__filter-cell[data-field="${field}"] input`) as HTMLInputElement;

describe('GridLookup', () => {
  it('shows the text of a value on no loaded page, with one request by key and no load of the source', async () => {
    const { adapter, source } = server();
    const field = await make({ dataSource: source, value: 150 });
    expect(text(field)).toBe('Customer 150');
    expect(adapter.requests).toHaveLength(1);
    expect(source.status).toBe('idle');
    expect(field.grid).toBeNull();
  });

  it('marks a key the source does not have, as DropDown does', async () => {
    const field = await make({ dataSource: server().source, value: 9999 });
    expect(text(field)).toBe('9999');
    expect(field.element.querySelector('.mx-drop-down__text')!.hasAttribute('data-missing')).toBe(true);
  });

  it('chooses a row with a click: the value, the model, the text, and the popup closes', async () => {
    const order = reactive({ customer: null as number | null });
    const changed = vi.fn();
    const { source } = server();
    const host = mount((<div><GridLookup<Customer, number> label="Customer" dataSource={source} textField="name" valueField="id" columns={columns} x-model={() => order.customer} onValueChanged={changed} /></div>) as unknown as Component);
    mounted.push(host);
    await settle();
    const field = host.controls.items[0] as GridLookup<Customer, number>;
    const grid = await open(field);
    expect(field.opened).toBe(true);
    cell(grid, 'Customer 3').click();
    await settle();
    expect(order.customer).toBe(3);
    expect(text(field)).toBe('Customer 3');
    expect(field.opened).toBe(false);
    expect(changed).toHaveBeenCalledTimes(1);
    expect(changed.mock.calls[0][0]).toMatchObject({ value: 3, previousValue: null, byUser: true });
  });

  it('opens with what is typed on the field in the first filter box, and filters with it', async () => {
    const field = await make({ dataSource: server().source });
    display(field).focus();
    const grid = await open(field, () => {
      expect(key(display(field), '1').defaultPrevented).toBe(true);
      // The grid is not laid out yet: the next key waits with the first.
      key(display(field), '9');
    });
    expect(filterBox(grid, 'name').value).toBe('19');
    expect(document.activeElement).toBe(filterBox(grid, 'name'));
    await settle();
    expect(rows(grid)[0].textContent).toContain('Customer 19');
  });

  it('moves with the keys: Enter and Space choose the active row, Escape closes at once from a filter box', async () => {
    const field = await make({ dataSource: server().source });
    display(field).focus();
    const grid = await open(field, () => key(display(field), 'ArrowDown'));
    expect(document.activeElement).toBe(filterBox(grid, 'name'));
    key(filterBox(grid, 'name'), 'ArrowDown');
    key(document.activeElement!, 'ArrowDown');
    key(document.activeElement!, 'Enter');
    await settle();
    expect(field.value).toBe(2);
    expect(document.activeElement).toBe(display(field));

    await open(field);
    key(filterBox(grid, 'name'), 'ArrowDown');
    key(document.activeElement!, ' ');
    await settle();
    expect(field.value).toBe(1);

    await open(field);
    const outside = vi.fn();
    document.addEventListener('keydown', outside);
    key(filterBox(grid, 'name'), 'Escape');
    document.removeEventListener('keydown', outside);
    expect(field.opened).toBe(false);
    expect(outside).not.toHaveBeenCalled();
    expect(field.value).toBe(1);
    expect(document.activeElement).toBe(display(field));
  });

  it('leaves Escape to a popup open inside: that one closes, this one stays', async () => {
    const field = await make({ dataSource: server().source });
    const grid = await open(field);
    const condition = grid.element.querySelector('.mx-data-grid__filter-cell[data-field="name"] .mx-data-grid__condition') as HTMLElement;
    condition.click();
    await settle();
    key(document.activeElement!, 'Escape');
    await settle();
    expect(field.opened).toBe(true);
    key(filterBox(grid, 'name'), 'Escape');
    expect(field.opened).toBe(false);
  });

  it('keeps its filters and sort to itself, and takes none another grid added to the source', async () => {
    const { source } = server(200, { filter: data.where('city', '=', 'Bursa') });
    const other = mount(new DataGrid<Customer>({ dataSource: source, columns, settings: { filterRow: true, filterDelay: 0 } }));
    mounted.push(other);
    await settle();
    expect(other.focusFilter('name', '5')).toBe(true);
    await settle();
    const narrowed = JSON.stringify(source.filter);
    expect(narrowed).toContain('contains');

    const field = await make({ dataSource: source });
    const grid = await open(field);
    // The source's own filter stays; the other grid's does not come along.
    expect(grid.filter).toEqual({ field: 'city', op: '=', value: 'Bursa' });
    expect(rows(grid)[0].textContent).toContain('Customer 2');
    grid.focusFilter('name', '8');
    await settle();
    expect(JSON.stringify(grid.filter)).toContain('"8"');
    expect(JSON.stringify(source.filter)).toBe(narrowed);
    expect(source.sort).toEqual([]);
  });

  it('clears the filters each time it opens', async () => {
    const field = await make({ dataSource: server().source });
    const grid = await open(field, () => field.open('19'));
    await settle();
    expect(grid.filter).not.toBeNull();
    field.close();
    await open(field);
    expect(grid.filter).toBeNull();
    expect(filterBox(grid, 'name').value).toBe('');
  });

  it('follows the params and the filter the source is given later', async () => {
    const { source } = server();
    const field = await make({ dataSource: source });
    await open(field);
    field.close();
    await source.setFilter(data.where('city', '=', 'İzmir'));
    const grid = await open(field);
    expect(rows(grid)[0].textContent).toContain('Customer 3');
  });

  it('takes rows from memory, and shows them after a refresh', async () => {
    const items = makeRows(5);
    const field = await make({ items, value: 2 });
    expect(text(field)).toBe('Customer 2');
    const grid = await open(field);
    expect(rows(grid)).toHaveLength(5);
    expect(grid.selectedKeys).toEqual([2]);
    field.close();
    items.push({ id: 6, name: 'Customer 6', city: 'Ankara', since: '2026-02-01' });
    items[1].name = 'Renamed';
    field.refresh();
    await settle();
    expect(text(field)).toBe('Renamed');
    await open(field);
    expect(rows(grid)).toHaveLength(6);
    cell(grid, 'Customer 6').click();
    await settle();
    expect(field.value).toBe(6);
  });

  it('marks the row of the value, also after the value changes from code', async () => {
    const field = await make({ dataSource: server().source, value: 2 });
    const grid = await open(field);
    expect(grid.selectedKeys).toEqual([2]);
    field.value = 4;
    await settle();
    expect(grid.selectedKeys).toEqual([4]);
    field.clear();
    await settle();
    expect(grid.selectedKeys).toEqual([]);
  });

  it('never edits, whatever its columns say, and keeps the settings given', async () => {
    const field = await make({ dataSource: server().source, columns: [{ field: 'name', title: 'Name', editable: true }], settings: { filterRow: false, headerFilter: true, selection: 'multiple' } });
    const grid = await open(field);
    expect(grid.settings.headerFilter).toBe(true);
    expect(grid.settings.filterRow).toBe(false);
    expect(grid.settings.selection).toBe('single');
    expect(grid.element.contains(document.activeElement)).toBe(true);
    key(document.activeElement!, 'F2');
    await settle();
    expect(grid.element.querySelector('.mx-data-grid__editor')).toBeNull();
  });

  it('shows the columns given later the next time it opens', async () => {
    const field = await make({ dataSource: server().source });
    const first = await open(field);
    field.close();
    field.columns = [{ field: 'city', title: 'City' }];
    const second = await open(field);
    expect(second).not.toBe(first);
    expect(second.element.querySelector('[role=columnheader][data-field="city"]')).not.toBeNull();
    expect(second.element.querySelector('[role=columnheader][data-field="name"]')).toBeNull();
  });

  it('stays closed while it is disabled or read-only', async () => {
    const field = await make({ dataSource: server().source, readOnly: true });
    expect(field.open()).toBe(false);
    field.readOnly = false;
    field.enabled = false;
    expect(field.open()).toBe(false);
    expect(field.grid).toBeNull();
  });

  it('is a combobox that opens a named dialog', async () => {
    const field = await make({ dataSource: server().source });
    expect(display(field).getAttribute('aria-haspopup')).toBe('dialog');
    await open(field);
    const popup = document.getElementById(display(field).getAttribute('aria-controls')!)!;
    expect(popup.getAttribute('role')).toBe('dialog');
    expect(popup.getAttribute('aria-label')).toBe('Customer');
    expect(display(field).getAttribute('aria-expanded')).toBe('true');
  });

  it('gives the popup the size of popupWidth and popupHeight, as values or functions, and its own again without', async () => {
    const s = reactive({ width: '700px' });
    const field = await make({ dataSource: server().source, popupWidth: () => s.width, popupHeight: '50vh' });
    const size = () => ['--_wanted-width', '--_wanted-height'].map((name) => field.element.style.getPropertyValue(name));
    expect(size()).toEqual(['700px', '50vh']);
    s.width = '40rem';
    await settle();
    field.popupHeight = '300px';
    expect(size()).toEqual(['40rem', '300px']);
    field.popupWidth = '';
    field.popupHeight = undefined as never;
    expect(size()).toEqual(['', '']);
  });

  it('empties with the clear button, and with Escape on the closed field', async () => {
    const field = await make({ dataSource: server().source, value: 2, clearButton: true });
    (field.element.querySelector('.mx-drop-down__clear') as HTMLElement).click();
    expect(field.value).toBeNull();
    expect(field.opened).toBe(false);
    field.value = 3;
    key(display(field), 'Escape');
    expect(field.value).toBeNull();
  });
});
