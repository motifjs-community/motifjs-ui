import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Button, DataGrid, Stack, type GridColumn } from '@motifx-community/ui';
import { makeOrders, type Order } from './orders';
import { ordersService, type ServiceCall } from './orders-service';

const columns: GridColumn<Order>[] = [
  { field: 'id', title: 'No', type: 'number', width: 70 },
  { field: 'customer', title: 'Customer', flex: 1 },
  { field: 'city', title: 'City', width: 110 },
  { field: 'amount', title: 'Amount', type: 'number', width: 110 },
];

/** Every request of the default protocol, answered by the service in the page and listed as it is sent. */
export default function Protocol() {
  const s = reactive({ log: [] as ServiceCall[], filtered: false, sorted: false, note: '' });
  const adapter = new data.RestAdapter<Order, number>({
    url: '/api/orders',
    key: 'id',
    fetch: ordersService(makeOrders(23), (call) => {
      s.log.unshift(call);
      if (s.log.length > 12) s.log.pop();
    }),
  });
  const orders = new data.DataSource<Order, number>({ adapter, loadMode: 'page', pageSize: 5 });
  const first = () => orders.rows[0];

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <Button
          text="Filter: İzmir"
          variant={() => (s.filtered ? 'solid' : 'outline')}
          onclick={() => {
            s.filtered = !s.filtered;
            void orders.setFilter(s.filtered ? data.where('city', '=', 'İzmir') : null);
          }}
        />
        <Button
          text="Sort by amount"
          variant={() => (s.sorted ? 'solid' : 'outline')}
          onclick={() => {
            s.sorted = !s.sorted;
            void orders.setSort(s.sorted ? [{ field: 'amount', dir: 'desc' }] : []);
          }}
        />
        <Button text="Next page" variant="outline" onclick={() => void orders.setPage((orders.pageIndex + 1) % (orders.pageCount || 1))} />
        <Button text="Find order 7" variant="outline" onclick={() => void adapter.byKey(7).then((row) => (s.note = row ? `Order 7: ${row.customer}, ${row.amount}` : 'No order 7.'))} />
        <Button text="Add" variant="outline" onclick={() => void adapter.insert({ customer: 'Mia Novak', city: 'Vienna', amount: 180 })} />
        <Button
          text="Change the first row"
          variant="outline"
          onclick={() => {
            const row = first();
            if (row) void adapter.update(row.id, { amount: Math.round(row.amount) + 5 });
          }}
        />
        <Button
          text="Delete the first row"
          variant="outline"
          onclick={() => {
            const row = first();
            if (row) void adapter.remove(row.id);
          }}
        />
      </Stack>
      <Stack>
        <DataGrid
          class="rest-protocol-grid"
          style="block-size: 17rem"
          dataSource={orders}
          columns={columns}
          label="Orders from the service in the page"
          locale="en"
        />
        <div role="log" aria-label="Requests" tabindex="0" style="max-block-size: 12rem; overflow: auto; font-size: 0.85em">
          {s.log.map((c) => (
            <div key={c.id} style="margin-block-end: 0.4rem">
              <div>
                <code>{`${c.method} ${c.url}`}</code> <span>{`→ ${c.status}`}</span>
              </div>
              {c.body ? (
                <div>
                  <code>{c.body}</code>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </Stack>
      <output>{() => s.note}</output>
    </>
  );
}
