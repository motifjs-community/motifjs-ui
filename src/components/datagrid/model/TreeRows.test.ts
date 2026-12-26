import { describe, expect, it } from 'vitest';
import type { TreeNode } from './tree-node';
import { treeNodes } from './tree-nodes';
import { TreeRows } from './TreeRows';

type Row = { id: string; parent: string | null };

// a
//   a1
//     a1x
//   a2
// b
//   b1
// c
const rows: Row[] = [
  { id: 'b1', parent: 'b' },
  { id: 'a', parent: null },
  { id: 'a2', parent: 'a' },
  { id: 'b', parent: null },
  { id: 'a1', parent: 'a' },
  { id: 'c', parent: null },
  { id: 'a1x', parent: 'a1' },
];

const arrange = (list: readonly Row[]) => treeNodes(list, (r) => r.id, (r) => r.parent);
const ids = (list: readonly Row[]) => list.map((r) => r.id);
const closedBy = (...closed: string[]) => (node: TreeNode) => !closed.includes(node.id);

describe('treeNodes', () => {
  it('puts each row before the rows below it, siblings in the order of the rows', () => {
    const tree = arrange(rows);
    expect(ids(tree.rows)).toEqual(['a', 'a2', 'a1', 'a1x', 'b', 'b1', 'c']);
    expect(tree.roots.map((n) => n.id)).toEqual(['a', 'b', 'c']);
    expect(tree.nodes.map((n) => n.data)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it('knows each node: level, parent, children, rows below it and its place among its siblings', () => {
    const tree = arrange(rows);
    const node = (id: string) => tree.nodes.find((n) => n.id === id)!;
    expect(node('a').level).toBe(0);
    expect(node('a1x').level).toBe(2);
    expect(node('a1x').parent?.id).toBe('a1');
    expect(node('a').children.map((n) => n.id)).toEqual(['a2', 'a1']);
    expect(node('a').size).toBe(3);
    expect(node('a1').size).toBe(1);
    expect(node('c').size).toBe(0);
    expect(node('a1').index).toBe(1);
    expect(node('c').index).toBe(2);
  });

  it('makes a row whose parent is not among the rows a root, and one that names itself', () => {
    const tree = arrange([
      { id: 'x', parent: 'gone' },
      { id: 'y', parent: 'y' },
      { id: 'z', parent: 'x' },
    ]);
    expect(tree.roots.map((n) => n.id)).toEqual(['x', 'y']);
    expect(ids(tree.rows)).toEqual(['x', 'z', 'y']);
  });

  it('breaks a loop where it is first met, and keeps every row', () => {
    const tree = arrange([
      { id: 'r', parent: null },
      { id: 'p', parent: 'q' },
      { id: 'q', parent: 'p' },
    ]);
    expect(ids(tree.rows)).toEqual(['r', 'p', 'q']);
    expect(tree.nodes[1].level).toBe(0);
    expect(tree.nodes[2].parent?.id).toBe('p');
  });

  it('names its first row by a key met twice', () => {
    const tree = arrange([
      { id: 'a', parent: null },
      { id: 'a', parent: null },
      { id: 'k', parent: 'a' },
    ]);
    expect(tree.roots[0].children.map((n) => n.id)).toEqual(['k']);
    expect(tree.rows.length).toBe(3);
  });

  it('builds a tree as deep as it is long', () => {
    const deep: Row[] = Array.from({ length: 50_000 }, (_, i) => ({ id: `n${i}`, parent: i ? `n${i - 1}` : null }));
    const tree = arrange(deep);
    expect(tree.nodes[49_999].level).toBe(49_999);
    expect(tree.roots[0].size).toBe(49_999);
  });
});

describe('TreeRows', () => {
  it('shows every row while all are open', () => {
    const tree = arrange(rows);
    const list = new TreeRows(tree.roots, tree.nodes, () => true);
    expect(list.size).toBe(7);
    expect(list.rowCount).toBe(7);
    for (let i = 0; i < 7; i++) expect(list.itemAt(i)).toEqual({ node: null, data: i, footer: false });
    expect(list.itemAt(7)).toBeNull();
    expect(list.itemAt(-1)).toBeNull();
    expect(list.rowsBetween(0, 7)).toEqual([[0, 7]]);
  });

  it('hides the rows below a closed row', () => {
    const tree = arrange(rows);
    const list = new TreeRows(tree.roots, tree.nodes, closedBy('a'));
    expect(list.size).toBe(4);
    expect(list.rowCount).toBe(7);
    expect([0, 1, 2, 3].map((i) => list.nodeAt(i)!.id)).toEqual(['a', 'b', 'b1', 'c']);
    expect(list.placeOfRow(6)).toBe(3);
    expect(list.placeOfRow(3)).toBe(-1);
    expect(list.rowsBetween(0, 3)).toEqual([
      [0, 1],
      [4, 6],
    ]);
  });

  it('shows a hidden row at the topmost closed row above it', () => {
    const tree = arrange(rows);
    // a1x (3) is below a1 (2), below a (0).
    expect(new TreeRows(tree.roots, tree.nodes, closedBy('a1')).shownPlaceOfRow(3)).toBe(2);
    expect(new TreeRows(tree.roots, tree.nodes, closedBy('a1', 'a')).shownPlaceOfRow(3)).toBe(0);
    expect(new TreeRows(tree.roots, tree.nodes, () => true).shownPlaceOfRow(3)).toBe(3);
    expect(new TreeRows(tree.roots, tree.nodes, () => true).shownPlaceOfRow(99)).toBe(-1);
  });

  it('keeps a closed row with nothing below it as one place', () => {
    const tree = arrange(rows);
    const list = new TreeRows(tree.roots, tree.nodes, closedBy('c', 'a1'));
    expect(list.size).toBe(6);
    expect(list.rowsBetween(0, 6)).toEqual([
      [0, 3],
      [4, 7],
    ]);
  });

  it('is empty without rows', () => {
    const list = new TreeRows([], [], () => true);
    expect(list.size).toBe(0);
    expect(list.itemAt(0)).toBeNull();
    expect(list.rowsBetween(0, 10)).toEqual([]);
    expect(list.placeOfRow(0)).toBe(-1);
  });
});
