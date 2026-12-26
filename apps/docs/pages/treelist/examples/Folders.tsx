import { reactive } from '@motifx/core';
import { Button, TreeList, type GridColumn } from '@motifx-community/ui';

/** A file or a folder: nested rows, a folder holds its own in `children`. */
interface Item {
  id: string;
  name: string;
  kind: 'folder' | 'file';
  size?: number;
  children?: Item[];
}

const ITEMS: Item[] = [
  {
    id: 'src',
    name: 'src',
    kind: 'folder',
    children: [
      { id: 'src/app', name: 'app', kind: 'folder', children: [{ id: 'src/app/main.ts', name: 'main.ts', kind: 'file', size: 4200 }, { id: 'src/app/routes.ts', name: 'routes.ts', kind: 'file', size: 1800 }] },
      { id: 'src/index.ts', name: 'index.ts', kind: 'file', size: 640 },
    ],
  },
  { id: 'docs', name: 'docs', kind: 'folder', children: [{ id: 'docs/guide.md', name: 'guide.md', kind: 'file', size: 12800 }] },
  { id: 'package.json', name: 'package.json', kind: 'file', size: 900 },
];

const columns: GridColumn<Item>[] = [
  { field: 'name', title: 'Name', width: 260, flex: 1 },
  { field: 'kind', title: 'Kind', width: 110 },
  { field: 'size', title: 'Size', type: 'number', width: 120, format: (v) => (v == null ? '' : `${Math.round(Number(v) / 100) / 10} KB`) },
];

/** Nested rows, the open folders kept in `expandedKeys` and opened and closed from buttons. */
export default function Folders() {
  const state = reactive({ open: ['src'] as readonly unknown[] });
  let list!: TreeList<Item>;
  return (
    <div style="display: grid; gap: var(--mx-space-3)">
      <div style="display: flex; gap: var(--mx-space-2); flex-wrap: wrap">
        <Button text="Expand all" onClick={() => list.expandAll()} />
        <Button text="Collapse all" onClick={() => list.collapseAll()} />
        <Button text="Open docs only" onClick={() => (state.open = ['docs'])} />
      </div>
      <TreeList
        ref={(x: TreeList<Item>) => (list = x)}
        class="tl-folders"
        style="block-size: 18rem"
        rows={ITEMS}
        expandedKeys={() => state.open}
        onRowExpanded={() => (state.open = list.expandedKeys)}
        onRowCollapsed={() => (state.open = list.expandedKeys)}
        columns={columns}
        label="Files"
        locale="en"
      />
    </div>
  );
}
