import { TreeList, type GridColumn } from '@motifx-community/ui';

interface Unit {
  id: number;
  parentId: number | null;
  name: string;
  budget: number;
}

/** 100 departments of 100 teams of 10 people: 11,100 rows. */
function makeUnits(): Unit[] {
  const rows: Unit[] = [];
  let id = 0;
  for (let d = 1; d <= 100; d++) {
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

/** Every row open: only the rows on screen are drawn. */
export default function LargeTree() {
  return <TreeList class="tl-large" style="block-size: 26rem" rows={makeUnits()} autoExpandAll columns={columns} label="Units" locale="en" />;
}
