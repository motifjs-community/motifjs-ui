import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Button, Stack, TextBox } from '@motifx-community/ui';
import { ProductService, type Product } from './products';

/** A save the service turns down: `onSaving` logs what goes out, `onSaved` each outcome, and the field message reaches the editor. The service runs in the page. */
export default function RejectedSave() {
  const s = reactive({ edits: 0, log: [] as { id: number; line: string }[] });
  const source = new data.DataSource<Product, number>({ adapter: new ProductService(), loadMode: 'all' });
  const tracker = new data.ChangeTracker<Product, number>({ source, saveMode: 'wait' });

  source.onChanged(() => s.edits++);
  tracker.onChanged(() => s.edits++);
  void source.load();

  // The row objects stay as the data layer gave them, so the tracker finds its records by them.
  const rowsNow = () => {
    void s.edits;
    return [...source.rows];
  };

  let lineId = 0;
  const log = (line: string) => {
    s.log.push({ id: ++lineId, line });
    if (s.log.length > 6) s.log.shift();
  };
  tracker.onSaving((e) => {
    for (const change of e.changes) {
      if (change.type === 'update') log(`sent: update key ${change.key} ${JSON.stringify(change.data)} (original name "${change.original?.name}")`);
      else log(`sent: ${change.type}`);
    }
  });
  tracker.onSaved((e) => {
    for (const outcome of e.outcomes) log(outcome.ok ? 'answer: saved' : `answer: failed, ${outcome.error.plainMessage}`);
  });

  function live<V>(read: () => V): () => V {
    return () => {
      void s.edits;
      return read();
    };
  }

  const Row = (props: { row: Product }) => {
    const row = props.row;
    return (
      <Stack orientation="horizontal" align="end" wrap>
        <TextBox
          label="Product"
          value={live(() => tracker.getValue(row, 'name') as string)}
          error={live(() => tracker.errorOf(row, 'name') || null)}
          onValueChanged={(e) => e.byUser && tracker.setValue(row, 'name', e.value)}
        />
        <Button text="Save" size="sm" variant="outline" enabled={live(() => tracker.isChanged(row))} onclick={() => void tracker.commit(row)} />
      </Stack>
    );
  };

  return (
    <>
      {rowsNow().map((row) => (
        <Row key={tracker.rowIdOf(row)} row={row} />
      ))}
      <ul class="dl-changes-log" aria-label="Requests and answers">
        {s.log.map((entry) => (
          <li key={entry.id}>
            <code>{entry.line}</code>
          </li>
        ))}
      </ul>
    </>
  );
}
