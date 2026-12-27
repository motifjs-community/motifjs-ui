import { data } from '@motifx-community/data';
import { describe, expect, it } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import type { GridColumn } from '../datagrid/grid-column';
import type { GridRowReorderingEventArgs } from '../datagrid/grid-row-reordering-event-args';
import { TreeList } from './TreeList';
import type { TreeListProps } from './tree-list-props';

type Item = { id: number; parentId?: number | null; name: string; children?: Item[] };

const flat = (): Item[] => [
  { id: 1, parentId: null, name: 'Root A' },
  { id: 2, parentId: 1, name: 'A one' },
  { id: 3, parentId: 2, name: 'A one one' },
  { id: 4, parentId: null, name: 'Root B' },
  { id: 5, parentId: 4, name: 'B one' },
];

const nested = (): Item[] => [
  { id: 1, name: 'Root A', children: [{ id: 2, name: 'A one', children: [{ id: 3, name: 'A one one' }] }] },
  { id: 4, name: 'Root B' },
];

const columns = (): GridColumn<Item>[] => [{ field: 'name', title: 'Name' }];

async function settle() {
  await settled(10);
}

function make(props: Partial<TreeListProps<Item>> = {}) {
  const list = mount(new TreeList<Item>({ columns: columns(), rows: flat(), rowHeight: 36, locale: 'en-US', autoExpandAll: true, ...props } as TreeListProps<Item>));
  const vp = list.element.querySelector('.mx-data-grid__viewport') as HTMLElement;
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 800 });
  (list as any).measure();
  return list;
}

const shownRows = (list: TreeList<any>) =>
  Array.from(list.element.querySelectorAll<HTMLElement>('.mx-data-grid__body > .mx-data-grid__row:not([hidden])')).sort((a, b) => Number(a.getAttribute('aria-rowindex')) - Number(b.getAttribute('aria-rowindex')));
const names = (list: TreeList<any>) => shownRows(list).map((r) => r.querySelector('[data-field="name"]')!.textContent);
const live = (list: TreeList<any>) => list.element.querySelector('.mx-data-grid__live')?.textContent;
const key = (k: string, init: KeyboardEventInit) => document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }));
const strip = ({ cancel: _, ...e }: GridRowReorderingEventArgs<Item>) => ({ ...e, row: e.row.id });

describe('TreeList moves', () => {
  it('moves a row below another row, at a place beside the rows there, in the rows given', async () => {
    const given = flat();
    const before: unknown[] = [];
    const after: unknown[] = [];
    const list = make({ rows: given, onRowReordering: (e) => before.push(strip(e)), onRowReordered: (e) => after.push({ ...e, row: e.row.id }) });
    await settle();
    expect(await list.moveNode(3, 4, 0)).toBe(true);
    await settle();
    expect(given.find((r) => r.id === 3)!.parentId).toBe(4);
    expect(names(list)).toEqual(['Root A', 'A one', 'Root B', 'A one one', 'B one']);
    const told = { key: 3, row: 3, parentKey: 4, index: 0, fromParentKey: 2, fromIndex: 0 };
    expect(before).toEqual([told]);
    expect(after).toEqual([told]);
    expect(live(list)).toBe('Row moved to level 2, position 1 of 2');
    // The roots change places in the array itself.
    expect(await list.moveNode(4, null, 0)).toBe(true);
    await settle();
    expect(given.map((r) => r.id)).toEqual([4, 1, 2, 3, 5]);
    expect(names(list)).toEqual(['Root B', 'A one one', 'B one', 'Root A', 'A one']);
    await list.dispose();
  });

  it('keeps a row out of its own branch, where it is, and where onRowReordering says', async () => {
    const given = flat();
    let refuse = false;
    const list = make({ rows: given, onRowReordering: (e) => (e.cancel = refuse) });
    await settle();
    expect(await list.moveNode(1, 3)).toBe(false);
    expect(await list.moveNode(1, 1)).toBe(false);
    // Last among the roots already.
    expect(await list.moveNode(4, null)).toBe(false);
    refuse = true;
    expect(await list.moveNode(5, null)).toBe(false);
    await settle();
    expect(given.find((r) => r.id === 5)!.parentId).toBe(4);
    expect(names(list)).toEqual(['Root A', 'A one', 'A one one', 'Root B', 'B one']);
    await list.dispose();
  });

  it('moves nested rows from one array of children to another', async () => {
    const given = nested();
    const list = make({ rows: given });
    await settle();
    expect(await list.moveNode(3, 4)).toBe(true);
    await settle();
    expect(given[1].children!.map((r) => r.id)).toEqual([3]);
    expect(given[0].children![0].children).toEqual([]);
    expect(names(list)).toEqual(['Root A', 'A one', 'Root B', 'A one one']);
    expect(list.getNode(3)!.parentKey).toBe(4);
    await list.dispose();
  });

  it('moves the active row with the keys: up and down beside its rows, in and out', async () => {
    const given = flat();
    const list = make({ rows: given, rowDragging: { allowReordering: true } });
    await settle();
    list.focusCell(3, 'name');
    key('ArrowUp', { ctrlKey: true, shiftKey: true });
    await settle();
    expect(names(list)).toEqual(['Root B', 'B one', 'Root A', 'A one', 'A one one']);
    expect(list.focusedRowIndex).toBe(0);
    expect(live(list)).toBe('Row moved to level 1, position 1 of 2');
    // "A one" goes out beside "Root A", then back in below it.
    list.focusCell(3, 'name');
    key('ArrowLeft', { altKey: true, shiftKey: true });
    await settle();
    expect(list.getNode(2)!.level).toBe(0);
    expect(given.find((r) => r.id === 2)!.parentId).toBe(null);
    key('ArrowRight', { altKey: true, shiftKey: true });
    await settle();
    expect(list.getNode(2)!.parentKey).toBe(1);
    // The first row has no row before it to go below.
    list.focusCell(0, 'name');
    key('ArrowRight', { altKey: true, shiftKey: true });
    await settle();
    expect(live(list)).toBe('No row before it to go below');
    key('ArrowLeft', { altKey: true, shiftKey: true });
    await settle();
    expect(live(list)).toBe('The row is at the top level already');
    await list.dispose();
  });

  it('moveRow moves a row beside the row at the place', async () => {
    const given = flat();
    const list = make({ rows: given, rowDragging: { allowReordering: true } });
    await settle();
    // "B one" (4) up to where "A one one" (2) is: below "A one", before it.
    expect(await list.moveRow(4, 2)).toBe(true);
    await settle();
    expect(names(list)).toEqual(['Root A', 'A one', 'B one', 'A one one', 'Root B']);
    expect(list.getNode(5)!.parentKey).toBe(2);
    await list.dispose();
  });

  it('writes the parent key to a source read on demand, the rows below the parent loaded first', async () => {
    const server = new data.ArrayAdapter<Item, number>({ data: flat(), key: 'id' });
    const list = make({ rows: undefined, autoExpandAll: false, dataSource: new data.DataSource<Item, number>({ adapter: server }) });
    await settle();
    expect(names(list)).toEqual(['Root A', 'Root B']);
    expect(await list.moveNode(4, 1)).toBe(true);
    await settle();
    expect(server.rows.find((r) => r.id === 4)!.parentId).toBe(1);
    expect(names(list)).toEqual(['Root A', 'A one', 'Root B']);
    expect(list.getNode(4)!.level).toBe(1);
    await list.dispose();
  });
});
