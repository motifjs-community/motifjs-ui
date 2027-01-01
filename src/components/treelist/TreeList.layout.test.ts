import { describe, expect, it } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import type { GridColumn } from '../datagrid/grid-column';
import type { LayoutStorage } from '../datagrid/layout-storage';
import { TreeList } from './TreeList';
import type { TreeListProps } from './tree-list-props';

type Item = { id: number; parentId: number | null; name: string; hasChildren?: boolean };

const rows = (): Item[] => [
  { id: 1, parentId: null, name: 'Root A' },
  { id: 2, parentId: 1, name: 'A one' },
  { id: 4, parentId: 2, name: 'A one one' },
  { id: 3, parentId: 1, name: 'A two' },
  { id: 6, parentId: null, name: 'Root B' },
  { id: 7, parentId: 6, name: 'B one' },
];

const columns = (): GridColumn<Item>[] => [{ field: 'name', title: 'Name' }];

async function settle() {
  await settled(8);
}

/** A storage in memory, kept between the lists of one test. */
function memory(): LayoutStorage & { items: Map<string, string> } {
  const items = new Map<string, string>();
  return { items, getItem: (k) => items.get(k) ?? null, setItem: (k, v) => void items.set(k, v), removeItem: (k) => void items.delete(k) };
}

function make(props: Partial<TreeListProps<Item>> = {}) {
  const list = mount(new TreeList<Item>({ columns: columns(), rows: rows(), rowHeight: 36, locale: 'en-US', layoutKey: 'tree', ...props } as TreeListProps<Item>));
  const vp = list.element.querySelector('.mx-data-grid__viewport') as HTMLElement;
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 800 });
  (list as any).measure();
  return list;
}

const names = (list: TreeList<any>) =>
  Array.from(list.element.querySelectorAll<HTMLElement>('.mx-data-grid__body > .mx-data-grid__row:not([hidden])'))
    .sort((a, b) => Number(a.getAttribute('aria-rowindex')) - Number(b.getAttribute('aria-rowindex')))
    .map((r) => r.querySelector('[data-field="name"]')!.textContent);

describe('TreeList layout', () => {
  it('keeps the open rows, the sort and the selection, and puts them back', async () => {
    const storage = memory();
    const first = make({ layoutStorage: storage, settings: { selection: 'multiple' } });
    await settle();
    first.expandRow(1);
    first.expandRow(2);
    first.selectRow(first.getNode(4)!.row, true);
    first.selectRow(first.getNode(6)!.row, true);
    (first as any).model.setSort([{ field: 'name', dir: 'desc' }], true);
    await settle();
    expect(names(first)).toEqual(['Root B', 'Root A', 'A two', 'A one', 'A one one']);
    first.dispose();

    const second = make({ layoutStorage: storage, settings: { selection: 'multiple' } });
    await settle();
    expect(names(second)).toEqual(['Root B', 'Root A', 'A two', 'A one', 'A one one']);
    expect(second.expandedKeys).toEqual([1, 2]);
    expect(second.getSelectedRowKeys()).toEqual([6, 4]);
    second.dispose();
  });

  it('puts the kept open rows in place of expandedKeys, and tells them back', async () => {
    const storage = memory();
    const first = make({ layoutStorage: storage, autoExpandAll: true });
    await settle();
    first.collapseRow(2);
    await settle();
    first.dispose();
    const second = make({ layoutStorage: storage, expandedKeys: [6] });
    await settle();
    expect(names(second)).toEqual(['Root A', 'A one', 'A two', 'Root B', 'B one']);
    expect(second.expandedKeys).toEqual([1, 6]);
    second.dispose();
  });

  it('keeps nothing of the rows without saveLayout', async () => {
    const storage = memory();
    const list = make({ layoutStorage: storage, settings: { saveLayout: false } });
    await settle();
    list.expandRow(1);
    await settle();
    expect(storage.items.size).toBe(0);
    list.dispose();
  });

  it('tells its rows how wide they are, as the columns are resized', async () => {
    const list = make({ columns: [{ field: 'name', title: 'Name', width: 300, flex: 1 }, { field: 'id', title: 'Id', width: 100 }], settings: { rowStatus: false } });
    await settle();
    const width = () => (list.element.querySelector('.mx-data-grid__viewport') as HTMLElement).style.getPropertyValue('--_row-width');
    expect(width()).toBe('max-content');
    // Resized, the column flexes no more.
    list.columnOption('name', 'width', 360);
    await settle();
    expect(width()).toBe('460px');
    list.dispose();
  });

  it('loads the open rows of a tree read on demand, level by level', async () => {
    const below: Record<number, Item[]> = {
      1: [{ id: 2, parentId: 1, name: 'A one', hasChildren: true }],
      2: [{ id: 4, parentId: 2, name: 'A one one', hasChildren: false }],
    };
    const asked: number[] = [];
    const list = make({
      layoutKey: undefined,
      rows: [{ id: 1, parentId: null, name: 'Root A', hasChildren: true }],
      expandedKeys: [1, 2],
      loadChildren: async (row) => {
        asked.push(row.id);
        return below[row.id] ?? [];
      },
    });
    await settle();
    expect(asked).toEqual([1, 2]);
    expect(names(list)).toEqual(['Root A', 'A one', 'A one one']);
    expect(list.expandedKeys).toEqual([1, 2]);
    list.dispose();
  });
});
