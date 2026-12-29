import { reactive } from '@motifx/core';
import { describe, expect, it } from 'vitest';
import { mount, settled } from '../../../tests/helpers';
import type { GridColumn } from '../datagrid/grid-column';
import { TreeList } from './TreeList';
import type { TreeListProps } from './tree-list-props';

type Item = { id: number; parentId?: number | null; name: string; size: number; children?: Item[] };

const flat = (): Item[] => [
  { id: 1, parentId: null, name: 'Root A', size: 10 },
  { id: 2, parentId: 1, name: 'A one', size: 20 },
  { id: 3, parentId: 1, name: 'A two', size: 30 },
  { id: 4, parentId: 2, name: 'A one one', size: 40 },
  { id: 5, parentId: null, name: 'Root B', size: 50 },
];

const nested = (): Item[] => [
  {
    id: 1,
    name: 'Root A',
    size: 10,
    children: [
      { id: 2, name: 'A one', size: 20, children: [{ id: 4, name: 'A one one', size: 40 }] },
      { id: 3, name: 'A two', size: 30 },
    ],
  },
  { id: 5, name: 'Root B', size: 50 },
];

const columns = (): GridColumn<Item>[] => [
  { field: 'name', title: 'Name' },
  { field: 'size', title: 'Size', type: 'number' },
];

async function settle() {
  await settled(6);
}

function make(props: Partial<TreeListProps<Item>> = {}) {
  const list = mount(new TreeList<Item>({ columns: columns(), rows: flat(), rowHeight: 36, locale: 'en-US', ...props } as TreeListProps<Item>));
  const vp = list.element.querySelector('.mx-data-grid__viewport') as HTMLElement;
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 800 });
  (list as any).measure();
  return list;
}

const shownRows = (list: TreeList<any>) =>
  Array.from(list.element.querySelectorAll<HTMLElement>('.mx-data-grid__body > .mx-data-grid__row:not([hidden])')).sort((a, b) => Number(a.getAttribute('aria-rowindex')) - Number(b.getAttribute('aria-rowindex')));
const names = (list: TreeList<any>) => shownRows(list).map((r) => r.querySelector('[data-field="name"]')!.textContent);
const rowOf = (list: TreeList<any>, name: string) => shownRows(list).find((r) => r.querySelector('[data-field="name"]')!.textContent === name)!;
const key = (el: Element, k: string) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));

describe('TreeList', () => {
  it('shows the roots of flat rows, and the rows below a row while it is open', async () => {
    const list = make();
    await settle();
    expect(list.element.classList.contains('mx-tree-list')).toBe(true);
    expect(list.element.querySelector('[role="treegrid"]')).not.toBeNull();
    expect(names(list)).toEqual(['Root A', 'Root B']);
    expect(list.expandRow(1)).toBe(true);
    await settle();
    expect(names(list)).toEqual(['Root A', 'A one', 'A two', 'Root B']);
    list.expandRow(2);
    await settle();
    expect(names(list)).toEqual(['Root A', 'A one', 'A one one', 'A two', 'Root B']);
    // A row with nothing below it does not open.
    expect(list.expandRow(4)).toBe(false);
    expect(list.isRowExpanded(4)).toBe(false);
    list.collapseRow(1);
    await settle();
    expect(names(list)).toEqual(['Root A', 'Root B']);
    // Opened again, the row below it is open as it was.
    list.expandRow(1);
    await settle();
    expect(names(list)).toEqual(['Root A', 'A one', 'A one one', 'A two', 'Root B']);
    await list.dispose();
  });

  it('reads nested rows from children', async () => {
    const list = make({ rows: nested(), autoExpandAll: true });
    await settle();
    expect(names(list)).toEqual(['Root A', 'A one', 'A one one', 'A two', 'Root B']);
    const node = list.getNode(4)!;
    expect(node.level).toBe(2);
    expect(node.parentKey).toBe(2);
    expect(node.hasChildren).toBe(false);
    expect(list.getNode(1)!.childKeys).toEqual([2, 3]);
    expect(list.getNode(99)).toBeNull();
    list.collapseAll();
    await settle();
    expect(names(list)).toEqual(['Root A', 'Root B']);
    list.expandAll();
    await settle();
    expect(names(list)).toHaveLength(5);
    await list.dispose();
  });

  it('reads nested rows from childrenField, a name or a function, also when the rows carry a parentId', async () => {
    const people = () => [
      { id: 1, parentId: null, name: 'Ada', size: 1, team: [{ id: 2, parentId: 1, name: 'Bob', size: 2, team: [{ id: 3, parentId: 2, name: 'Cy', size: 3 }] }] },
      { id: 4, parentId: null, name: 'Dee', size: 4, team: [] },
    ];
    for (const childrenField of ['team', (row: any) => row.team] as const) {
      const list = make({ rows: people() as never, childrenField, autoExpandAll: true });
      await settle();
      expect(names(list)).toEqual(['Ada', 'Bob', 'Cy', 'Dee']);
      expect(list.getNode(3)).toMatchObject({ level: 2, parentKey: 2 });
      expect(rowOf(list, 'Dee').hasAttribute('aria-expanded')).toBe(false);
      await list.dispose();
    }
    // A moved row goes into the children of its new parent, under the same name.
    const rows = people();
    const list = make({ rows: rows as never, childrenField: 'team' });
    await settle();
    await list.moveNode(4, 3);
    await settle();
    expect(rows).toHaveLength(1);
    expect((rows[0].team[0] as any).team[0].team.map((r: { id: number }) => r.id)).toEqual([4]);
    await list.dispose();
  });

  it('takes the parent from parentField, with rootValue for the roots', async () => {
    const rows = [
      { id: 1, boss: 0, name: 'Root A', size: 1 },
      { id: 2, boss: 1, name: 'A one', size: 2 },
    ] as unknown as Item[];
    const list = make({ rows, parentField: 'boss' as any, rootValue: 0, autoExpandAll: true });
    await settle();
    expect(names(list)).toEqual(['Root A', 'A one']);
    expect(list.getNode(2)!.parentKey).toBe(1);
    expect(list.getNode(1)!.parentKey).toBeNull();
    await list.dispose();
  });

  it('writes the tree to the rows for assistive technology, and draws the arrow in the tree column', async () => {
    const list = make({ expandedKeys: [1] });
    await settle();
    const a = rowOf(list, 'Root A');
    expect(a.getAttribute('aria-level')).toBe('1');
    expect(a.getAttribute('aria-expanded')).toBe('true');
    expect(a.getAttribute('aria-setsize')).toBe('2');
    expect(a.getAttribute('aria-posinset')).toBe('1');
    const two = rowOf(list, 'A two');
    expect(two.getAttribute('aria-level')).toBe('2');
    expect(two.getAttribute('aria-posinset')).toBe('2');
    expect(two.hasAttribute('aria-expanded')).toBe(false);
    expect(rowOf(list, 'A one').getAttribute('aria-expanded')).toBe('false');
    // The arrow sits in the name cell; a row with nothing below it keeps its room.
    expect(a.querySelector('[data-field="name"] .mx-data-grid__tree-toggle')).not.toBeNull();
    expect(a.querySelector('[data-field="size"] .mx-data-grid__tree')).toBeNull();
    expect(two.querySelector('.mx-data-grid__tree-toggle')!.hasAttribute('data-leaf')).toBe(true);
    await list.dispose();
  });

  it('opens and closes a row by its arrow, telling it before and after', async () => {
    const told: string[] = [];
    const list = make({
      onRowExpanding: (e) => {
        told.push(`expanding ${e.kind} ${String(e.key)}`);
        if (e.key === 5) e.cancel = true;
      },
      onRowExpanded: (e) => told.push(`expanded ${e.kind} ${String(e.key)}`),
      onRowCollapsed: (e) => told.push(`collapsed ${e.kind} ${String(e.key)}`),
    });
    await settle();
    rowOf(list, 'Root A').querySelector<HTMLElement>('.mx-data-grid__tree-toggle')!.click();
    await settle();
    expect(names(list)).toEqual(['Root A', 'A one', 'A two', 'Root B']);
    rowOf(list, 'Root A').querySelector<HTMLElement>('.mx-data-grid__tree-toggle')!.click();
    await settle();
    expect(names(list)).toEqual(['Root A', 'Root B']);
    expect(told).toEqual(['expanding node 1', 'expanded node 1', 'collapsed node 1']);
    await list.dispose();
  });

  it('opens, closes and moves with the arrow keys in the tree column', async () => {
    const list = make();
    await settle();
    list.focusCell(0, 'name');
    const cell = () => document.activeElement as HTMLElement;
    key(cell(), 'ArrowRight');
    await settle();
    expect(list.isRowExpanded(1)).toBe(true);
    expect(list.focusedRowIndex).toBe(0);
    // Open: Right goes to the first row below it.
    key(cell(), 'ArrowRight');
    await settle();
    expect(list.focusedRowIndex).toBe(1);
    // A closed row: Left goes to the row above it.
    key(cell(), 'ArrowLeft');
    await settle();
    expect(list.focusedRowIndex).toBe(0);
    key(cell(), 'ArrowLeft');
    await settle();
    expect(list.isRowExpanded(1)).toBe(false);
    // `*` opens the row and every row beside it.
    key(cell(), '*');
    await settle();
    expect(list.expandedKeys).toEqual([1]);
    // In another column the arrows move as on any cell.
    list.focusCell(0, 'size');
    key(cell(), 'ArrowLeft');
    expect(list.activeField).toBe('name');
    expect(list.isRowExpanded(1)).toBe(true);
    await list.dispose();
  });

  it('keeps expandedKeys in step both ways', async () => {
    const state = reactive({ keys: [1] as readonly unknown[] });
    const list = make({ expandedKeys: () => state.keys });
    await settle();
    expect(names(list)).toEqual(['Root A', 'A one', 'A two', 'Root B']);
    list.expandRow(2);
    await settle();
    expect(list.expandedKeys).toEqual([1, 2]);
    state.keys = [];
    await settle();
    expect(names(list)).toEqual(['Root A', 'Root B']);
    list.expandedKeys = [1];
    await settle();
    expect(names(list)).toEqual(['Root A', 'A one', 'A two', 'Root B']);
    await list.dispose();
  });

  it('does not group', async () => {
    const list = make({ columns: [{ field: 'name', title: 'Name', groupIndex: 0 } as any, { field: 'size', title: 'Size' }] });
    await settle();
    expect(list.element.querySelector('.mx-data-grid__group-row')).toBeNull();
    expect(names(list)).toEqual(['Root A', 'Root B']);
    await list.dispose();
  });

  it('counts every row in the bar, or with rowCountMode only those that show', async () => {
    const list = make();
    await settle();
    const count = () => list.element.querySelector('.mx-data-grid__count')!.textContent;
    expect(count()).toBe('5 records');
    list.settings.rowCountMode = 'shown';
    await settle();
    expect(count()).toBe('2 records');
    list.expandRow(1);
    await settle();
    expect(count()).toBe('4 records');
    list.settings.rowCountMode = 'all';
    await settle();
    expect(count()).toBe('5 records');
    await list.dispose();
  });
});
