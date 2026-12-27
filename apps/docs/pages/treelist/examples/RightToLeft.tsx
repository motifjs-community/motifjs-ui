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
