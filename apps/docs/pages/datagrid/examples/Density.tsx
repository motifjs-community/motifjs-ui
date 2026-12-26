import { reactive } from '@motifx/core';
import { CheckBox, DataGrid, Stack } from '@motifx-community/ui';
import type { Order } from './order';
import { filterColumns, makeOrders } from './orders';

/**
 * `settings.density` makes the rows, the header, the filter row and the controls in them tighter, in every design
 * language, and the editor of a cell (F2, or a double click) with them. With `densitySelector` the user chooses too:
 * "Compact rows" in a column's menu or in the column list. The choice goes in the layout (`layout.density`) and comes
 * before the setting; "Reset layout" takes it back.
 */
export default function Density() {
  const s = reactive({ compact: true, chosen: '' });

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <CheckBox label="Compact" x-model={() => s.compact} />
        <output class="dg-density">{() => (s.chosen ? `The user chose ${s.chosen}` : 'The setting applies')}</output>
      </Stack>
      <DataGrid
        style="block-size: 24rem"
        rows={makeOrders(60)}
        rowKey="id"
        columns={filterColumns}
        label="Orders"
        locale="en"
        settings={{ density: () => (s.compact ? 'compact' : 'standard'), densitySelector: true, selection: 'multiple', filterRow: true, editable: true, columnChooserButton: true }}
        onLayoutChange={(layout) => (s.chosen = layout.density ?? '')}
      />
    </>
  );
}
