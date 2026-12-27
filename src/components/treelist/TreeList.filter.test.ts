import { data } from '@motifx-community/data';
import { describe, expect, it } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import type { GridColumn } from '../datagrid/grid-column';
import { TreeList } from './TreeList';
import type { TreeListProps } from './tree-list-props';

type Item = { id: number; parentId: number | null; name: string; size: number };

const rows = (): Item[] => [
  { id: 1, parentId: null, name: 'Root A', size: 3 },
  { id: 2, parentId: 1, name: 'A one', size: 2 },
  { id: 4, parentId: 2, name: 'A target', size: 9 },
  { id: 3, parentId: 1, name: 'A two', size: 1 },
  { id: 5, parentId: null, name: 'Root B', size: 1 },
  { id: 6, parentId: 5, name: 'B target', size: 5 },
  { id: 7, parentId: 6, name: 'B below', size: 4 },
];

const columns = (): GridColumn<Item>[] => [
  { field: 'name', title: 'Name' },
  { field: 'size', title: 'Size', type: 'number' },
];

async function settle() {
  await settled(8);
}

function make(props: Partial<TreeListProps<Item>> = {}) {
  const list = mount(new TreeList<Item>({ columns: columns(), rows: rows(), rowHeight: 36, locale: 'en-US', ...props } as TreeListProps<Item>));
  const vp = list.element.querySelector('.mx-data-grid__viewport') as HTMLElement;
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 800 });
  (list as any).measure();
  return list;
}

const shownRows = (list: TreeList<any>) =>
  Array.from(list.element.querySelectorAll<HTMLElement>('.mx-data-grid__body > .mx-data-grid__row:not([hidden])')).sort((a, b) => Number(a.getAttribute('aria-rowindex')) - Number(b.getAttribute('aria-rowindex')));
const names = (list: TreeList<any>) => shownRows(list).map((r) => r.querySelector('[data-field="name"]')!.textContent);
const levels = (list: TreeList<any>) => shownRows(list).map((r) => r.getAttribute('aria-level'));

describe('TreeList sorting and filtering', () => {
  it('sorts the rows beside each other, each parent staying where it is', async () => {
    const list = make({ autoExpandAll: true });
    await settle();
    list.sort = [{ field: 'size', dir: 'desc' }];
    await settle();
    // Roots by size (3, 1), then each one's rows by size: A one (2), A two (1); B target alone.
    expect(names(list)).toEqual(['Root A', 'A one', 'A target', 'A two', 'Root B', 'B target', 'B below']);
    list.sort = [{ field: 'name', dir: 'desc' }];
    await settle();
    expect(names(list)).toEqual(['Root B', 'B target', 'B below', 'Root A', 'A two', 'A one', 'A target']);
    await list.dispose();
  });

  it('shows the rows that match with the rows above them, every row open, and the open rows before come back after', async () => {
    const list = make({ expandedKeys: [5] });
    await settle();
    expect(names(list)).toEqual(['Root A', 'Root B', 'B target']);
    list.searchByText('target');
    await settle();
    expect(names(list)).toEqual(['Root A', 'A one', 'A target', 'Root B', 'B target']);
    expect(levels(list)).toEqual(['1', '2', '3', '1', '2']);
    // A row closed while filtered stays closed until the filter changes.
    list.collapseRow(1);
    await settle();
    expect(names(list)).toEqual(['Root A', 'Root B', 'B target']);
    list.searchByText('');
    await settle();
    expect(names(list)).toEqual(['Root A', 'Root B', 'B target']);
    expect(list.expandedKeys).toEqual([5]);
    await list.dispose();
  });

  it('shows every row below a row that matches with fullBranch', async () => {
    const list = make({ filterMode: 'fullBranch' });
    await settle();
    list.filterValue = data.where('name', 'contains', 'B target');
    await settle();
    expect(names(list)).toEqual(['Root B', 'B target', 'B below']);
    await list.dispose();
  });

  it('shows the rows that match alone, as a flat list, with matchOnly; and a change of mode reads the rows again', async () => {
    const list = make({ filterMode: 'matchOnly' });
    await settle();
    list.searchByText('target');
    await settle();
    expect(names(list)).toEqual(['A target', 'B target']);
    expect(levels(list)).toEqual(['1', '1']);
    list.filterMode = 'withAncestors';
    await settle();
    expect(names(list)).toEqual(['Root A', 'A one', 'A target', 'Root B', 'B target']);
    list.searchByText('');
    await settle();
    expect(names(list)).toEqual(['Root A', 'Root B']);
    await list.dispose();
  });

  it('filters by a header filter the same way', async () => {
    const list = make({ settings: { headerFilter: true } });
    await settle();
    list.columnOption('size', 'filterValues', [9]);
    await settle();
    expect(names(list)).toEqual(['Root A', 'A one', 'A target']);
    await list.dispose();
  });
});
