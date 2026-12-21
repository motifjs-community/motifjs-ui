import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Button, DataGrid, Stack } from '@motifx-community/ui';
import { SlowAdapter } from '../../../shared/slow-adapter';
import type { Order } from './order';
import { columns, makeOrders } from './orders';

const SCOPES = [
  { value: 'page', text: 'The page' },
  { value: 'all', text: 'Every row' },
] as const;

/** The header check box selects the rows of the page, or every row of the filter. */
export default function SelectPage() {
  const s = reactive({ scope: 'page' as 'all' | 'page' });
  const orders = new data.DataSource<Order, number>({ adapter: new SlowAdapter<Order, number>({ data: makeOrders(1_000), key: 'id' }, 200), loadMode: 'page', pageSize: 10 });
  let grid: DataGrid<Order> | null = null;

  return (
    <>
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Select all selects">
        {SCOPES.map((scope) => (
          <Button key={scope.value} text={scope.text} size="sm" variant={() => (s.scope === scope.value ? 'solid' : 'ghost')} aria-pressed={() => s.scope === scope.value} onclick={() => (s.scope = scope.value)} />
        ))}
      </Stack>
      <DataGrid
        class="dg-select-page"
        style="block-size: 30rem"
        dataSource={orders}
        columns={columns}
        label="Orders to select by page"
        locale="en"
        settings={{ selection: 'multiple', selectAllScope: () => s.scope }}
        ref={(g: DataGrid<Order>) => (grid = g)}
      />
      <output class="dg-select-page-state">{() => `${(grid?.selectedCount ?? 0).toLocaleString('en')} selected`}</output>
    </>
  );
}
