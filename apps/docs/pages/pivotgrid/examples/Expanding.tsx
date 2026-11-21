import { reactive } from '@motifx/core';
import { Button, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  // The years open from code only: their headers have no arrow.
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'], allowExpanding: false },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
];

/** Every member opened and closed from code, a member kept closed by `onExpanding`, years the user does not open, and a log of the events. */
export default function Expanding() {
  const s = reactive({ log: [] as { id: number; text: string }[] });
  let next = 0;
  const log = (text: string) => {
    s.log.unshift({ id: ++next, text });
    if (s.log.length > 5) s.log.pop();
  };
  let grid: PivotGrid<Sale> | null = null;

  return (
    <>
      <PivotGrid
        class="pg-expanding"
        style="block-size: 22rem"
        data={sales}
        fields={fields}
        label="Sales by region and quarter"
        onExpanding={(e) => {
          if (e.area === 'row' && e.expanded && e.path[0] === 'Mediterranean') {
            e.cancel = true;
            log('Mediterranean stays closed');
          }
        }}
        onExpanded={(e) => log(`${e.expanded ? 'Opened' : 'Closed'} ${e.path.join(' › ')}`)}
        onContentReady={(e) => log(`Drawn: ${e.result?.rows.children?.length ?? 0} regions`)}
        ref={(g: PivotGrid<Sale>) => (grid = g)}
      />
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Open every row" variant="outline" onclick={() => grid?.expandAll('row')} />
        <Button text="Close every row" variant="outline" onclick={() => grid?.collapseAll('row')} />
        <Button text="Open every column" variant="outline" onclick={() => grid?.expandAll('column')} />
        <Button text="Close every column" variant="outline" onclick={() => grid?.collapseAll('column')} />
      </Stack>
      <ol class="pg-expanding-log" aria-label="What happened" aria-live="polite">
        {s.log.map((entry) => (
          <li key={entry.id}>{entry.text}</li>
        ))}
      </ol>
    </>
  );
}
