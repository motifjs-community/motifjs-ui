import { reactive } from '@motifx/core';
import { Button, PivotGrid, Stack, type PivotGridField, type PivotGridState } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'product', title: 'Product', area: 'column' },
  { field: 'date', title: 'Year', type: 'date', groupInterval: 'year' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
];

/** What the user arranged, kept in the browser under a `layoutKey`, and a state saved and given back from code. */
export default function State() {
  const s = reactive({ saved: null as PivotGridState | null, shown: '' });
  let pivot: PivotGrid<Sale> | null = null;
  const show = () => {
    if (pivot) s.shown = JSON.stringify(pivot.state, null, 2);
  };

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Save the state" variant="outline" onclick={() => (s.saved = pivot?.state ?? null)} />
        <Button
          text="Give it back"
          variant="outline"
          disabled={() => !s.saved}
          onclick={() => {
            if (pivot && s.saved) pivot.state = s.saved;
          }}
        />
        <Button text="Start again" variant="outline" onclick={() => pivot?.resetState()} />
      </Stack>
      <PivotGrid
        class="pg-state"
        style="block-size: 20rem"
        data={sales}
        fields={fields}
        fieldPanel={{ visible: true }}
        layoutKey="docs-pivotgrid-state"
        label="Sales kept as they are arranged"
        onContentReady={show}
        onFieldsChanged={show}
        onExpanded={show}
        ref={(g: PivotGrid<Sale>) => (pivot = g)}
      />
      <pre class="pg-state-json" tabindex="0" aria-label="The state">
        {s.shown}
      </pre>
    </>
  );
}
