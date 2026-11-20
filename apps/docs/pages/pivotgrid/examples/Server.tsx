import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Button, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';
import { SalesServer } from './sales-server';

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'product', title: 'Product', area: 'row' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
  { field: 'units', title: 'Units', type: 'number', area: 'data', summaryType: 'sum' },
];

/** A pivot a server computes: one answer per open member, and a failed answer shown with Retry. */
export default function Server() {
  const s = reactive({ answers: 0, open: 0 });
  const server = new SalesServer(makeSales(100000), (options) => {
    s.answers++;
    s.open = Array.isArray(options.expandedRows) ? options.expandedRows.length : 0;
  });
  const sales = new data.DataSource<Sale, number>({ adapter: server });
  let grid: PivotGrid<Sale> | null = null;

  return (
    <>
      <PivotGrid
        class="pg-server"
        style="block-size: 24rem"
        dataSource={sales}
        fields={fields}
        label="Sales computed on the server"
        ref={(g: PivotGrid<Sale>) => (grid = g)}
      />
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Fail the next answer" variant="outline" onclick={() => server.failNext()} />
        <Button text="Load again" variant="outline" onclick={() => grid?.refresh()} />
        <output class="pg-server-answers">{() => `Answers: ${s.answers} · open members in the last: ${s.open}`}</output>
      </Stack>
    </>
  );
}
