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
