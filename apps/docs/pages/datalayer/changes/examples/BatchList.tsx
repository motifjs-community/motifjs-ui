import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Badge, Button, NumberBox, Stack, TextBox } from '@motifx-community/ui';
import { ProductService, type Product } from './products';

const TONES: Partial<Record<data.RowStatus, 'info' | 'accent' | 'caution' | 'standard' | 'danger'>> = {
  new: 'info',
  changed: 'accent',
  removed: 'caution',
  saving: 'standard',
  failed: 'danger',
  invalid: 'danger',
};

/** Products edited through a tracker and saved together; a price below zero keeps its row back. The service runs in the page. */
export default function BatchList() {
  const s = reactive({ edits: 0, pending: 0, note: '' });
  const source = new data.DataSource<Product, number>({ adapter: new ProductService(), loadMode: 'all' });
  const tracker = new data.ChangeTracker<Product, number>({
    source,
    saveMode: 'batch',
    createRow: () => ({ name: '', price: 0, stock: 0 }),
    validateField: (field, value) => (field === 'price' && Number(value) < 0 ? 'The price cannot be below zero.' : null),
  });

  // The tracker is not reactive: `onChanged` bumps `s.edits`, which every binding below reads.
  const refresh = () => {
    s.edits++;
    s.pending = tracker.pendingCount;
  };
  source.onChanged(refresh);
  tracker.onChanged(refresh);
  void source.load();

  // The rows to show: the loaded ones, then the unsaved new ones. The row objects stay as the
  // data layer gave them, so the tracker finds its records by them.
  const rowsNow = () => {
    void s.edits;
    return [...source.rows, ...tracker.newRows.filter((row) => !source.rows.includes(row))];
  };

  function live<V>(read: () => V): () => V {
    return () => {
      void s.edits;
      return read();
    };
  }

  const save = () => void tracker.saveChanges().then((r) => (s.note = `${r.saved} saved, ${r.failed} failed`));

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
        <NumberBox
          label="Price"
          style="inline-size: 8rem"
          value={live(() => tracker.getValue(row, 'price') as number | null)}
          error={live(() => tracker.errorOf(row, 'price') || null)}
          onValueChanged={(e) => e.byUser && tracker.setValue(row, 'price', e.value)}
        />
        <Button
          text={live(() => (tracker.statusOf(row) === 'removed' ? 'Restore' : 'Delete'))}
          size="sm"
          variant="ghost"
          onclick={() => (tracker.statusOf(row) === 'removed' ? tracker.restore(row) : void tracker.remove(row))}
        />
        <Badge text={live(() => tracker.statusOf(row))} tone={live(() => TONES[tracker.statusOf(row)] ?? 'standard')} visible={live(() => tracker.statusOf(row) !== '')} />
      </Stack>
    );
  };

  return (
    <>
      {rowsNow().map((row) => (
        <Row key={tracker.rowIdOf(row)} row={row} />
      ))}
      <Stack orientation="horizontal" align="center" wrap>
        <Button text="Add" variant="outline" onclick={() => void tracker.add()} />
        <Button text="Save changes" tone="accent" enabled={() => s.pending > 0} onclick={save} />
        <Button text="Discard" variant="ghost" enabled={() => s.pending > 0} onclick={() => tracker.discardChanges()} />
        <output class="dl-changes-note">{() => `${s.pending} unsaved${s.note ? ` · ${s.note}` : ''}`}</output>
      </Stack>
    </>
  );
}
