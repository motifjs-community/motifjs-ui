import { reactive } from '@motifx/core';
import { Button, CheckBox, DataGrid, Stack } from '@motifx-community/ui';
import { columns, makeOrders, newOrder } from './orders';

const POSITIONS = ['bottom', 'top'] as const;

/**
 * New rows open at the bottom or at the top; Tab on the last cell opens the next one. Pinned, an empty row stays in
 * view there: typing into it makes a new row.
 */
export default function NewRows() {
  const s = reactive({ position: 'bottom' as 'top' | 'bottom', pinned: false });
  return (
    <>
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="New rows">
        {POSITIONS.map((position) => (
          <Button key={position} text={position} size="sm" variant={() => (s.position === position ? 'solid' : 'ghost')} aria-pressed={() => s.position === position} onclick={() => (s.position = position)} />
        ))}
        <CheckBox label="Pinned new row" x-model={() => s.pinned} />
      </Stack>
      <DataGrid
        class="dg-new"
        style="block-size: 28rem"
        rows={makeOrders(12)}
        rowKey="id"
        columns={columns}
        label="New rows"
        locale="en"
        settings={{ editable: true, addRows: true }}
        newRow={{ position: () => s.position, pinned: () => s.pinned, create: newOrder }}
      />
    </>
  );
}
