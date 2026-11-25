import { data } from '@motifx-community/data';

export type Order = { id: number; region: string; customer: string; date: string; amount: number };

/** A request the pivot sent: its kind (`whole` for a whole pivot) and how long the server took. */
export interface Asked {
  kind: 'whole' | 'members' | 'counts' | 'cells' | 'blocks';
  ms: number;
}

/** A request waiting for the server. */
interface Job {
  id: number;
  body: string;
  done: (response: Response) => void;
  failed: (reason: unknown) => void;
}

/**
 * A data source over the orders of a server in a worker: a REST adapter whose endpoint computes pivots and their parts,
 * its requests carried to the worker in place of the network. The server answers one request at a time; a request let
 * go of (its `signal`) fails at once, and is not sent if its turn has not come. `asked` hears each one answered.
 */
export function ordersSource(asked: (e: Asked) => void): { source: data.DataSource<Order, number>; stop: () => void } {
  const worker = new Worker(new URL('./orders-worker.ts', import.meta.url), { type: 'module' });
  const queue: Job[] = [];
  let busy: Job | null = null;
  let next = 0;
  const send = () => {
    if (busy || !queue.length) return;
    busy = queue.shift()!;
    worker.postMessage({ id: busy.id, body: busy.body });
  };
  worker.onmessage = (e: MessageEvent<{ id: number; body: string; ms: number }>) => {
    const job = busy!;
    busy = null;
    asked({ kind: (JSON.parse(job.body) as { kind?: Asked['kind'] }).kind ?? 'whole', ms: e.data.ms });
    job.done(new Response(e.data.body, { status: 200, headers: { 'content-type': 'application/json' } }));
    send();
  };
  const fetch = (_: string, init: RequestInit) =>
    new Promise<Response>((done, failed) => {
      const signal = init.signal;
      if (signal?.aborted) return failed(signal.reason);
      const job: Job = { id: ++next, body: String(init.body), done, failed };
      signal?.addEventListener(
        'abort',
        () => {
          const at = queue.indexOf(job);
          if (at >= 0) queue.splice(at, 1);
          failed(signal.reason);
        },
        { once: true },
      );
      queue.push(job);
      send();
    });
  const adapter = new data.RestAdapter<Order, number>({ url: '/orders', key: 'id', fields: { date: 'date' }, pivot: { url: '/orders/pivot', blocks: true }, fetch });
  return { source: new data.DataSource<Order, number>({ adapter }), stop: () => worker.terminate() };
}
