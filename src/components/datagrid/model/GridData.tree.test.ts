import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { describe, expect, it } from 'vitest';
import type { DataState } from './data-state';
import { GridData } from './GridData';
import type { TreeNode } from './tree-node';

type Row = { id: number; parent: number | null; name: string };

// 1 north
//   2 ankara
//     4 cankaya
//   3 bursa
// 5 south
const make = (): Row[] => [
  { id: 4, parent: 2, name: 'cankaya' },
  { id: 1, parent: null, name: 'north' },
  { id: 3, parent: 1, name: 'bursa' },
  { id: 2, parent: 1, name: 'ankara' },
  { id: 5, parent: null, name: 'south' },
];

async function settle() {
  for (let i = 0; i < 30; i++) await Promise.resolve();
}

async function tree(options: { rows?: Row[]; tree?: boolean; loadMode?: 'all' | 'blocks' } = {}) {
  const closed = new Set<string>();
  const source = new data.DataSource<Row, number>({ adapter: new data.ArrayAdapter<Row, number>({ data: options.rows ?? make(), key: 'id' }), loadMode: options.loadMode ?? 'all', pageSize: 100 });
  const state = reactive<DataState>({ status: 'loading', version: 0, edits: 0, failedBlocks: 0 });
  const grid = new GridData<Row>({
    source,
    owned: true,
    paged: false,
    pageSize: 100,
    sort: [],
    group: [],
    remoteGrouping: 'auto',
    groupLoadPageSize: 0,
    expanded: () => true,
    footers: () => false,
    groupSummary: () => [],
    locale: () => 'en',
    saveMode: 'wait',
    validateRow: () => null,
    state,
    edited: () => {},
    tree: options.tree === false ? undefined : { parentKey: (row) => row.parent, expanded: (node: TreeNode) => !closed.has(node.id) },
  });
  await settle();
  const shown = () => Array.from({ length: grid.total }, (_, i) => grid.rowAt(i)?.name);
  const idOf = (id: number) => source.adapter.keyString(id);
  const close = (id: number) => {
    closed.add(idOf(id));
    grid.regroupView();
  };
  const open = (id: number) => {
    closed.delete(idOf(id));
    grid.regroupView();
  };
  return { grid, source, shown, close, open, idOf };
}

describe('GridData as a tree', () => {
  it('shows each row before the rows below it', async () => {
    const { grid, shown } = await tree();
    expect(grid.isTree).toBe(true);
    expect(grid.isGrouped).toBe(false);
    expect(shown()).toEqual(['north', 'bursa', 'ankara', 'cankaya', 'south']);
    expect(grid.rowCount).toBe(5);
    expect(grid.knownCount).toBe(5);
  });

  it('gives the node of a place and of a row', async () => {
    const { grid, idOf } = await tree();
    expect(grid.treeNodeAt(3)).toMatchObject({ id: idOf(4), level: 2 });
    const ankara = grid.rowAt(2)!;
    expect(grid.treeNodeOf(ankara)).toMatchObject({ id: idOf(2), level: 1, size: 1 });
    expect(grid.treeNodeOf({ id: 99, parent: null, name: 'none' })).toBeNull();
  });

  it('hides the rows below a closed row, and shows them again', async () => {
    const { grid, shown, close, open } = await tree();
    const cankaya = grid.rowAt(3)!;
    close(1);
    expect(shown()).toEqual(['north', 'south']);
    expect(grid.total).toBe(2);
    expect(grid.rowCount).toBe(5);
    expect(grid.indexOfRow(cankaya)).toBe(-1);
    expect(grid.treeView()!.shownPlaceOfRow(grid.dataIndexOf(cankaya))).toBe(0);
    open(1);
    expect(grid.indexOfRow(cankaya)).toBe(3);
  });

  it('orders the siblings by the sort', async () => {
    const { grid, source, shown } = await tree();
    grid.setSort([{ field: 'name', dir: 'desc' }]);
    await settle();
    expect(source.sort).toEqual([{ field: 'name', dir: 'desc' }]);
    expect(shown()).toEqual(['south', 'north', 'bursa', 'ankara', 'cankaya']);
  });

  it('arranges again when the rows change', async () => {
    const { grid, source, shown } = await tree();
    await source.adapter.insert({ id: 6, parent: 5, name: 'izmir' });
    await source.reload();
    await settle();
    expect(shown()).toEqual(['north', 'bursa', 'ankara', 'cankaya', 'south', 'izmir']);
  });

  it('keeps the rows as they come without a tree', async () => {
    const { grid, shown } = await tree({ tree: false });
    expect(grid.isTree).toBe(false);
    expect(grid.treeView()).toBeNull();
    expect(grid.places()).toBeNull();
    expect(shown()).toEqual(['cankaya', 'north', 'bursa', 'ankara', 'south']);
  });

  it('arranges only rows held in memory', async () => {
    const { grid } = await tree({ loadMode: 'blocks' });
    expect(grid.isTree).toBe(false);
  });
});
