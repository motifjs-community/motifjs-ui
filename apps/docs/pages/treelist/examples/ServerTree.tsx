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
