import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { CheckBox, Pagination, Stack } from '@motifx-community/ui';
import { makeOrders, type Order } from './orders';

interface Line {
  key: string;
  depth: number;
  text: string;
}

const GROUPS_A_PAGE = 3;

/** The orders grouped by city, and inside each city by product, with group summaries and the query's own summary. */
export default function Groups() {
  const s = reactive({ second: true, page: 1, lines: [] as Line[], groupCount: 0, rowCount: 0, summary: '' });
  const orders = new data.ArrayAdapter<Order, number>({ data: makeOrders(240), key: 'id', fields: { orderedOn: 'date', amount: 'number' } });

  // One line per group, nested levels indented: the shape of `groups` as text.
  const lines = (groups: data.RowGroup<Order>[], depth: number, at: string): Line[] =>
    groups.flatMap((g) => {
      const key = `${at}/${String(g.key)}`;
      const sum = (g.summary?.[0] as number) ?? 0;
      const line = { key, depth, text: `${g.field}: ${JSON.stringify(g.key)} · count ${g.count} · summary [${sum.toFixed(2)}]` };
      return [line, ...(g.groups ? lines(g.groups, depth + 1, key) : [])];
    });

  let last = 0;
  const run = async () => {
    const mine = ++last;
    const result = await orders.load({
      group: s.second ? [{ field: 'city' }, { field: 'product' }] : [{ field: 'city' }],
      groupSummary: [{ type: 'sum', field: 'amount' }],
      summary: [{ type: 'count' }, { type: 'sum', field: 'amount' }, { type: 'avg', field: 'amount' }],
      skip: (s.page - 1) * GROUPS_A_PAGE,
      take: GROUPS_A_PAGE,
      count: true,
    });
    if (mine !== last) return;
    s.lines = lines(result.groups ?? [], 0, '');
    s.groupCount = result.groupCount ?? 0;
    s.rowCount = result.rows.length;
    const [count, sum, avg] = result.summary as number[];
    s.summary = `summary: [${count}, ${sum.toFixed(2)}, ${avg.toFixed(2)}] (count, sum and avg of the amounts of all 240 orders)`;
  };

  return (
    <div class="dlq-groups" onConfig={(c) => c.bindings.watch(() => void run())}>
      <Stack orientation="horizontal" wrap align="center">
        <CheckBox label="Group by product inside each city" x-model={() => s.second} />
        <output class="dlq-groups-rows">{() => `rows holds the ${s.rowCount} rows of these groups, in group order`}</output>
      </Stack>
      <ul class="dlq-groups-list" aria-label="The groups of the result">
        {s.lines.map((l) => (
          <li key={l.key} style={`padding-inline-start: ${l.depth * 1.5}rem`}>
            {l.text}
          </li>
        ))}
      </ul>
      <output class="dlq-groups-summary">{() => s.summary}</output>
      <Pagination label="Top-level groups" total={() => s.groupCount} pageSize={GROUPS_A_PAGE} x-model={() => s.page} />
    </div>
  );
}
