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
