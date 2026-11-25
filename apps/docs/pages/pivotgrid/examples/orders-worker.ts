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
