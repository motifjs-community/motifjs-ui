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
