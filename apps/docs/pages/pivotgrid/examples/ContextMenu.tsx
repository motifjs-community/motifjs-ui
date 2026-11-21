import { reactive } from '@motifx/core';
import { PivotGrid, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'product', title: 'Product', area: 'column' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
  { field: 'units', title: 'Units', type: 'number', area: 'data', summaryType: 'sum' },
];

/** The pivot's menu on its headers and cells, with an item of the app's own on a data cell. */
export default function ContextMenu() {
  const s = reactive({ picked: 'Right-click a data cell, or press Shift+F10 on it, and choose “Note this value”.' });

  return (
    <>
      <PivotGrid
        class="pg-menu"
        style="block-size: 22rem"
        data={sales}
        fields={fields}
        fieldPanel={{ visible: true }}
        label="Sales with a menu on every header and cell"
        onContextMenuPreparing={(e) => {
          const cell = e.cell;
          if (e.area !== 'data' || !cell) return;
          const where = [cell.rowPath.join(' › ') || 'Grand total', cell.columnPath.join(' › ') || 'Grand total'].join(', ');
          e.items.unshift({ text: 'Note this value', click: () => (s.picked = `${cell.dataField?.title}, ${where}: ${cell.text}`) });
        }}
      />
      <p class="pg-menu-note" aria-live="polite">
        {s.picked}
      </p>
    </>
  );
}
