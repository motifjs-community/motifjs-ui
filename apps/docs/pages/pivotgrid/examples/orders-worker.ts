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

/** Every member of a parent, ordered, by what was asked: the next part of the list is taken from them. */
const ordered = new Map<string, data.PivotSliceResult>();

function members(o: data.PivotMembersOptions<Order>): data.PivotMembersResult {
  if (o.find?.length) return data.pivotMembers(under(o.levels, o.slices.map((s) => s.parent)) ?? orders, o, ctx);
  const { slices, ...asked } = o;
  return {
    slices: slices.map((slice) => {
      const id = JSON.stringify([asked, slice.parent]);
      let all = ordered.get(id);
      if (!all) {
        all = data.pivotMembers(under(o.levels, [slice.parent]) ?? orders, { ...asked, slices: [{ parent: slice.parent }] }, ctx).slices[0];
        ordered.set(id, all);
        if (ordered.size > 64) ordered.delete(ordered.keys().next().value!);
      }
      const skip = slice.skip ?? 0;
      return { parent: slice.parent, total: all.total, members: slice.take === undefined ? all.members.slice(skip) : all.members.slice(skip, skip + slice.take) };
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
    case 'cells': {
      const o = body as unknown as data.PivotCellsOptions<Order>;
      // The orders of one axis's members hold every crossing: those of the axis that has fewer are counted.
      const byRows = under(o.rows, o.rowPaths);
      const byColumns = under(o.columns, o.columnPaths);
      const r = data.pivotCells(byRows && byColumns ? (byRows.length <= byColumns.length ? byRows : byColumns) : (byRows ?? byColumns ?? orders), o, ctx);
      // As a server answers: the crossings some order falls in.
      return o.rowPaths.flatMap((rows) => o.columnPaths.filter((columns) => r.count(rows, columns) > 0).map((columns) => ({ rows, columns, count: r.count(rows, columns), values: r.values(rows, columns) })));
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
