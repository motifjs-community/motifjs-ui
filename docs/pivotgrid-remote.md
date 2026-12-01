# PivotGrid: Remote data

> PivotGrid · @motifx-community/ui 0.1.0-beta.23

A pivot a server computes is read from it: the members open, or, where the server computes the parts of pivots too, only what the view reaches as it scrolls, so a large result never comes whole.

## Pivots a server computes

With a `dataSource` whose adapter computes pivots (`capabilities.pivot`: OData with `aggregation`, REST with `pivot`), the server groups and sums the rows, and the pivot gets the members and values of the members open; opening a member asks for its children, and a header filter for the members of its field alone. A field read with `value` or a custom summary needs the rows: they are loaded and pivoted in the browser. The [overview](pivotgrid.md#data) has an example.

## Read in parts as it scrolls

Where the adapter computes the parts of pivots too (`capabilities.pivotWindow`: OData with `aggregation`, REST with `pivot` unless `window: false`), the pivot reads them by itself as the view reaches them. The first view takes three requests: the first part of each axis, which tells how many members it has, then the values of those parts; a level open by default adds one, read first, and one more where its members take more than a part. Values are read a part at a time too: a scroll within the parts read asks for nothing, and the next part is read half a part before the view reaches it. A long move waits until the scroll stops, so the parts passed over are not read, and lets go of the requests still on their way. A member not read yet shows as an empty line that reads as loading. `partSize` sets the members of a part: 100 rows and 40 columns by default.

```tsx
import { data } from '@motifx-community/data';
import type { Order } from './orders';

/**
 * A server in a worker: a million orders of 100,000 customers over two years, and the pivot endpoint the REST adapter
 * asks, answering whole pivots and the parts a view reads (`kind`) with the data layer's own memory engine. As a
 * database would, it finds the orders of regions or of customers by an index, and keeps the members it ordered for a
 * while, so the next part of a long list is taken from them.
 */
const REGIONS = ['Marmara', 'Aegean', 'Mediterranean', 'Central Anatolia', 'Black Sea', 'Eastern Anatolia', 'Southeastern Anatolia', 'Thrace'];
const ctx: data.EvaluateContext = { locale: 'en-US', fields: { date: 'date' } };

const NAMES = Array.from({ length: 100_000 }, (_, c) => `Customer ${String(c).padStart(6, '0')}`);
const DAYS = Array.from({ length: 731 }, (_, d) => {
  const day = new Date(2024, 0, 1 + d);
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
});
const orders: Order[] = Array.from({ length: 1_000_000 }, (_, i) => {
  const customer = (i * 7919) % 100_000;
  return { id: i + 1, region: REGIONS[customer % REGIONS.length], customer: NAMES[customer], date: DAYS[(i * 13) % 731], amount: ((i * 104_729) % 90_000) / 100 };
});

/** The orders by the value of a field, for the fields an index is kept on. */
const INDEXED: readonly string[] = ['region', 'customer'];
const indexes = new Map<string, Map<unknown, Order[]>>();

function indexOf(field: string): Map<unknown, Order[]> | null {
  if (!INDEXED.includes(field)) return null;
  let index = indexes.get(field);
  if (!index) {
    index = new Map();
    for (const order of orders) {
      const key = order[field as keyof Order];
      let list = index.get(key);
      if (!list) index.set(key, (list = []));
      list.push(order);
    }
    indexes.set(field, index);
  }
  return index;
}

/**
 * The orders under the members of these paths, found by the index of the deepest level every path reaches; `null`
 * where none can tell (a total, an interval, no index).
 */
function under(levels: readonly data.PivotLevel<Order>[], paths: readonly (readonly unknown[])[]): Order[] | null {
  if (!paths.length) return null;
  const reached = Math.min(...paths.map((path) => path.length));
  for (let k = Math.min(reached, levels.length) - 1; k >= 0; k--) {
    const level = levels[k];
    const index = level.interval === undefined && !level.value ? indexOf(String(level.field)) : null;
    if (index) return [...new Set(paths.map((path) => path[k]))].flatMap((key) => index.get(key) ?? []);
  }
  return null;
}

/** Every member of a parent, ordered, by what was asked: the parts of a long list are taken from it, and counted. */
const ordered = new Map<string, data.PivotSliceResult>();
const LONG = 1000;

/** The children of these members, ordered: the lists not kept in one pass over their orders; the long ones are kept. */
function lists(asked: Omit<data.PivotMembersOptions<Order>, 'slices'>, parents: readonly (readonly unknown[])[]): data.PivotSliceResult[] {
  const { levels, filter, keep, measures, sortBySummary, nonEmpty = false, childCounts = false, descendants = 0 } = asked;
  const same = JSON.stringify([levels, filter, keep, measures, sortBySummary, nonEmpty, childCounts, descendants]);
  const ids = parents.map((parent) => same + JSON.stringify(parent));
  const found = new Map<string, data.PivotSliceResult>();
  const missing = new Map<string, readonly unknown[]>();
  ids.forEach((id, i) => {
    const kept = ordered.get(id);
    if (kept) found.set(id, kept);
    else missing.set(id, parents[i]);
  });
  if (missing.size) {
    const slices = [...missing.values()].map((parent) => ({ parent }));
    const read = data.pivotMembers(under(levels, slices.map((s) => s.parent)) ?? orders, { ...asked, slices }, ctx).slices;
    [...missing.keys()].forEach((id, i) => {
      found.set(id, read[i]);
      if (read[i].total >= LONG) ordered.set(id, read[i]);
      if (ordered.size > 64) ordered.delete(ordered.keys().next().value!);
    });
  }
  return ids.map((id) => found.get(id)!);
}

function members(o: data.PivotMembersOptions<Order>): data.PivotMembersResult {
  if (o.find?.length) return data.pivotMembers(under(o.levels, o.slices.map((s) => s.parent)) ?? orders, o, ctx);
  const all = lists(o, o.slices.map((slice) => slice.parent));
  return {
    slices: o.slices.map(({ parent, skip = 0, take }, i) => ({ parent, total: all[i].total, members: all[i].members.slice(skip, take === undefined ? undefined : skip + take) })),
  };
}

/** How many members stand below each part of the children of members open by default. */
function blocks(o: data.PivotBlocksOptions<Order>): data.PivotBlocksResult {
  const all = lists({ ...o, descendants: o.depth }, o.parents);
  return {
    blocks: o.parents.map((parent, i) => {
      const { total, members } = all[i];
      const size = o.size ?? Math.max(1, total);
      const counts = Array.from({ length: Math.ceil(total / size) }, (_, n) => {
        const part = members.slice(n * size, (n + 1) * size);
        return [part.length, ...Array.from({ length: o.depth }, (_, level) => part.reduce((sum, m) => sum + (m.descendants?.[level] ?? 0), 0))];
      });
      return { parent, total, counts };
    }),
  };
}

function answer(body: Record<string, unknown>): unknown {
  switch (body.kind) {
    case 'members':
      return members(body as unknown as data.PivotMembersOptions<Order>);
    case 'counts': {
      const o = body as unknown as data.PivotCountsOptions<Order>;
      const r = data.pivotCounts(under(o.levels, o.paths) ?? orders, o, ctx);
      return { counts: o.paths.map((path) => ({ path, count: r.childCount(path) })) };
    }
    case 'blocks':
      return blocks(body as unknown as data.PivotBlocksOptions<Order>);
    case 'cells': {
      const o = body as unknown as data.PivotCellsOptions<Order>;
      // The orders of one axis's members hold every crossing: those of the axis that has fewer are counted. A running
      // total adds up the siblings too, in an order that may read their totals: the orders under the members' parents on
      // its axis, and all of them across it.
      const along = new Set(o.running?.map((r) => r.axis));
      const parents = (paths: readonly (readonly unknown[])[]) => paths.map((p) => p.slice(0, -1));
      const byRows = along.has('columns') ? null : under(o.rows, along.has('rows') ? parents(o.rowPaths) : o.rowPaths);
      const byColumns = along.has('rows') ? null : under(o.columns, along.has('columns') ? parents(o.columnPaths) : o.columnPaths);
      const rows = byRows && byColumns ? (byRows.length <= byColumns.length ? byRows : byColumns) : (byRows ?? byColumns ?? orders);
      // As a server answers: the crossings some order falls in, with the running totals asked for.
      return data.pivotCellGroups(rows, o, ctx);
    }
    default:
      return data.pivotGroups(orders, body as data.PivotLoadOptions, ctx);
  }
}

self.onmessage = (e: MessageEvent<{ id: number; body: string }>) => {
  const started = performance.now();
  const body = JSON.stringify(answer(JSON.parse(e.data.body) as Record<string, unknown>));
  self.postMessage({ id: e.data.id, body, ms: performance.now() - started });
};
```

Above, a million orders stand on a server in a worker that answers the REST adapter as an endpoint would, one request at a time; like a database, it finds the orders of regions and customers by an index and keeps the members it ordered. The note under the pivot counts what it answered: with the regions open, the first view takes four requests; with every customer open as well, 400,000 lines, four; with the customers across, three.

The button at the end of the field panel exports the pivot to CSV: it is read whole, a run of rows at a time, the next run read while one is written, and the panel over the table counts the rows ([Export](pivotgrid-export.md#parts)).

## What is read whole

A level open by default (`expanded`, `expandAll`) with a level below it is placed by counts where the adapter provides them (`capabilities.pivotBlocks`: OData with `aggregation`, REST and SOAP with `pivot: { blocks: true }`): the pivot asks how many members stand below each part of its members, which gives every line its place, and reads the members of a part as the view reaches it. Where the adapter does not provide them, such a level has its members read whole with the number of their children: the members open must be known to place the others. A level ordered by a data field is ordered on the server. An order of the browser's own, by `compare` or by texts (`sortBy: 'text'`), would need every member first: read in parts, the members come in the server's order by their values instead, and development is told so; a pivot read whole keeps those orders. A member opened one by one under a member read in parts is found by its place among its parent's children. The values read stay through a new order or layout of the same fields; a new query or new fields read them again.

## Selecting and copying

Cell ranges and the active cell keep their members through the parts that come and go. Ctrl+C and `copy()` read the cells of the ranges first, up to 100,000 of them; past that nothing is copied, and that is told. `copy()` resolves to the text. `onContentReady` gives no result (`null`), and `result` and `layout` stay `null`: no whole result is read.

## Wide pivots

Columns are drawn as rows are: only those in view have cells. Where they are wider than a browser scrolls (past ten million pixels), the scroll is scaled, so 100,000 columns scroll as a hundred do; the example shows it with the customers across.

## A server of your own

A REST endpoint answers the parts as the data layer asks for them, a body with `kind` (`members`, `counts` or `cells`, and `blocks` with `pivot: { blocks: true }`); [Pivots and loading in parts](datalayer-pivot.md#rest) gives each body and answer. Its memory engine computes them over rows a server holds (`pivotMembers`, `pivotCounts`, `pivotCellGroups`, `pivotBlocks`), as the worker above does.

## Feedback

Loading issues…

## Example files

`Parts.tsx`

```tsx
import { reactive } from '@motifx/core';
import { ButtonGroup, PivotGrid, type PivotGridField } from '@motifx-community/ui';
import { ordersSource, type Order } from './orders';

const PLACES = [
  { value: 'down', text: 'Customers down' },
  { value: 'open', text: 'Customers open' },
  { value: 'across', text: 'Customers across' },
];

/**
 * A million orders on a server that computes pivots and their parts: the pivot reads the members and values in view
 * as it scrolls, never the whole result. Across, 100,000 customers take more room than a browser scrolls. Exported, it
 * is read whole, a run of rows at a time.
 */
export default function Parts() {
  const s = reactive({ place: 'down', members: 0, cells: 0, whole: 0, last: 0, exported: '' });
  let started = 0;
  const { source, stop } = ordersSource((e) => {
    if (e.kind === 'cells') s.cells++;
    else if (e.kind === 'whole') s.whole++;
    else s.members++;
    s.last = Math.round(e.ms);
  });
  const amount: PivotGridField<Order> = { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } };
  const fields = (): PivotGridField<Order>[] => {
    if (s.place === 'down') {
      return [
        { field: 'region', title: 'Region', area: 'row', expanded: true },
        { field: 'customer', title: 'Customer', area: 'row' },
        { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'] },
        amount,
      ];
    }
    // Every customer open with its years below: placed by how many stand below each part, read as the view reaches them.
    if (s.place === 'open') {
      return [
        { field: 'region', title: 'Region', area: 'row', expanded: true },
        { field: 'customer', title: 'Customer', area: 'row', expanded: true },
        { field: 'date', title: 'Year', type: 'date', area: 'row', groupInterval: 'year' },
        amount,
      ];
    }
    return [
      { field: 'date', title: 'Date', type: 'date', area: 'row', groupInterval: ['year', 'quarter'] },
      { field: 'customer', title: 'Customer', area: 'column' },
      amount,
    ];
  };

  return (
    <>
      <ButtonGroup label="Customers" items={PLACES} x-model={() => s.place} />
      <PivotGrid
        class="pg-parts"
        style="block-size: 26rem"
        dataSource={source}
        fields={fields}
        label="A million orders, read in parts"
        fieldPanel={{ visible: true }}
        export={{ formats: ['csv'], fileName: 'Orders' }}
        onExporting={() => (started = performance.now())}
        onExported={(e) => (s.exported = `Exported ${e.rows.toLocaleString('en')} rows in ${((performance.now() - started) / 1000).toFixed(1)} s.`)}
        ref={(g: PivotGrid<Order>) => g.motif.setDisposable(stop)}
      />
      <p class="pg-parts-asked" aria-live="polite">
        {() => `Asked for ${s.members} parts of members and ${s.cells} of values, ${s.whole} whole pivots; the last took the server ${s.last} ms.`}
      </p>
      <p class="pg-parts-exported">{() => s.exported}</p>
    </>
  );
}
```

`orders.ts`

```tsx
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
```

`orders-worker.ts`

```tsx
import { data } from '@motifx-community/data';
import type { Order } from './orders';

/**
 * A server in a worker: a million orders of 100,000 customers over two years, and the pivot endpoint the REST adapter
 * asks, answering whole pivots and the parts a view reads (`kind`) with the data layer's own memory engine. As a
 * database would, it finds the orders of regions or of customers by an index, and keeps the members it ordered for a
 * while, so the next part of a long list is taken from them.
 */
const REGIONS = ['Marmara', 'Aegean', 'Mediterranean', 'Central Anatolia', 'Black Sea', 'Eastern Anatolia', 'Southeastern Anatolia', 'Thrace'];
const ctx: data.EvaluateContext = { locale: 'en-US', fields: { date: 'date' } };

const NAMES = Array.from({ length: 100_000 }, (_, c) => `Customer ${String(c).padStart(6, '0')}`);
const DAYS = Array.from({ length: 731 }, (_, d) => {
  const day = new Date(2024, 0, 1 + d);
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
});
const orders: Order[] = Array.from({ length: 1_000_000 }, (_, i) => {
  const customer = (i * 7919) % 100_000;
  return { id: i + 1, region: REGIONS[customer % REGIONS.length], customer: NAMES[customer], date: DAYS[(i * 13) % 731], amount: ((i * 104_729) % 90_000) / 100 };
});

/** The orders by the value of a field, for the fields an index is kept on. */
const INDEXED: readonly string[] = ['region', 'customer'];
const indexes = new Map<string, Map<unknown, Order[]>>();

function indexOf(field: string): Map<unknown, Order[]> | null {
  if (!INDEXED.includes(field)) return null;
  let index = indexes.get(field);
  if (!index) {
    index = new Map();
    for (const order of orders) {
      const key = order[field as keyof Order];
      let list = index.get(key);
      if (!list) index.set(key, (list = []));
      list.push(order);
    }
    indexes.set(field, index);
  }
  return index;
}

/**
 * The orders under the members of these paths, found by the index of the deepest level every path reaches; `null`
 * where none can tell (a total, an interval, no index).
 */
function under(levels: readonly data.PivotLevel<Order>[], paths: readonly (readonly unknown[])[]): Order[] | null {
  if (!paths.length) return null;
  const reached = Math.min(...paths.map((path) => path.length));
  for (let k = Math.min(reached, levels.length) - 1; k >= 0; k--) {
    const level = levels[k];
    const index = level.interval === undefined && !level.value ? indexOf(String(level.field)) : null;
    if (index) return [...new Set(paths.map((path) => path[k]))].flatMap((key) => index.get(key) ?? []);
  }
  return null;
}

/** Every member of a parent, ordered, by what was asked: the parts of a long list are taken from it, and counted. */
const ordered = new Map<string, data.PivotSliceResult>();
const LONG = 1000;

/** The children of these members, ordered: the lists not kept in one pass over their orders; the long ones are kept. */
function lists(asked: Omit<data.PivotMembersOptions<Order>, 'slices'>, parents: readonly (readonly unknown[])[]): data.PivotSliceResult[] {
  const { levels, filter, keep, measures, sortBySummary, nonEmpty = false, childCounts = false, descendants = 0 } = asked;
  const same = JSON.stringify([levels, filter, keep, measures, sortBySummary, nonEmpty, childCounts, descendants]);
  const ids = parents.map((parent) => same + JSON.stringify(parent));
  const found = new Map<string, data.PivotSliceResult>();
  const missing = new Map<string, readonly unknown[]>();
  ids.forEach((id, i) => {
    const kept = ordered.get(id);
    if (kept) found.set(id, kept);
    else missing.set(id, parents[i]);
  });
  if (missing.size) {
    const slices = [...missing.values()].map((parent) => ({ parent }));
    const read = data.pivotMembers(under(levels, slices.map((s) => s.parent)) ?? orders, { ...asked, slices }, ctx).slices;
    [...missing.keys()].forEach((id, i) => {
      found.set(id, read[i]);
      if (read[i].total >= LONG) ordered.set(id, read[i]);
      if (ordered.size > 64) ordered.delete(ordered.keys().next().value!);
    });
  }
  return ids.map((id) => found.get(id)!);
}

function members(o: data.PivotMembersOptions<Order>): data.PivotMembersResult {
  if (o.find?.length) return data.pivotMembers(under(o.levels, o.slices.map((s) => s.parent)) ?? orders, o, ctx);
  const all = lists(o, o.slices.map((slice) => slice.parent));
  return {
    slices: o.slices.map(({ parent, skip = 0, take }, i) => ({ parent, total: all[i].total, members: all[i].members.slice(skip, take === undefined ? undefined : skip + take) })),
  };
}

/** How many members stand below each part of the children of members open by default. */
function blocks(o: data.PivotBlocksOptions<Order>): data.PivotBlocksResult {
  const all = lists({ ...o, descendants: o.depth }, o.parents);
  return {
    blocks: o.parents.map((parent, i) => {
      const { total, members } = all[i];
      const size = o.size ?? Math.max(1, total);
      const counts = Array.from({ length: Math.ceil(total / size) }, (_, n) => {
        const part = members.slice(n * size, (n + 1) * size);
        return [part.length, ...Array.from({ length: o.depth }, (_, level) => part.reduce((sum, m) => sum + (m.descendants?.[level] ?? 0), 0))];
      });
      return { parent, total, counts };
    }),
  };
}

function answer(body: Record<string, unknown>): unknown {
  switch (body.kind) {
    case 'members':
      return members(body as unknown as data.PivotMembersOptions<Order>);
    case 'counts': {
      const o = body as unknown as data.PivotCountsOptions<Order>;
      const r = data.pivotCounts(under(o.levels, o.paths) ?? orders, o, ctx);
      return { counts: o.paths.map((path) => ({ path, count: r.childCount(path) })) };
    }
    case 'blocks':
      return blocks(body as unknown as data.PivotBlocksOptions<Order>);
    case 'cells': {
      const o = body as unknown as data.PivotCellsOptions<Order>;
      // The orders of one axis's members hold every crossing: those of the axis that has fewer are counted. A running
      // total adds up the siblings too, in an order that may read their totals: the orders under the members' parents on
      // its axis, and all of them across it.
      const along = new Set(o.running?.map((r) => r.axis));
      const parents = (paths: readonly (readonly unknown[])[]) => paths.map((p) => p.slice(0, -1));
      const byRows = along.has('columns') ? null : under(o.rows, along.has('rows') ? parents(o.rowPaths) : o.rowPaths);
      const byColumns = along.has('rows') ? null : under(o.columns, along.has('columns') ? parents(o.columnPaths) : o.columnPaths);
      const rows = byRows && byColumns ? (byRows.length <= byColumns.length ? byRows : byColumns) : (byRows ?? byColumns ?? orders);
      // As a server answers: the crossings some order falls in, with the running totals asked for.
      return data.pivotCellGroups(rows, o, ctx);
    }
    default:
      return data.pivotGroups(orders, body as data.PivotLoadOptions, ctx);
  }
}

self.onmessage = (e: MessageEvent<{ id: number; body: string }>) => {
  const started = performance.now();
  const body = JSON.stringify(answer(JSON.parse(e.data.body) as Record<string, unknown>));
  self.postMessage({ id: e.data.id, body, ms: performance.now() - started });
};
```
