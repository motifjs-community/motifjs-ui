import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Pagination, Stack, TextBox } from '@motifx-community/ui';
import { SlowAdapter } from '../../../../shared/slow-adapter';
import { makeCustomers, type Customer } from './customers';

/** A page of customers at a time from a slow service: search, page turns, and the status of the source. */
export default function Paging() {
  // Answers 300 ms later, the way a server does. In an application: new data.RestAdapter({ url: '/api/customers', key: 'id' }).
  const service = new SlowAdapter<Customer, number>({ data: makeCustomers(123), key: 'id' }, 300);
  const source = new data.DataSource<Customer, number>({
    adapter: service,
    loadMode: 'page',
    pageSize: 6,
    sort: [{ field: 'name', dir: 'asc' }],
    searchFields: ['name', 'city'],
  });
  const s = reactive({ status: source.status, rows: [] as Customer[], total: 0, page: 1, shown: 0 });
  source.onChanged(() => {
    s.status = source.status;
    s.rows = [...source.rows];
    s.total = source.total ?? 0;
    s.page = source.pageIndex + 1;
    s.shown = source.loadedPageIndex + 1;
  });
  void source.load();

  return (
    <Stack gap="sm" style="inline-size: 100%; max-inline-size: 36rem">
      <Stack orientation="horizontal" wrap align="end">
        <TextBox label="Search" placeholder="A name or a city" updateOn="input" onValueChanged={(e) => source.search(String(e.value ?? ''))} />
        <output class="dls-paging-status">{() => `${s.status} · page ${s.page} requested, page ${s.shown || '-'} shown · ${s.total} customers`}</output>
      </Stack>
      <table class="dls-paging-rows">
        <thead>
          <tr>
            <th>Customer</th>
            <th>City</th>
            <th>Orders</th>
          </tr>
        </thead>
        <tbody>
          {s.rows.map((c) => (
            <tr key={c.id}>
              <td>{c.name}</td>
              <td>{c.city}</td>
              <td>{c.orders}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination page={() => s.page} pageSize={6} total={() => s.total} onPageChanged={(e) => e.byUser && void source.setPage(e.page - 1)} />
    </Stack>
  );
}
