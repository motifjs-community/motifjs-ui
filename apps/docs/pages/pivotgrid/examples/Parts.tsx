import { reactive } from '@motifx/core';
import { ButtonGroup, PivotGrid, type PivotGridField } from '@motifx-community/ui';
import { ordersSource, type Order } from './orders';

const PLACES = [
  { value: 'down', text: 'Customers down' },
  { value: 'across', text: 'Customers across' },
];

/**
 * A million orders on a server that computes pivots and their parts: the pivot reads the members and values in view
 * as it scrolls, never the whole result. Across, 100,000 customers take more room than a browser scrolls.
 */
export default function Parts() {
  const s = reactive({ place: 'down', members: 0, cells: 0, whole: 0, last: 0 });
  const { source, stop } = ordersSource((e) => {
    if (e.kind === 'cells') s.cells++;
    else if (e.kind === 'whole') s.whole++;
    else s.members++;
    s.last = Math.round(e.ms);
  });
  const amount: PivotGridField<Order> = { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } };
  const fields = (): PivotGridField<Order>[] =>
    s.place === 'down'
      ? [
          { field: 'region', title: 'Region', area: 'row', expanded: true },
          { field: 'customer', title: 'Customer', area: 'row' },
          { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'] },
          amount,
        ]
      : [
          { field: 'date', title: 'Date', type: 'date', area: 'row', groupInterval: ['year', 'quarter'] },
          { field: 'customer', title: 'Customer', area: 'column' },
          amount,
        ];

  return (
    <>
      <ButtonGroup label="Customers" items={PLACES} x-model={() => s.place} />
      <PivotGrid class="pg-parts" style="block-size: 26rem" dataSource={source} fields={fields} label="A million orders, read in parts" ref={(g: PivotGrid<Order>) => g.motif.setDisposable(stop)} />
      <p class="pg-parts-asked" aria-live="polite">
        {() => `Asked for ${s.members} parts of members and ${s.cells} of values, ${s.whole} whole pivots; the last took the server ${s.last} ms.`}
      </p>
    </>
  );
}
