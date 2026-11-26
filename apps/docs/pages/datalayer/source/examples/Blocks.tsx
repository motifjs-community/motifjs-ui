import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { ListBox } from '@motifx-community/ui';
import { SlowAdapter } from '../../../../shared/slow-adapter';

interface Reading {
  id: number;
  name: string;
}

/** 100,000 rows in blocks of 100: scrolling and jumping load only where the view stops. */
export default function Blocks() {
  const s = reactive({ requested: 0, kept: 0, total: 0 });
  const readings: Reading[] = Array.from({ length: 100_000 }, (_, i) => ({
    id: i + 1,
    name: `Reading #${String(i + 1).padStart(6, '0')} · sensor ${String.fromCharCode(65 + (i % 8))}`,
  }));
  // Answers 200 ms later, the way a server does.
  const server = new SlowAdapter<Reading, number>({ data: readings, key: 'id' }, 200);
  server.onLoading(() => s.requested++);
  const source = new data.DataSource<Reading, number>({ adapter: server, loadMode: 'blocks', pageSize: 100 });
  source.onChanged(() => {
    const kept = new Set<number>();
    source.forEachLoaded((_row, index) => kept.add(Math.floor(index / source.pageSize)));
    s.kept = kept.size;
    s.total = source.total ?? 0;
  });

  return (
    <>
      <ListBox label="100,000 readings" dataSource={source} textField="name" valueField="id" height={10} />
      <output class="dls-blocks-counts">{() => `${s.total.toLocaleString('en')} rows in ${Math.ceil(s.total / 100).toLocaleString('en')} blocks · ${s.requested} requested · ${s.kept} in memory`}</output>
    </>
  );
}
