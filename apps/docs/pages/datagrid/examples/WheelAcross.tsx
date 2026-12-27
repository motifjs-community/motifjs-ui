import { DataGrid } from '@motifx-community/ui';
import { columns, makeOrders } from './orders';

/** Six orders in a grid as tall as its rows and wider than its room: the wheel scrolls it sideways. */
export default function WheelAcross() {
  return (
    <DataGrid
      class="dg-wheel-across"
      rows={makeOrders(6)}
      rowKey="id"
      columns={columns.map((c) => ({ ...c, width: 220 }))}
      label="Orders to scroll sideways with the wheel"
      locale="en"
    />
  );
}
