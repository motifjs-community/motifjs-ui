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
