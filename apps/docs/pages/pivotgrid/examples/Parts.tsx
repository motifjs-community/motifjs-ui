import { reactive } from '@motifx/core';
import { ButtonGroup, PivotGrid, type PivotGridField } from '@motifx-community/ui';
import { ordersSource, type Order } from './orders';

const PLACES = [
  { value: 'down', text: 'Customers down' },
  { value: 'open', text: 'Customers open' },
  { value: 'across', text: 'Customers across' },
];

/**
 * A million orders on a server that computes pivots and their parts: the pivot reads the members and values in view
 * as it scrolls, never the whole result. Across, 100,000 customers take more room than a browser scrolls. Exported, it
 * is read whole, a run of rows at a time.
 */
export default function Parts() {
  const s = reactive({ place: 'down', members: 0, cells: 0, whole: 0, last: 0, exported: '' });
  let started = 0;
  const { source, stop } = ordersSource((e) => {
    if (e.kind === 'cells') s.cells++;
    else if (e.kind === 'whole') s.whole++;
    else s.members++;
    s.last = Math.round(e.ms);
  });
  const amount: PivotGridField<Order> = { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } };
  const fields = (): PivotGridField<Order>[] => {
    if (s.place === 'down') {
      return [
        { field: 'region', title: 'Region', area: 'row', expanded: true },
        { field: 'customer', title: 'Customer', area: 'row' },
        { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'] },
        amount,
      ];
    }
    // Every customer open with its years below: placed by how many stand below each part, read as the view reaches them.
    if (s.place === 'open') {
      return [
        { field: 'region', title: 'Region', area: 'row', expanded: true },
        { field: 'customer', title: 'Customer', area: 'row', expanded: true },
        { field: 'date', title: 'Year', type: 'date', area: 'row', groupInterval: 'year' },
        amount,
      ];
    }
    return [
      { field: 'date', title: 'Date', type: 'date', area: 'row', groupInterval: ['year', 'quarter'] },
      { field: 'customer', title: 'Customer', area: 'column' },
      amount,
    ];
  };

  return (
    <>
      <ButtonGroup label="Customers" items={PLACES} x-model={() => s.place} />
      <PivotGrid
        class="pg-parts"
        style="block-size: 26rem"
        dataSource={source}
        fields={fields}
        label="A million orders, read in parts"
        fieldPanel={{ visible: true }}
        export={{ formats: ['csv'], fileName: 'Orders' }}
        onExporting={() => (started = performance.now())}
        onExported={(e) => (s.exported = `Exported ${e.rows.toLocaleString('en')} rows in ${((performance.now() - started) / 1000).toFixed(1)} s.`)}
        ref={(g: PivotGrid<Order>) => g.motif.setDisposable(stop)}
      />
      <p class="pg-parts-asked" aria-live="polite">
        {() => `Asked for ${s.members} parts of members and ${s.cells} of values, ${s.whole} whole pivots; the last took the server ${s.last} ms.`}
      </p>
      <p class="pg-parts-exported">{() => s.exported}</p>
    </>
  );
}
