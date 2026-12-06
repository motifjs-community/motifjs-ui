import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Button, CheckBox, NumberBox, Stack } from '@motifx-community/ui';
import { WriteService } from './write-service';

type Row = Record<string, unknown>;

// The headers worth showing, as the adapter writes them.
const SHOWN = ['If-Match', 'Prefer', 'OData-Version', 'OData-MaxVersion', 'Content-Type'];
const PRE = 'white-space: pre-wrap; overflow-wrap: anywhere; inline-size: 100%; box-sizing: border-box; max-block-size: 16rem';

/** An update with its If-Match, a conflict becoming MJD205, and a save in one $batch. */
export default function Writing() {
  const s = reactive({
    freight1: 50 as number | null,
    freight2: 25 as number | null,
    allOrNothing: true,
    row1: {} as Row,
    row2: {} as Row,
    request: '',
    outcome: 'Nothing saved yet.',
  });
  const service = new WriteService((method, url, headers, body) => {
    const lines = [`${method} ${url}`];
    for (const name of SHOWN) {
      const value = headers.get(name);
      if (value) lines.push(`${name}: ${value}`);
    }
    if (body) lines.push('', body);
    s.request = lines.join('\n');
  });
  s.row1 = service.row(1);
  s.row2 = service.row(2);

  const options = { url: 'https://host/odata/Orders', key: 'id', fetch: service.fetch };
  const adapter = new data.ODataAdapter<Row, number>(options);
  const batchedEach = new data.ODataAdapter<Row, number>({ ...options, batch: true });
  const batchedAll = new data.ODataAdapter<Row, number>({ ...options, batch: { allOrNothing: true } });

  const failed = (error: unknown) => {
    const e = error as data.DataError;
    s.outcome = `${e.code} (${e.kind}): ${e.plainMessage}`;
  };
  const save = async () => {
    try {
      const saved = await adapter.update(1, { freight: s.freight1 ?? 0 }, { original: s.row1 });
      s.row1 = { ...s.row1, ...saved };
      s.outcome = `Saved: the etag of order 1 is now ${String(s.row1['@odata.etag'])}.`;
    } catch (error) {
      failed(error);
    }
  };
  const withoutOriginal = async () => {
    try {
      await adapter.update(1, { freight: s.freight1 ?? 0 }, {});
      s.outcome = 'Saved without a version.';
    } catch (error) {
      failed(error);
    }
  };
  const read = async () => {
    s.row1 = (await adapter.byKey(1)) ?? s.row1;
    s.outcome = 'Order 1 read again: its etag is fresh.';
  };
  const saveBatch = async () => {
    try {
      const outcomes = await (s.allOrNothing ? batchedAll : batchedEach).save([
        { type: 'update', key: 1, data: { freight: s.freight1 ?? 0 }, original: s.row1 },
        { type: 'update', key: 2, data: { freight: s.freight2 ?? 0 }, original: s.row2 },
      ]);
      outcomes.forEach((outcome, i) => {
        if (!outcome.ok || !outcome.row) return;
        if (i === 0) s.row1 = { ...s.row1, ...outcome.row };
        else s.row2 = { ...s.row2, ...outcome.row };
      });
      s.outcome = outcomes.map((o, i) => `order ${i + 1}: ${o.ok ? 'saved' : `${o.error.code}: ${o.error.plainMessage}`}`).join(' | ');
    } catch (error) {
      failed(error);
    }
  };

  return (
    <>
      <Stack orientation="horizontal" wrap align="control">
        <NumberBox label="Freight of order 1" min={0} x-model={() => s.freight1} style="inline-size: 9rem" />
        <Button text="Save the change" onclick={save} />
        <Button
          text="Change it elsewhere"
          variant="outline"
          onclick={() => {
            service.changeElsewhere(1);
            s.outcome = 'Another session saved order 1: the service holds a newer version now.';
          }}
        />
        <Button text="Read it again" variant="outline" onclick={read} />
        <Button text="Save without original" variant="outline" onclick={withoutOriginal} />
      </Stack>
      <Stack orientation="horizontal" wrap align="control">
        <NumberBox label="Freight of order 2" min={0} x-model={() => s.freight2} style="inline-size: 9rem" />
        <CheckBox label="allOrNothing: one change set" x-model={() => s.allOrNothing} />
        <Button text="Save both in one $batch" onclick={saveBatch} />
      </Stack>
      <output class="od-row1">{() => `order 1 as read: ${JSON.stringify(s.row1)}`}</output>
      <output class="od-row2">{() => `order 2 as read: ${JSON.stringify(s.row2)}`}</output>
      <output class="od-outcome">{() => s.outcome}</output>
      <pre class="od-request" style={PRE}>{() => (s.request ? s.request : 'No request sent yet.')}</pre>
    </>
  );
}
