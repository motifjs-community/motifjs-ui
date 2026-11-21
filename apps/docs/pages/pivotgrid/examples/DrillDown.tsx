import { reactive } from '@motifx/core';
import type { data } from '@motifx-community/data';
import { DataGrid, MxForm, PivotGrid, type GridColumn, type PivotGridCellDblClickEventArgs, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'] },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
];

const columns: GridColumn<Sale>[] = [
  { field: 'date', title: 'Date', type: 'date', width: 130 },
  { field: 'city', title: 'City', width: 140 },
  { field: 'product', title: 'Product', width: 140, flex: 1 },
  { field: 'units', title: 'Units', type: 'number', width: 90 },
  { field: 'amount', title: 'Amount', type: 'number', width: 120, format: { maximumFractionDigits: 2 } },
];

/** A double click or Enter on a cell shows the sales it sums up, in a window. */
export default function DrillDown() {
  // The data source of the rows shown stays out of the reactive state; `shown` tells a new one.
  const s = reactive({ open: false, title: '', shown: 0 });
  let rows: data.DataSource<Sale, any> | null = null;
  let pivot: PivotGrid<Sale> | null = null;

  const drill = async (e: PivotGridCellDblClickEventArgs<Sale>) => {
    const { dataSource } = await pivot!.drillDown(e, { loadMode: 'blocks', sort: [{ field: 'date', dir: 'desc' }] });
    rows?.dispose();
    rows = dataSource;
    s.shown++;
    s.title = `${e.text} · ${[...e.rowPath, ...e.columnPath].join(' · ') || 'all sales'}`;
    s.open = true;
  };

  return (
    <>
      <PivotGrid class="pg-drill" style="block-size: 18rem" data={sales} fields={fields} label="Sales by region and quarter" onCellDblClick={drill} ref={(g: PivotGrid<Sale>) => (pivot = g)} />
      <MxForm class="pg-drill-window" title={() => s.title} x-model={() => s.open} width={720} resizable>
        <DataGrid style="block-size: 22rem" dataSource={() => (s.shown ? rows : null)} columns={columns} label="The sales of the cell" locale="en" />
      </MxForm>
    </>
  );
}
