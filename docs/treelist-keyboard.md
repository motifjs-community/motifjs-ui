# TreeList: Keyboard and accessibility

> TreeList · @motifx-community/ui 0.1.0-beta.35

The list is one Tab stop. In the tree column, Right and Left open and close rows and move between a row and its parent; every move of a row by dragging has keys too. Each row says its level and its place, and every string comes from the kit's language.

## Keyboard

| Key | Description |
| --- | --- |
| `Tab` | Moves into the list, to the cell that was active last, and out of it: the list is one Tab stop. |
| `Up, Down` | Move to the row above or below, in the order the rows show. |
| `Right` | In the tree column: opens a closed row, or moves to the first row below an open one. On a row whose rows below failed to load, tries again. In the other columns, moves to the next cell. On right-to-left pages, use Left. |
| `Left` | In the tree column: closes an open row, or moves to the row above it, its parent. In the other columns, moves to the cell before. On right-to-left pages, use Right. |
| `*` | Opens the row and every row beside it. |
| `Home, End` | Move to the first or the last cell of the row. |
| `Ctrl+Home, Ctrl+End` | Move to the first or the last row that shows. |
| `PageUp, PageDown` | Move a screen of rows up or down. |
| `Space, Shift+Space` | With `selection`, select or deselect the row; with `recursiveSelection`, every row below it too. |
| `Enter, F2` | Edit the cell, as in a DataGrid. A cell that shows a summary of the rows below (`nodeSummary`) is not edited. |
| `Ctrl+Shift+Up, Ctrl+Shift+Down` | With `rowDragging`: move the row a place up or down among the rows beside it (`moveUpKeys`, `moveDownKeys`). |
| `Alt+Shift+Right, Alt+Shift+Left` | With `rowDragging`: move the row below the row before it, or out beside its parent, right after it. On right-to-left pages, the other way round. |
| `Other keys` | As in a DataGrid: see [its keys](datagrid-api.md#keyboard). |

## Accessibility

| Topic | Details |
| --- | --- |
| `Pattern` | `role="treegrid"`, named by `label`. The header and the rows are rows of the treegrid, and every cell has `aria-colindex`. |
| `Rows` | `aria-level`, `aria-setsize` and `aria-posinset` give where a row stands among the rows beside it, and `aria-expanded` whether a row with rows below it is open. |
| `Arrow` | Hidden from assistive technology: the row's `aria-expanded` and the keys do its work. |
| `One Tab stop` | Only the active cell is in the Tab order. It stays drawn while it scrolls out of view, so the focus is never lost. |
| `Loading` | A row whose rows below are loading has `aria-busy="true"`. A failure is announced, and Right or the arrow tries again. |
| `Selection` | With `selection: 'multiple'`, the treegrid is `aria-multiselectable`. A row with only some rows below it selected has a check box with `aria-checked="mixed"`. |
| `Moving` | A move, by dragging or with the keys, is announced: “Row moved to level 2, position 3 of 5”. A key move that cannot be made says why. |
| `Deleting` | With `deleteMode: 'restrict'`, a row with rows below it is not deleted, and that is announced. |
| `Summaries` | A cell that shows a summary of the rows below its row is read only, and its text is the summary. |

## Localization

The list's strings come from `uiLocale.strings`, as a DataGrid's, or from its own `texts`. Its own are `gridAddChildRow` (the `addChild` action), `gridDeleteHasChildren`, `gridTreeRowMoved`, `gridTreeRowNoIndent` and `gridTreeRowNoOutdent`; a row whose rows below failed to load uses `loadFailed` and `retry`.

## Right to left

On a right-to-left page or inside an element with `dir="rtl"`, the indent and the arrows are mirrored, Left opens a row and Right closes it, and Alt+Shift+Left moves a row in.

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

## Feedback

Loading issues…

## Example files

`RightToLeft.tsx`

```tsx
import { TreeList, type GridColumn } from '@motifx-community/ui';
import { STAFF, type Person } from './staff';

const columns: GridColumn<Person>[] = [
  { field: 'name', title: 'Name', width: 240, flex: 1 },
  { field: 'title', title: 'Title', width: 180 },
  { field: 'department', title: 'Department', width: 140 },
];

/** A tree on a right-to-left page: the indent and the arrows are mirrored, and Left opens a row. */
export default function RightToLeft() {
  return (
    <div dir="rtl" style="inline-size: 100%">
      <TreeList
        class="tl-rtl"
        style="block-size: 20rem"
        rows={STAFF.map((person) => ({ ...person }))}
        parentField="managerId"
        expandedKeys={[1]}
        columns={columns}
        label="Staff, right to left"
        locale="en"
        settings={{ selection: 'multiple' }}
        recursiveSelection
        rowDragging={{ allowReordering: true, allowDropInsideItem: true }}
      />
    </div>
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
