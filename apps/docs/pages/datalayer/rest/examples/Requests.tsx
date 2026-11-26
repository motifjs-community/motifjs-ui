import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Button, Stack } from '@motifx-community/ui';
import type { Order } from './orders';

const ROWS: Order[] = [
  { id: 1, customer: 'Aylin Demir', city: 'İzmir', amount: 420 },
  { id: 2, customer: 'Jonas Weber', city: 'Vienna', amount: 310 },
  { id: 3, customer: 'Mia Novak', city: 'Ljubljana', amount: 150 },
];

/** A service in the page that wraps loads in an envelope of its own and rejects every save with field messages. */
function envelopeService(report: (line: string) => void) {
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
  return async (input: string, init: RequestInit): Promise<Response> => {
    report(`${init.method} ${decodeURIComponent(input)} · authorization: ${new Headers(init.headers).get('authorization') ?? ''}`);
    if (init.method === 'GET') return json({ result: { items: ROWS }, meta: { matches: ROWS.length } });
    return json({ title: 'The order is not valid.', errors: { amount: ['Must be more than zero.'] } }, 422);
  };
}

/** A token header on every request, an envelope read with `readRows`, and an error answer become a `DataError`. */
export default function Requests() {
  const s = reactive({ lines: [] as { id: number; text: string }[] });
  let lineId = 0;
  let tokenNo = 0;
  const say = (text: string) => s.lines.unshift({ id: ++lineId, text });

  const adapter = new data.RestAdapter<Order, number>({
    url: '/api/orders',
    key: 'id',
    fetch: envelopeService(say),
    headers: () => ({ Authorization: `Bearer token-${++tokenNo}` }),
    readRows: (body) => {
      const b = body as { result: { items: Order[] }; meta: { matches: number } };
      return { rows: b.result.items, total: b.meta.matches };
    },
  });
  adapter.onResponded((r) => say(`→ ${r.status} ${r.statusText} in ${r.durationMs} ms`));

  const load = async () => {
    const result = await adapter.load({ count: true });
    say(`→ ${result.rows.length} rows, total ${result.total}`);
  };
  const save = async () => {
    try {
      await adapter.insert({ customer: 'New customer', amount: 0 });
    } catch (error) {
      const e = error as data.DataError;
      say(`→ ${e.code} (${e.kind}): ${e.plainMessage} · fields: ${JSON.stringify(e.fields)}`);
    }
  };

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Load" variant="outline" onclick={() => void load()} />
        <Button text="Save an invalid order" variant="outline" onclick={() => void save()} />
      </Stack>
      <div role="log" aria-label="Requests" style="font-size: 0.85em">
        {s.lines.map((l) => (
          <div key={l.id}>
            <code>{l.text}</code>
          </div>
        ))}
      </div>
    </>
  );
}
