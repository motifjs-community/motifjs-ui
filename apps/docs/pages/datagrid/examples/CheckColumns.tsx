import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { CheckBox, DataGrid, Stack } from '@motifx-community/ui';
import { SlowAdapter } from '../../../shared/slow-adapter';
import type { Order } from './order';
import { makeOrders } from './orders';

type Row = Order & { urgent: boolean | null };

/**
 * `booleanDisplay: 'check'` shows yes/no columns as check boxes, and `toggleable` lets a click or Space check and
 * uncheck them in a grid that is not editable. `saveOnToggle` sends the row at once (batch mode still waits for
 * "Save changes"), `applyToSelected` gives the value to every selected row, and `threeState` shows an empty value as
 * indeterminate.
 */
export default function CheckColumns() {
  const s = reactive({ saveOnToggle: true, applyToSelected: true, threeState: true, batch: false, log: [] as string[] });
  const log = (line: string) => (s.log = [line, ...s.log].slice(0, 4));
  const rows: Row[] = makeOrders(200).map((o, i) => ({ ...o, urgent: i % 4 === 1 ? null : i % 5 === 0 }));
  const source = new data.DataSource<Row, number>({ adapter: new SlowAdapter<Row, number>({ data: rows, key: 'id' }, 400) });

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <CheckBox label="Save on toggle" x-model={() => s.saveOnToggle} />
        <CheckBox label="Apply to selected" x-model={() => s.applyToSelected} />
        <CheckBox label="Three states" x-model={() => s.threeState} />
        <CheckBox label="Batch" x-model={() => s.batch} />
      </Stack>
      <DataGrid
        style="block-size: 24rem"
        dataSource={source}
        columns={[
          { field: 'id', title: 'ID', type: 'number', width: 70 },
          { field: 'customer', title: 'Customer', width: 180 },
          { field: 'city', title: 'City', width: 120 },
          { field: 'paid', title: 'Paid', type: 'boolean', width: 110 },
          { field: 'urgent', title: 'Urgent', type: 'boolean', width: 120 },
          { field: 'amount', title: 'Amount', type: 'number', width: 110 },
        ]}
        label="Orders"
        locale="en"
        saveMode={() => (s.batch ? 'batch' : 'wait')}
        settings={{
          booleanDisplay: 'check',
          toggleable: true,
          saveOnToggle: () => s.saveOnToggle,
          applyToSelected: () => s.applyToSelected,
          threeState: () => s.threeState,
          selection: 'multiple',
        }}
        onCellToggled={(e) => log(`${e.field} → ${e.value === null ? 'indeterminate' : e.value} on ${e.rows.length} row(s)`)}
        onRowUpdated={(e) => log(`Order ${e.key} saved: ${Object.keys(e.changes).join(', ')}`)}
      />
      <output class="dg-check-log">{() => s.log.join(' · ')}</output>
    </>
  );
}
