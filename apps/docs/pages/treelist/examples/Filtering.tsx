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
