import { describe, expect, it } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import type { GridColumn } from '../datagrid/grid-column';
import { TreeList } from './TreeList';
import type { TreeListProps } from './tree-list-props';

type Item = { id: number; parentId: number | null; name: string };

const rows = (): Item[] => [
  { id: 1, parentId: null, name: 'Root A' },
  { id: 2, parentId: 1, name: 'A one' },
  { id: 4, parentId: 2, name: 'A one one' },
  { id: 5, parentId: 2, name: 'A one two' },
  { id: 3, parentId: 1, name: 'A two' },
  { id: 6, parentId: null, name: 'Root B' },
];

const columns = (): GridColumn<Item>[] => [{ field: 'name', title: 'Name' }];

async function settle() {
  await settled(8);
}

function make(props: Partial<TreeListProps<Item>> = {}) {
  const list = mount(
    new TreeList<Item>({ columns: columns(), rows: rows(), rowHeight: 36, locale: 'en-US', autoExpandAll: true, recursiveSelection: true, settings: { selection: 'multiple' }, ...props } as TreeListProps<Item>),
  );
  const vp = list.element.querySelector('.mx-data-grid__viewport') as HTMLElement;
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 800 });
  (list as any).measure();
  return list;
}

const rowOf = (list: TreeList<any>, name: string) =>
  Array.from(list.element.querySelectorAll<HTMLElement>('.mx-data-grid__body > .mx-data-grid__row:not([hidden])')).find((r) => r.querySelector('[data-field="name"]')!.textContent === name)!;
const checkOf = (list: TreeList<any>, name: string) => rowOf(list, name).querySelector<HTMLElement>('.mx-data-grid__check')!;
const sorted = (keys: unknown[]) => [...keys].sort((a, b) => Number(a) - Number(b));

describe('TreeList recursive selection', () => {
  it('selects the rows below a row, and a row while every row below it is selected', async () => {
    const list = make();
    await settle();
    list.selectRow(rows()[1], true);
    await settle();
    expect(sorted(list.selectedKeys)).toEqual([2, 4, 5]);
    expect(checkOf(list, 'A one one').getAttribute('aria-checked')).toBe('true');
    // Root A has A two not selected: mixed.
    expect(checkOf(list, 'Root A').getAttribute('aria-checked')).toBe('mixed');
    list.selectRow(rows()[4], true);
    await settle();
    expect(sorted(list.selectedKeys)).toEqual([1, 2, 3, 4, 5]);
    expect(checkOf(list, 'Root A').getAttribute('aria-checked')).toBe('true');
    // Taking one out takes out the rows above it.
    list.deselectRow(rows()[2]);
    await settle();
    expect(sorted(list.selectedKeys)).toEqual([3, 5]);
    expect(checkOf(list, 'Root A').getAttribute('aria-checked')).toBe('mixed');
    expect(checkOf(list, 'A one').getAttribute('aria-checked')).toBe('mixed');
    await list.dispose();
  });

  it('spreads from the check box, and from keys given', async () => {
    const list = make();
    await settle();
    checkOf(list, 'Root A').click();
    await settle();
    expect(sorted(list.selectedKeys)).toEqual([1, 2, 3, 4, 5]);
    list.selectedKeys = [2];
    await settle();
    expect(sorted(list.selectedKeys)).toEqual([2, 4, 5]);
    await list.dispose();
  });

  it('gives the selected keys all, as leaves, or as the tops of the branches', async () => {
    const list = make();
    await settle();
    list.selectedKeys = [2, 6];
    await settle();
    expect(sorted(list.getSelectedRowKeys())).toEqual([2, 4, 5, 6]);
    expect(sorted(list.getSelectedRowKeys('leavesOnly'))).toEqual([4, 5, 6]);
    expect(sorted(list.getSelectedRowKeys('excludeRecursive'))).toEqual([2, 6]);
    list.selectAll();
    await settle();
    expect(list.getSelectedRowKeys('excludeRecursive')).toEqual([1, 6]);
    await list.dispose();
  });

  it('selects rows one by one without recursiveSelection', async () => {
    const list = make({ recursiveSelection: false });
    await settle();
    list.selectRow(rows()[1], true);
    await settle();
    expect(list.selectedKeys).toEqual([2]);
    expect(checkOf(list, 'Root A').getAttribute('aria-checked')).toBe('false');
    await list.dispose();
  });
});
