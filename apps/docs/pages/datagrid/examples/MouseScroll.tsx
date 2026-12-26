import { reactive } from '@motifx/core';
import { CheckBox, DataGrid, Stack } from '@motifx-community/ui';
import { columns, makeOrders } from './orders';

/** Rows scrolled by dragging them with the mouse, both ways, gliding on when let go; Shift+drag selects. */
export default function MouseScroll() {
  const s = reactive({ on: true, last: '' });

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <CheckBox label="Scroll with the mouse" x-model={() => s.on} />
      </Stack>
      <DataGrid
        class="dg-mouse-scroll"
        style="block-size: 24rem"
        rows={makeOrders(1000)}
        rowKey="id"
        columns={columns.map((c) => ({ ...c, width: 200 }))}
        label="Orders to scroll by dragging"
        locale="en"
        settings={{ selection: 'multiple', mouseScroll: () => s.on }}
        onSelectionChanged={(e) => (s.last = `${e.selection.keys.length} selected${e.byDrag ? ' by Shift+drag' : ''}`)}
      />
      <output class="dg-mouse-scroll-state">{() => s.last}</output>
    </>
  );
}
