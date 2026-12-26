import type { TreeNode } from './tree-node';

/** Rows arranged as a tree: its roots, every node by its index in tree order, and the rows in that order. */
export interface TreeArrangement<T> {
  readonly roots: readonly TreeNode[];
  readonly nodes: readonly TreeNode[];
  readonly rows: readonly T[];
}

/** A node while the tree is built. */
interface Node {
  id: string;
  data: number;
  level: number;
  parent: Node | null;
  children: Node[];
  size: number;
  index: number;
}

/**
 * Arranges rows as a tree by their parent's key. Siblings keep the rows' order, so a sorted list gives sorted
 * siblings. A row whose parent is not among the rows (or is the row itself) is a root; rows that only reach each
 * other (a loop) become roots too, the loop broken where it is first met. A key met twice names its first row.
 */
export function treeNodes<T>(rows: readonly T[], idOf: (row: T) => string, parentIdOf: (row: T) => string | null): TreeArrangement<T> {
  const n = rows.length;
  const ids = rows.map(idOf);
  const byId = new Map<string, number>();
  ids.forEach((id, i) => {
    if (!byId.has(id)) byId.set(id, i);
  });
  const kids = new Map<number, number[]>();
  const tops: number[] = [];
  for (let i = 0; i < n; i++) {
    const parentId = parentIdOf(rows[i]);
    const p = parentId === null ? undefined : byId.get(parentId);
    if (p === undefined || p === i) tops.push(i);
    else {
      const list = kids.get(p);
      if (list) list.push(i);
      else kids.set(p, [i]);
    }
  }
  const roots: Node[] = [];
  const nodes: Node[] = [];
  const ordered: T[] = [];
  const seen = new Uint8Array(n);
  const open = (i: number, parent: Node | null, index: number): Node => {
    seen[i] = 1;
    const node: Node = { id: ids[i], data: ordered.length, level: parent ? parent.level + 1 : 0, parent, children: [], size: 0, index };
    ordered.push(rows[i]);
    nodes.push(node);
    return node;
  };
  // Depth first without recursion: a tree as deep as it is long stays on the heap.
  const walk = (top: number) => {
    const root = open(top, null, roots.length);
    roots.push(root);
    const stack: { node: Node; kids: number[]; next: number }[] = [{ node: root, kids: kids.get(top) ?? [], next: 0 }];
    while (stack.length) {
      const frame = stack[stack.length - 1];
      if (frame.next < frame.kids.length) {
        const c = frame.kids[frame.next++];
        if (seen[c]) continue;
        const child = open(c, frame.node, frame.node.children.length);
        frame.node.children.push(child);
        stack.push({ node: child, kids: kids.get(c) ?? [], next: 0 });
      } else {
        frame.node.size = ordered.length - frame.node.data - 1;
        stack.pop();
      }
    }
  };
  for (const top of tops) walk(top);
  for (let i = 0; i < n; i++) if (!seen[i]) walk(i);
  return { roots, nodes, rows: ordered };
}
