import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Button, DataGrid, Stack, TextBox, type GridColumn } from '@motifx-community/ui';
import { makeOrders, type Order } from './orders';

const columns: GridColumn<Order>[] = [
  { field: 'id', title: 'No', type: 'number', width: 80 },
  { field: 'customer', title: 'Customer', width: 160, flex: 1 },
  { field: 'city', title: 'City', width: 120 },
  { field: 'orderedOn', title: 'Ordered on', type: 'date', width: 130 },
  { field: 'amount', title: 'Amount', type: 'number', width: 110 },
];

/** Orders in memory behind an adapter, a data source that searches them for a grid, and the adapter's events. */
export default function Overview() {
  const s = reactive({ total: 0, events: [] as { id: number; text: string }[] });
  let seq = 0;
  const log = (text: string) => {
    s.events.unshift({ id: ++seq, text });
    if (s.events.length > 5) s.events.pop();
  };

  const orders = new data.ArrayAdapter<Order, number>({
    data: makeOrders(1000),
    key: 'id',
    createKey: (_values, rows) => rows.length + 1,
  });
  orders.onLoading(({ options }) => log(`onLoading: filter ${JSON.stringify(options.filter ?? null)}`));
  orders.onLoaded(({ result }) => log(`onLoaded: ${result.rows.length} rows`));
  orders.onInserted(({ key }) => log(`onInserted: order ${key}`));

  const source = new data.DataSource<Order, number>({
    adapter: orders,
    loadMode: 'all',
    sort: [{ field: 'id', dir: 'desc' }],
    searchFields: ['customer', 'city'],
  });
  source.onChanged(() => (s.total = source.total ?? source.rows.length));

  const add = () => orders.insert({ customer: 'New customer', city: 'Ankara', orderedOn: '2026-11-26', amount: 0 });

  return (
    <>
      <Stack orientation="horizontal" wrap align="control">
        <TextBox label="Search" placeholder="Customer or city" updateOn="input" onValueChanged={(e) => source.search(String(e.value ?? ''))} />
        <Button text="Add an order" variant="outline" onclick={add} />
        <output>{() => `${s.total.toLocaleString('en')} orders`}</output>
      </Stack>
      <DataGrid style="block-size: 22rem" dataSource={source} columns={columns} label="Orders in memory" locale="en" />
      <ol aria-label="Adapter events" aria-live="polite">
        {s.events.map((e) => (
          <li key={e.id}>{e.text}</li>
        ))}
      </ol>
    </>
  );
}
