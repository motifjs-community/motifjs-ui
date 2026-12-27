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
