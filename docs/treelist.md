# TreeList

> TreeList · @motifx-community/ui 0.1.0-beta.35

A table whose rows make a tree. Every row has the columns of a DataGrid, and the rows below a row show while it is open. Editing, selection, filters, search, export and virtual scrolling work as in a DataGrid.

## Import

```tsx
import { TreeList } from '@motifx-community/ui';
```

## Flat rows: an organization chart

Flat rows name their parent's key in `parentField` (`parentId` by default). A row whose parent is not among the rows is a root. `autoExpandAll` opens every row at the start. Saved edits go into the given rows.

```tsx
/** A person on the staff: flat rows that name their manager. */
export interface Person {
  id: number;
  managerId: number | null;
  name: string;
  title: string;
  department: string;
  hired: Date;
}

export const STAFF: Person[] = [
  { id: 1, managerId: null, name: 'Selin Aydın', title: 'Chief executive', department: 'Board', hired: new Date(2012, 2, 1) },
  { id: 2, managerId: 1, name: 'Mert Kaya', title: 'Head of sales', department: 'Sales', hired: new Date(2014, 5, 16) },
  { id: 3, managerId: 2, name: 'Deniz Şahin', title: 'Account manager', department: 'Sales', hired: new Date(2018, 0, 8) },
  { id: 4, managerId: 2, name: 'Ece Yıldız', title: 'Account manager', department: 'Sales', hired: new Date(2019, 8, 2) },
  { id: 5, managerId: 1, name: 'Can Demir', title: 'Head of engineering', department: 'Engineering', hired: new Date(2013, 10, 4) },
  { id: 6, managerId: 5, name: 'Zeynep Arslan', title: 'Web lead', department: 'Engineering', hired: new Date(2016, 3, 11) },
  { id: 7, managerId: 6, name: 'Burak Çelik', title: 'Developer', department: 'Engineering', hired: new Date(2020, 1, 24) },
  { id: 8, managerId: 6, name: 'Elif Koç', title: 'Developer', department: 'Engineering', hired: new Date(2021, 6, 5) },
  { id: 9, managerId: 5, name: 'Emre Öztürk', title: 'Mobile lead', department: 'Engineering', hired: new Date(2017, 9, 30) },
  { id: 10, managerId: 9, name: 'Ayşe Polat', title: 'Developer', department: 'Engineering', hired: new Date(2022, 4, 17) },
  { id: 11, managerId: 1, name: 'Kerem Aksoy', title: 'Head of finance', department: 'Finance', hired: new Date(2015, 7, 3) },
  { id: 12, managerId: 11, name: 'Naz Erdem', title: 'Accountant', department: 'Finance', hired: new Date(2019, 11, 9) },
];
```

## Nested rows: folders

Nested rows hold the rows below them in `childrenField` (`children` by default). `expandedKeys` sets the open rows, and `onRowExpanded` and `onRowCollapsed` report the rows the user opens and closes. `expandAll()` and `collapseAll()` open and close every row.

```tsx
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
```

## Sorting and filtering

Sorting puts the rows beside each other in order, each parent staying where it is. The search, the filter row, the header filter and the filter builder work as in a DataGrid. `filterMode` says how the rows that match show: `withAncestors` (the default) with the rows above them, `fullBranch` also with every row below a row that matches, `matchOnly` alone, as a flat list. While filtered every row shows open; the open rows before come back when the filter goes.

Rows that load on demand are filtered as they are loaded: rows still to load are not searched.

```tsx
/** A person on the staff: flat rows that name their manager. */
export interface Person {
  id: number;
  managerId: number | null;
  name: string;
  title: string;
  department: string;
  hired: Date;
}

export const STAFF: Person[] = [
  { id: 1, managerId: null, name: 'Selin Aydın', title: 'Chief executive', department: 'Board', hired: new Date(2012, 2, 1) },
  { id: 2, managerId: 1, name: 'Mert Kaya', title: 'Head of sales', department: 'Sales', hired: new Date(2014, 5, 16) },
  { id: 3, managerId: 2, name: 'Deniz Şahin', title: 'Account manager', department: 'Sales', hired: new Date(2018, 0, 8) },
  { id: 4, managerId: 2, name: 'Ece Yıldız', title: 'Account manager', department: 'Sales', hired: new Date(2019, 8, 2) },
  { id: 5, managerId: 1, name: 'Can Demir', title: 'Head of engineering', department: 'Engineering', hired: new Date(2013, 10, 4) },
  { id: 6, managerId: 5, name: 'Zeynep Arslan', title: 'Web lead', department: 'Engineering', hired: new Date(2016, 3, 11) },
  { id: 7, managerId: 6, name: 'Burak Çelik', title: 'Developer', department: 'Engineering', hired: new Date(2020, 1, 24) },
  { id: 8, managerId: 6, name: 'Elif Koç', title: 'Developer', department: 'Engineering', hired: new Date(2021, 6, 5) },
  { id: 9, managerId: 5, name: 'Emre Öztürk', title: 'Mobile lead', department: 'Engineering', hired: new Date(2017, 9, 30) },
  { id: 10, managerId: 9, name: 'Ayşe Polat', title: 'Developer', department: 'Engineering', hired: new Date(2022, 4, 17) },
  { id: 11, managerId: 1, name: 'Kerem Aksoy', title: 'Head of finance', department: 'Finance', hired: new Date(2015, 7, 3) },
  { id: 12, managerId: 11, name: 'Naz Erdem', title: 'Accountant', department: 'Finance', hired: new Date(2019, 11, 9) },
];
```

## Selecting branches

With `selection: 'multiple'` and `recursiveSelection`, selecting a row selects every row below it, and a row is selected while every row below it is. A row with only some of them selected shows a mixed check box. `getSelectedRowKeys()` gives every selected key, `leavesOnly` those with no rows below them, and `excludeRecursive` the tops of the selected branches.

```tsx
/** A person on the staff: flat rows that name their manager. */
export interface Person {
  id: number;
  managerId: number | null;
  name: string;
  title: string;
  department: string;
  hired: Date;
}

export const STAFF: Person[] = [
  { id: 1, managerId: null, name: 'Selin Aydın', title: 'Chief executive', department: 'Board', hired: new Date(2012, 2, 1) },
  { id: 2, managerId: 1, name: 'Mert Kaya', title: 'Head of sales', department: 'Sales', hired: new Date(2014, 5, 16) },
  { id: 3, managerId: 2, name: 'Deniz Şahin', title: 'Account manager', department: 'Sales', hired: new Date(2018, 0, 8) },
  { id: 4, managerId: 2, name: 'Ece Yıldız', title: 'Account manager', department: 'Sales', hired: new Date(2019, 8, 2) },
  { id: 5, managerId: 1, name: 'Can Demir', title: 'Head of engineering', department: 'Engineering', hired: new Date(2013, 10, 4) },
  { id: 6, managerId: 5, name: 'Zeynep Arslan', title: 'Web lead', department: 'Engineering', hired: new Date(2016, 3, 11) },
  { id: 7, managerId: 6, name: 'Burak Çelik', title: 'Developer', department: 'Engineering', hired: new Date(2020, 1, 24) },
  { id: 8, managerId: 6, name: 'Elif Koç', title: 'Developer', department: 'Engineering', hired: new Date(2021, 6, 5) },
  { id: 9, managerId: 5, name: 'Emre Öztürk', title: 'Mobile lead', department: 'Engineering', hired: new Date(2017, 9, 30) },
  { id: 10, managerId: 9, name: 'Ayşe Polat', title: 'Developer', department: 'Engineering', hired: new Date(2022, 4, 17) },
  { id: 11, managerId: 1, name: 'Kerem Aksoy', title: 'Head of finance', department: 'Finance', hired: new Date(2015, 7, 3) },
  { id: 12, managerId: 11, name: 'Naz Erdem', title: 'Accountant', department: 'Finance', hired: new Date(2019, 11, 9) },
];
```

## Editing the tree

The `addChild` action and `addChildRow(parentKey)` add a new row below a row, its `parentField` written; once saved it shows in its place below the row. A new parent key moves a row and the rows below it. Deleting a row deletes the rows below it too; with `deleteMode: 'restrict'` a row with rows below it is not deleted, and its delete action is off.

```tsx
/** A person on the staff: flat rows that name their manager. */
export interface Person {
  id: number;
  managerId: number | null;
  name: string;
  title: string;
  department: string;
  hired: Date;
}

export const STAFF: Person[] = [
  { id: 1, managerId: null, name: 'Selin Aydın', title: 'Chief executive', department: 'Board', hired: new Date(2012, 2, 1) },
  { id: 2, managerId: 1, name: 'Mert Kaya', title: 'Head of sales', department: 'Sales', hired: new Date(2014, 5, 16) },
  { id: 3, managerId: 2, name: 'Deniz Şahin', title: 'Account manager', department: 'Sales', hired: new Date(2018, 0, 8) },
  { id: 4, managerId: 2, name: 'Ece Yıldız', title: 'Account manager', department: 'Sales', hired: new Date(2019, 8, 2) },
  { id: 5, managerId: 1, name: 'Can Demir', title: 'Head of engineering', department: 'Engineering', hired: new Date(2013, 10, 4) },
  { id: 6, managerId: 5, name: 'Zeynep Arslan', title: 'Web lead', department: 'Engineering', hired: new Date(2016, 3, 11) },
  { id: 7, managerId: 6, name: 'Burak Çelik', title: 'Developer', department: 'Engineering', hired: new Date(2020, 1, 24) },
  { id: 8, managerId: 6, name: 'Elif Koç', title: 'Developer', department: 'Engineering', hired: new Date(2021, 6, 5) },
  { id: 9, managerId: 5, name: 'Emre Öztürk', title: 'Mobile lead', department: 'Engineering', hired: new Date(2017, 9, 30) },
  { id: 10, managerId: 9, name: 'Ayşe Polat', title: 'Developer', department: 'Engineering', hired: new Date(2022, 4, 17) },
  { id: 11, managerId: 1, name: 'Kerem Aksoy', title: 'Head of finance', department: 'Finance', hired: new Date(2015, 7, 3) },
  { id: 12, managerId: 11, name: 'Naz Erdem', title: 'Accountant', department: 'Finance', hired: new Date(2019, 11, 9) },
];
```

## Moving rows

With `rowDragging`, a row dragged by its handle goes beside other rows (`allowReordering`), or onto a row, as the last row below it (`allowDropInsideItem`). A line shows where it lands between rows, and the row it goes onto is marked; a row does not go into its own branch. The list moves the row in the data: the parent key of flat rows, the `children` arrays of nested rows, or the source. `onRowReordering` can keep it where it is (here the chief executive stays at the top), and `onRowReordered` follows.

With the keys, Ctrl+Shift+Up and Down move the row among the rows beside it, Alt+Shift+Right moves it below the row before it, and Alt+Shift+Left moves it out beside its parent. Each move is announced. While the rows are sorted, a row keeps its place in the order; only its parent changes.

```tsx
/** A person on the staff: flat rows that name their manager. */
export interface Person {
  id: number;
  managerId: number | null;
  name: string;
  title: string;
  department: string;
  hired: Date;
}

export const STAFF: Person[] = [
  { id: 1, managerId: null, name: 'Selin Aydın', title: 'Chief executive', department: 'Board', hired: new Date(2012, 2, 1) },
  { id: 2, managerId: 1, name: 'Mert Kaya', title: 'Head of sales', department: 'Sales', hired: new Date(2014, 5, 16) },
  { id: 3, managerId: 2, name: 'Deniz Şahin', title: 'Account manager', department: 'Sales', hired: new Date(2018, 0, 8) },
  { id: 4, managerId: 2, name: 'Ece Yıldız', title: 'Account manager', department: 'Sales', hired: new Date(2019, 8, 2) },
  { id: 5, managerId: 1, name: 'Can Demir', title: 'Head of engineering', department: 'Engineering', hired: new Date(2013, 10, 4) },
  { id: 6, managerId: 5, name: 'Zeynep Arslan', title: 'Web lead', department: 'Engineering', hired: new Date(2016, 3, 11) },
  { id: 7, managerId: 6, name: 'Burak Çelik', title: 'Developer', department: 'Engineering', hired: new Date(2020, 1, 24) },
  { id: 8, managerId: 6, name: 'Elif Koç', title: 'Developer', department: 'Engineering', hired: new Date(2021, 6, 5) },
  { id: 9, managerId: 5, name: 'Emre Öztürk', title: 'Mobile lead', department: 'Engineering', hired: new Date(2017, 9, 30) },
  { id: 10, managerId: 9, name: 'Ayşe Polat', title: 'Developer', department: 'Engineering', hired: new Date(2022, 4, 17) },
  { id: 11, managerId: 1, name: 'Kerem Aksoy', title: 'Head of finance', department: 'Finance', hired: new Date(2015, 7, 3) },
  { id: 12, managerId: 11, name: 'Naz Erdem', title: 'Accountant', department: 'Finance', hired: new Date(2019, 11, 9) },
];
```

## Summaries of branches

`nodeSummary` shows, in a column of every row with rows below it, a summary of those rows: `sum` (the default), `count`, `min`, `max`, `avg`, or `custom` with `calculate(rows, row)`. It takes the place of the row's own value, and the cell is read only. `leavesOnly` counts only the rows with nothing below them, as the task count here does. Only the rows the list holds count: those the filter leaves, and on demand those that have loaded; `valueField` reads a value a server worked out from a field of the row instead. Edits count as soon as they are made. The totals row (`summary`) works as in a DataGrid.

```tsx
import type { GridColumn } from '@motifx-community/ui';

/** A task of a project, by the work it is part of (`parentId`); the costs are on the tasks at the bottom. */
export interface Task {
  id: number;
  parentId: number | null;
  name: string;
  owner: string;
  hours: number | null;
  cost: number | null;
}

export const BUDGET: Task[] = [
  { id: 1, parentId: null, name: 'Website relaunch', owner: '', hours: null, cost: null },
  { id: 2, parentId: 1, name: 'Design', owner: '', hours: null, cost: null },
  { id: 3, parentId: 2, name: 'Research', owner: 'Mira Hale', hours: 24, cost: 1800 },
  { id: 4, parentId: 2, name: 'Wireframes', owner: 'Mira Hale', hours: 40, cost: 3000 },
  { id: 5, parentId: 2, name: 'Visual design', owner: 'Tomas Reed', hours: 56, cost: 4480 },
  { id: 6, parentId: 1, name: 'Build', owner: '', hours: null, cost: null },
  { id: 7, parentId: 6, name: 'Pages', owner: 'Ada Kerr', hours: 80, cost: 6400 },
  { id: 8, parentId: 6, name: 'Search', owner: 'Ada Kerr', hours: 32, cost: 2560 },
  { id: 9, parentId: 6, name: 'Content import', owner: 'Leo Brandt', hours: 16, cost: 1120 },
  { id: 10, parentId: 1, name: 'Launch', owner: 'Tomas Reed', hours: 12, cost: 960 },
  { id: 11, parentId: null, name: 'Support desk', owner: '', hours: null, cost: null },
  { id: 12, parentId: 11, name: 'Training', owner: 'Leo Brandt', hours: 20, cost: 1400 },
  { id: 13, parentId: 11, name: 'Help articles', owner: '', hours: null, cost: null },
  { id: 14, parentId: 13, name: 'Writing', owner: 'Mira Hale', hours: 30, cost: 2250 },
  { id: 15, parentId: 13, name: 'Review', owner: 'Ada Kerr', hours: 6, cost: 480 },
];

export const columns: GridColumn<Task>[] = [
  { field: 'name', title: 'Task', width: 190, flex: 1 },
  { field: 'owner', title: 'Owner', width: 130 },
  { field: 'hours', title: 'Hours', type: 'number', width: 80 },
  { field: 'cost', title: 'Cost', type: 'number', width: 110, format: { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } },
];
```

## Export and saved layout

Excel and PDF take the rows in tree order. In Excel each row has its level as its outline level, so the branches fold, and the text of the tree column is indented by level; in PDF it is indented by `treeIndent` per level. The rows below closed rows are left out unless `collapsedRows` is `true`. Summaries of branches are written as numbers where they read as the column's values.

With `layoutKey`, the open rows and the selection are saved with the columns, the sort, the filters and the search, and come back when the list is created again: open and close rows here, then reload the page.

```tsx
import type { GridColumn } from '@motifx-community/ui';

/** A task of a project, by the work it is part of (`parentId`); the costs are on the tasks at the bottom. */
export interface Task {
  id: number;
  parentId: number | null;
  name: string;
  owner: string;
  hours: number | null;
  cost: number | null;
}

export const BUDGET: Task[] = [
  { id: 1, parentId: null, name: 'Website relaunch', owner: '', hours: null, cost: null },
  { id: 2, parentId: 1, name: 'Design', owner: '', hours: null, cost: null },
  { id: 3, parentId: 2, name: 'Research', owner: 'Mira Hale', hours: 24, cost: 1800 },
  { id: 4, parentId: 2, name: 'Wireframes', owner: 'Mira Hale', hours: 40, cost: 3000 },
  { id: 5, parentId: 2, name: 'Visual design', owner: 'Tomas Reed', hours: 56, cost: 4480 },
  { id: 6, parentId: 1, name: 'Build', owner: '', hours: null, cost: null },
  { id: 7, parentId: 6, name: 'Pages', owner: 'Ada Kerr', hours: 80, cost: 6400 },
  { id: 8, parentId: 6, name: 'Search', owner: 'Ada Kerr', hours: 32, cost: 2560 },
  { id: 9, parentId: 6, name: 'Content import', owner: 'Leo Brandt', hours: 16, cost: 1120 },
  { id: 10, parentId: 1, name: 'Launch', owner: 'Tomas Reed', hours: 12, cost: 960 },
  { id: 11, parentId: null, name: 'Support desk', owner: '', hours: null, cost: null },
  { id: 12, parentId: 11, name: 'Training', owner: 'Leo Brandt', hours: 20, cost: 1400 },
  { id: 13, parentId: 11, name: 'Help articles', owner: '', hours: null, cost: null },
  { id: 14, parentId: 13, name: 'Writing', owner: 'Mira Hale', hours: 30, cost: 2250 },
  { id: 15, parentId: 13, name: 'Review', owner: 'Ada Kerr', hours: 6, cost: 480 },
];

export const columns: GridColumn<Task>[] = [
  { field: 'name', title: 'Task', width: 190, flex: 1 },
  { field: 'owner', title: 'Owner', width: 130 },
  { field: 'hours', title: 'Hours', type: 'number', width: 80 },
  { field: 'cost', title: 'Cost', type: 'number', width: 110, format: { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } },
];
```

## Loading on demand

`loadChildren` loads the rows below a row the first time it opens. The row shows busy meanwhile. If loading fails, the row is marked, `onDataErrorOccurred` comes, and opening it again tries again (“Shared” fails once in this example). `hasChildren: false` marks a row with nothing below it; a folder that does not say keeps its arrow until it opens empty.

```tsx
import { TreeList, type GridColumn } from '@motifx-community/ui';

/** A file or a folder whose contents load when it first opens. */
interface Entry {
  id: string;
  name: string;
  size?: number;
  /** `false` for a file; folders do not say, so they keep their arrow until they open empty. */
  hasChildren?: boolean;
}

const DISK: Entry[] = [
  { id: 'documents', name: 'Documents' },
  { id: 'shared', name: 'Shared' },
  { id: 'empty', name: 'Empty folder' },
  { id: 'notes.txt', name: 'notes.txt', size: 2_400, hasChildren: false },
];

const CONTENTS: Record<string, Entry[]> = {
  documents: [
    { id: 'documents/reports', name: 'Reports' },
    { id: 'documents/plan.pdf', name: 'plan.pdf', size: 320_000, hasChildren: false },
  ],
  'documents/reports': [{ id: 'documents/reports/q1.xlsx', name: 'q1.xlsx', size: 48_000, hasChildren: false }],
  shared: [{ id: 'shared/team.xlsx', name: 'team.xlsx', size: 96_000, hasChildren: false }],
  empty: [],
};

const columns: GridColumn<Entry>[] = [
  { field: 'name', title: 'Name', width: 260, flex: 1 },
  { field: 'size', title: 'Size', type: 'number', width: 120, format: (v) => (v == null ? '' : `${Math.round(Number(v) / 100) / 10} KB`) },
];

let sharedFailed = false;

/** Contents that arrive after a moment; "Shared" fails once, and opening it again tries again. */
function loadChildren(row: Entry): Promise<Entry[]> {
  return new Promise((resolve, reject) =>
    setTimeout(() => {
      if (row.id === 'shared' && !sharedFailed) {
        sharedFailed = true;
        reject(new Error('The share is not reachable.'));
      } else resolve(CONTENTS[row.id] ?? []);
    }, 600),
  );
}

/** Rows that load below a row the first time it opens. */
export default function LoadChildren() {
  return <TreeList class="tl-lazy" style="block-size: 18rem" rows={DISK} loadChildren={loadChildren} columns={columns} label="Disk" locale="en" />;
}
```

A `dataSource` whose `loadMode` is not `all` is read on demand: the roots first (`parentField` blank, or `rootValue`), then the rows whose `parentField` is a row's key, the first time it opens. This server holds 10,010 rows and answers after 400 ms. `reloadRows()` drops what loaded and reads it again: the roots, then the rows below the open rows. Rows that are open already (`expandedKeys`, `autoExpandAll`, a saved layout) load their rows below once they show, level by level.

```tsx
import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Button, Stack, TreeList, type GridColumn } from '@motifx-community/ui';
import { SlowAdapter } from '../../../shared/slow-adapter';

interface Place {
  id: number;
  parentId: number | null;
  name: string;
  kind: 'Region' | 'City' | 'Store';
  sales: number;
  hasChildren: boolean;
}

/** 10 regions of 10 cities of 99 stores: 10,010 rows on the "server". */
function makePlaces(): Place[] {
  const rows: Place[] = [];
  let id = 0;
  for (let r = 1; r <= 10; r++) {
    const region = ++id;
    rows.push({ id: region, parentId: null, name: `Region ${r}`, kind: 'Region', sales: 0, hasChildren: true });
    for (let c = 1; c <= 10; c++) {
      const city = ++id;
      rows.push({ id: city, parentId: region, name: `City ${r}.${c}`, kind: 'City', sales: 0, hasChildren: true });
      for (let s = 1; s <= 99; s++) rows.push({ id: ++id, parentId: city, name: `Store ${r}.${c}.${s}`, kind: 'Store', sales: ((id * 7919) % 90_000) + 10_000, hasChildren: false });
    }
  }
  return rows;
}

const columns: GridColumn<Place>[] = [
  { field: 'name', title: 'Name', width: 240, flex: 1 },
  { field: 'kind', title: 'Kind', width: 110 },
  { field: 'sales', title: 'Sales', type: 'number', width: 140, format: (v) => (v ? `$${Number(v).toLocaleString('en-US')}` : '') },
];

/** A source read on demand: the regions first, then the rows below a row the first time it opens. */
export default function ServerTree() {
  const s = reactive({ loads: 0 });
  const server = new SlowAdapter<Place, number>({ data: makePlaces(), key: 'id' }, 400);
  server.onLoading(() => s.loads++);
  const places = new data.DataSource<Place, number>({ adapter: server });
  let list: TreeList<Place> | null = null;
  return (
    <>
      <TreeList ref={(x: TreeList<Place>) => (list = x)} class="tl-server" style="block-size: 26rem" dataSource={places} columns={columns} label="Places" locale="en" />
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Load again" variant="outline" onclick={() => list?.reloadRows()} />
        <output class="tl-server-loads">{() => `${s.loads} loads`}</output>
      </Stack>
    </>
  );
}
```

## Large trees

Only the rows on screen are drawn, however many rows are open. This example has 11,100 rows, all open, and 111,000 at a press; search them from the box. Give the list a height so that it scrolls inside.

```tsx
import { createSignal } from '@motifx/core';
import { Button, TreeList, type GridColumn } from '@motifx-community/ui';

interface Unit {
  id: number;
  parentId: number | null;
  name: string;
  budget: number;
}

/** Departments of 10 teams of 10 people: 111 rows each. */
function makeUnits(departments: number): Unit[] {
  const rows: Unit[] = [];
  let id = 0;
  for (let d = 1; d <= departments; d++) {
    const dept = ++id;
    rows.push({ id: dept, parentId: null, name: `Department ${d}`, budget: 1_000_000 });
    for (let t = 1; t <= 10; t++) {
      const team = ++id;
      rows.push({ id: team, parentId: dept, name: `Team ${d}.${t}`, budget: 100_000 });
      for (let p = 1; p <= 10; p++) rows.push({ id: ++id, parentId: team, name: `Person ${d}.${t}.${p}`, budget: 10_000 });
    }
  }
  return rows;
}

const columns: GridColumn<Unit>[] = [
  { field: 'name', title: 'Name', width: 260, flex: 1 },
  { field: 'id', title: 'No', type: 'number', width: 100 },
  { field: 'budget', title: 'Budget', type: 'number', width: 140, format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } },
];

/** Every row open: only the rows on screen are drawn. A signal holds the rows, so the array is not watched row by row. */
export default function LargeTree() {
  const rows = createSignal(makeUnits(100));
  let list!: TreeList<Unit>;
  return (
    <div style="display: grid; gap: var(--mx-space-3)">
      <div style="display: flex; gap: var(--mx-space-2); flex-wrap: wrap">
        <Button text="Expand all" onClick={() => list.expandAll()} />
        <Button text="Collapse all" onClick={() => list.collapseAll()} />
        <Button class="tl-large-more" text="111,000 rows" onClick={() => (rows.value = makeUnits(1000))} />
      </div>
      <TreeList ref={(x: TreeList<Unit>) => (list = x)} class="tl-large" style="block-size: 26rem" rows={() => rows.value} autoExpandAll settings={{ searchPanel: true }} columns={columns} label="Units" locale="en" />
    </div>
  );
}
```

## Keys and reference

[Keyboard and accessibility](treelist-keyboard.md) lists the keys, what assistive technology is told, the strings and right to left. [API reference](treelist-api.md) lists the props, methods, events and types, the style hooks and the tokens.

## Feedback

Loading issues…

## Example files

`OrgChart.tsx`

```tsx
import { TreeList, type GridColumn } from '@motifx-community/ui';
import { STAFF, type Person } from './staff';

const columns: GridColumn<Person>[] = [
  { field: 'name', title: 'Name', width: 240, flex: 1 },
  { field: 'title', title: 'Title', width: 180 },
  { field: 'department', title: 'Department', width: 140 },
  { field: 'hired', title: 'Hired', type: 'date', width: 130 },
];

/** Flat rows that name their manager, every row open, cells edited in place. */
export default function OrgChart() {
  return (
    <TreeList
      class="tl-org"
      style="block-size: 26rem"
      rows={STAFF}
      parentField="managerId"
      autoExpandAll
      columns={columns}
      label="Staff"
      locale="en"
      settings={{ editable: true }}
    />
  );
}
```

`staff.ts`

```tsx
/** A person on the staff: flat rows that name their manager. */
export interface Person {
  id: number;
  managerId: number | null;
  name: string;
  title: string;
  department: string;
  hired: Date;
}

export const STAFF: Person[] = [
  { id: 1, managerId: null, name: 'Selin Aydın', title: 'Chief executive', department: 'Board', hired: new Date(2012, 2, 1) },
  { id: 2, managerId: 1, name: 'Mert Kaya', title: 'Head of sales', department: 'Sales', hired: new Date(2014, 5, 16) },
  { id: 3, managerId: 2, name: 'Deniz Şahin', title: 'Account manager', department: 'Sales', hired: new Date(2018, 0, 8) },
  { id: 4, managerId: 2, name: 'Ece Yıldız', title: 'Account manager', department: 'Sales', hired: new Date(2019, 8, 2) },
  { id: 5, managerId: 1, name: 'Can Demir', title: 'Head of engineering', department: 'Engineering', hired: new Date(2013, 10, 4) },
  { id: 6, managerId: 5, name: 'Zeynep Arslan', title: 'Web lead', department: 'Engineering', hired: new Date(2016, 3, 11) },
  { id: 7, managerId: 6, name: 'Burak Çelik', title: 'Developer', department: 'Engineering', hired: new Date(2020, 1, 24) },
  { id: 8, managerId: 6, name: 'Elif Koç', title: 'Developer', department: 'Engineering', hired: new Date(2021, 6, 5) },
  { id: 9, managerId: 5, name: 'Emre Öztürk', title: 'Mobile lead', department: 'Engineering', hired: new Date(2017, 9, 30) },
  { id: 10, managerId: 9, name: 'Ayşe Polat', title: 'Developer', department: 'Engineering', hired: new Date(2022, 4, 17) },
  { id: 11, managerId: 1, name: 'Kerem Aksoy', title: 'Head of finance', department: 'Finance', hired: new Date(2015, 7, 3) },
  { id: 12, managerId: 11, name: 'Naz Erdem', title: 'Accountant', department: 'Finance', hired: new Date(2019, 11, 9) },
];
```

`Filtering.tsx`

```tsx
import { reactive } from '@motifx/core';
import { ButtonGroup, TreeList, type GridColumn, type TreeListFilterMode } from '@motifx-community/ui';
import { STAFF, type Person } from './staff';

const columns: GridColumn<Person>[] = [
  { field: 'name', title: 'Name', width: 240, flex: 1 },
  { field: 'title', title: 'Title', width: 180 },
  { field: 'department', title: 'Department', width: 150 },
  { field: 'hired', title: 'Hired', type: 'date', width: 130 },
];

/** The search, the filter row and the header filter, with the three ways filtered rows show. */
export default function Filtering() {
  const s = reactive({ mode: 'withAncestors' as TreeListFilterMode });
  return (
    <div style="display: grid; gap: var(--mx-space-3)">
      <ButtonGroup
        label="Filter mode"
        size="sm"
        selection="single"
        items={[
          { value: 'withAncestors', text: 'With ancestors' },
          { value: 'fullBranch', text: 'Full branch' },
          { value: 'matchOnly', text: 'Matches only' },
        ]}
        value={() => s.mode}
        onValueChanged={(e: { value: unknown }) => (s.mode = (e.value as TreeListFilterMode) ?? 'withAncestors')}
      />
      <TreeList
        class="tl-filter"
        style="block-size: 26rem"
        rows={STAFF}
        parentField="managerId"
        columns={columns}
        label="Staff, filtered"
        locale="en"
        filterMode={() => s.mode}
        searchText="lead"
        settings={{ searchPanel: true, filterRow: true, headerFilter: true }}
      />
    </div>
  );
}
```

`SelectBranches.tsx`

```tsx
import { reactive } from '@motifx/core';
import { TreeList, type GridColumn } from '@motifx-community/ui';
import { STAFF, type Person } from './staff';

const columns: GridColumn<Person>[] = [
  { field: 'name', title: 'Name', width: 240, flex: 1 },
  { field: 'title', title: 'Title', width: 180 },
  { field: 'department', title: 'Department', width: 150 },
];

/** Selecting a row selects its branch; the keys read three ways. */
export default function SelectBranches() {
  const s = reactive({ all: [] as unknown[], leaves: [] as unknown[], tops: [] as unknown[] });
  let list!: TreeList<Person>;
  const read = () => {
    s.all = list.getSelectedRowKeys();
    s.leaves = list.getSelectedRowKeys('leavesOnly');
    s.tops = list.getSelectedRowKeys('excludeRecursive');
  };
  return (
    <div style="display: grid; gap: var(--mx-space-3)">
      <TreeList
        ref={(x: TreeList<Person>) => (list = x)}
        class="tl-select"
        style="block-size: 26rem"
        rows={STAFF}
        parentField="managerId"
        autoExpandAll
        recursiveSelection
        columns={columns}
        label="Staff to select"
        locale="en"
        settings={{ selection: 'multiple' }}
        onSelectionChanged={read}
      />
      <output class="tl-select-all">{() => `All: ${s.all.join(', ') || 'none'}`}</output>
      <output class="tl-select-leaves">{() => `Leaves only: ${s.leaves.join(', ') || 'none'}`}</output>
      <output class="tl-select-tops">{() => `Tops of the branches: ${s.tops.join(', ') || 'none'}`}</output>
    </div>
  );
}
```

`EditTree.tsx`

```tsx
import { reactive } from '@motifx/core';
import { ButtonGroup, TreeList, type GridColumn, type TreeListDeleteMode } from '@motifx-community/ui';
import { STAFF, type Person } from './staff';

const columns: GridColumn<Person>[] = [
  { field: 'name', title: 'Name', width: 180, flex: 1 },
  { field: 'title', title: 'Title', width: 130 },
  { field: 'managerId', title: 'Manager ID', type: 'number', width: 120 },
];

/** Rows added below a row, deleted with their branch or refused, and moved by a new parent key. */
export default function EditTree() {
  // A copy: the other examples show the staff as given.
  const staff = STAFF.map((p) => ({ ...p }));
  let next = staff.length + 1;
  const s = reactive({ mode: 'cascade' as TreeListDeleteMode });
  return (
    <div style="display: grid; gap: var(--mx-space-3)">
      <ButtonGroup
        label="Delete mode"
        size="sm"
        selection="single"
        items={[
          { value: 'cascade', text: 'Cascade' },
          { value: 'restrict', text: 'Restrict' },
        ]}
        value={() => s.mode}
        onValueChanged={(e: { value: unknown }) => (s.mode = (e.value as TreeListDeleteMode) ?? 'cascade')}
      />
      <TreeList
        class="tl-edit"
        style="block-size: 26rem"
        rows={staff}
        parentField="managerId"
        autoExpandAll
        columns={columns}
        label="Staff to edit"
        locale="en"
        deleteMode={() => s.mode}
        newRow={{ create: () => ({ id: next++, name: 'New person', title: '', department: '', hired: new Date() }) }}
        actions={['addChild', 'edit', 'remove']}
        settings={{ editable: true }}
      />
    </div>
  );
}
```

`DragTree.tsx`

```tsx
import { reactive } from '@motifx/core';
import { TreeList, type GridColumn, type GridRowReorderedEventArgs } from '@motifx-community/ui';
import { STAFF, type Person } from './staff';

const columns: GridColumn<Person>[] = [
  { field: 'name', title: 'Name', width: 220, flex: 1 },
  { field: 'title', title: 'Title', width: 170 },
  { field: 'managerId', title: 'Manager ID', type: 'number', width: 120 },
];

/** Rows dragged beside other rows or onto a row, or moved with the keys; the list moves them in the data. */
export default function DragTree() {
  // A copy: the other examples show the staff as given.
  const staff = STAFF.map((p) => ({ ...p }));
  const s = reactive({ note: 'Drag a row by its handle, or use Ctrl+Shift+Up / Down and Alt+Shift+Right / Left.' });
  const told = (e: GridRowReorderedEventArgs<Person>) => {
    const parent = staff.find((p) => p.id === e.parentKey);
    s.note = `${e.row.name} moved ${parent ? `below ${parent.name}` : 'to the top'}, place ${e.index + 1}.`;
  };
  return (
    <div style="display: grid; gap: var(--mx-space-3)">
      <TreeList
        class="tl-drag"
        style="block-size: 26rem"
        rows={staff}
        parentField="managerId"
        autoExpandAll
        columns={columns}
        label="Staff to move"
        locale="en"
        settings={{ sortable: false }}
        rowDragging={{ allowReordering: true, allowDropInsideItem: true }}
        onRowReordering={(e) => {
          // The chief executive stays at the top.
          if (e.row.id === 1 && e.parentKey !== null) e.cancel = true;
        }}
        onRowReordered={told}
      />
      <output class="tl-drag-note">{() => s.note}</output>
    </div>
  );
}
```

`BudgetTree.tsx`

```tsx
import { TreeList, type GridSummary, type TreeListNodeSummaryItem } from '@motifx-community/ui';
import { BUDGET, columns, type Task } from './budget';

/** Each row with rows below it shows their hours, cost and number of tasks; the totals row counts the whole project. */
export default function BudgetTree() {
  // A copy: an edit here does not reach the other examples.
  const tasks = BUDGET.map((t) => ({ ...t }));
  const nodeSummary: TreeListNodeSummaryItem<Task>[] = [
    { column: 'hours' },
    { column: 'cost' },
    { column: 'owner', summaryType: 'count', leavesOnly: true, displayFormat: '{0} tasks' },
  ];
  const summary: GridSummary<Task> = {
    totalItems: [
      { column: 'hours', summaryType: 'sum' },
      { column: 'cost', summaryType: 'sum' },
    ],
  };
  return (
    <TreeList
      class="tl-budget"
      style="block-size: 30rem"
      rows={tasks}
      autoExpandAll
      columns={columns}
      label="Project budget"
      locale="en"
      nodeSummary={nodeSummary}
      summary={summary}
      settings={{ editable: true, editMode: 'cell' }}
    />
  );
}
```

`budget.ts`

```tsx
import type { GridColumn } from '@motifx-community/ui';

/** A task of a project, by the work it is part of (`parentId`); the costs are on the tasks at the bottom. */
export interface Task {
  id: number;
  parentId: number | null;
  name: string;
  owner: string;
  hours: number | null;
  cost: number | null;
}

export const BUDGET: Task[] = [
  { id: 1, parentId: null, name: 'Website relaunch', owner: '', hours: null, cost: null },
  { id: 2, parentId: 1, name: 'Design', owner: '', hours: null, cost: null },
  { id: 3, parentId: 2, name: 'Research', owner: 'Mira Hale', hours: 24, cost: 1800 },
  { id: 4, parentId: 2, name: 'Wireframes', owner: 'Mira Hale', hours: 40, cost: 3000 },
  { id: 5, parentId: 2, name: 'Visual design', owner: 'Tomas Reed', hours: 56, cost: 4480 },
  { id: 6, parentId: 1, name: 'Build', owner: '', hours: null, cost: null },
  { id: 7, parentId: 6, name: 'Pages', owner: 'Ada Kerr', hours: 80, cost: 6400 },
  { id: 8, parentId: 6, name: 'Search', owner: 'Ada Kerr', hours: 32, cost: 2560 },
  { id: 9, parentId: 6, name: 'Content import', owner: 'Leo Brandt', hours: 16, cost: 1120 },
  { id: 10, parentId: 1, name: 'Launch', owner: 'Tomas Reed', hours: 12, cost: 960 },
  { id: 11, parentId: null, name: 'Support desk', owner: '', hours: null, cost: null },
  { id: 12, parentId: 11, name: 'Training', owner: 'Leo Brandt', hours: 20, cost: 1400 },
  { id: 13, parentId: 11, name: 'Help articles', owner: '', hours: null, cost: null },
  { id: 14, parentId: 13, name: 'Writing', owner: 'Mira Hale', hours: 30, cost: 2250 },
  { id: 15, parentId: 13, name: 'Review', owner: 'Ada Kerr', hours: 6, cost: 480 },
];

export const columns: GridColumn<Task>[] = [
  { field: 'name', title: 'Task', width: 190, flex: 1 },
  { field: 'owner', title: 'Owner', width: 130 },
  { field: 'hours', title: 'Hours', type: 'number', width: 80 },
  { field: 'cost', title: 'Cost', type: 'number', width: 110, format: { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } },
];
```

`ExportTree.tsx`

```tsx
import { reactive } from '@motifx/core';
import { CheckBox, TreeList, type GridExportingEventArgs } from '@motifx-community/ui';
import { exportDataGrid as toExcel } from '@motifx-community/ui/excel';
import { exportDataGrid as toPdf } from '@motifx-community/ui/pdf';
import { BUDGET, columns } from './budget';

/** Saves a file through a link the browser downloads. */
function saveFile(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * The toolbar's export menu writes the tree to Excel (its levels fold) and PDF, with the closed rows or without them.
 * `layoutKey` keeps the open rows, the sort, the filters, the columns and the selection for the next visit.
 */
export default function ExportTree() {
  const s = reactive({ closed: false, saved: '' });
  // ExcelJS and jsPDF load the first time someone exports.
  const onExporting = async (e: GridExportingEventArgs) => {
    const collapsedRows = s.closed;
    if (e.format === 'xlsx') {
      const { default: ExcelJS } = await import('exceljs');
      const workbook = new ExcelJS.Workbook();
      const range = await toExcel({ component: e.component, worksheet: workbook.addWorksheet('Budget'), collapsedRows });
      const buffer = await workbook.xlsx.writeBuffer();
      saveFile(new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Budget.xlsx');
      s.saved = `Budget.xlsx: ${range.to.row - range.from.row} rows`;
    } else if (e.format === 'pdf') {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF();
      await toPdf({ jsPDFDocument: doc, component: e.component, collapsedRows, margin: 14 });
      doc.save('Budget.pdf');
      s.saved = `Budget.pdf: ${doc.getNumberOfPages()} page(s)`;
    }
  };
  return (
    <div style="display: grid; gap: var(--mx-space-3)">
      <CheckBox class="tl-export-closed" label="Include the rows below closed rows" x-model={() => s.closed} />
      <TreeList
        class="tl-export"
        style="block-size: 26rem"
        rows={BUDGET}
        expandedKeys={[1, 2]}
        columns={columns}
        label="Budget to export"
        locale="en"
        layoutKey="docs-treelist-budget"
        nodeSummary={[{ column: 'hours' }, { column: 'cost' }]}
        settings={{ exportButton: true, selection: 'multiple' }}
        export={{ formats: ['xlsx', 'pdf'] }}
        onExporting={onExporting}
      />
      <output class="tl-export-saved">{() => s.saved}</output>
    </div>
  );
}
```
