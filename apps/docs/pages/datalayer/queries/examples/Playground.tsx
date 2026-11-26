import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { DataGrid, DropDown, Pagination, Stack, TextBox, type GridColumn } from '@motifx-community/ui';
import { makeOrders, type Order } from './orders';

const FIELDS = ['customer', 'city', 'product', 'orderedOn', 'amount'];
const OPS = ['=', '<>', '<', '<=', '>', '>=', 'contains', 'notcontains', 'startswith', 'endswith', 'isblank', 'isnotblank'];
const PAGE = 8;

const columns: GridColumn<Order>[] = [
  { field: 'id', title: 'No', type: 'number', width: 70, sortable: false },
  { field: 'customer', title: 'Customer', width: 150, flex: 1, sortable: false },
  { field: 'city', title: 'City', width: 110, sortable: false },
  { field: 'product', title: 'Product', width: 110, sortable: false },
  { field: 'orderedOn', title: 'Ordered on', type: 'date', width: 120, sortable: false },
  { field: 'amount', title: 'Amount', type: 'number', width: 100, sortable: false },
];

/** One or two conditions, a sort and a page, run over 240 orders in an ArrayAdapter. */
export default function Playground() {
  const s = reactive({
    field: 'city', op: '=', text: 'Ankara',
    join: 'and', field2: 'amount', op2: '>=', text2: '250',
    sortField: 'amount', sortDir: 'desc' as 'asc' | 'desc',
    page: 1, total: 0, rows: [] as Order[],
  });
  const orders = new data.ArrayAdapter<Order, number>({ data: makeOrders(240), key: 'id', fields: { orderedOn: 'date', amount: 'number' } });

  // The value of a condition: none for the blank tests, a number for the amount field, otherwise the text.
  const valueOf = (field: string, op: string, text: string): unknown =>
    op === 'isblank' || op === 'isnotblank' ? undefined : field === 'amount' ? (text.trim() === '' ? null : Number(text)) : text;
  const condition = (field: string, op: string, text: string) => data.where(field, op as data.FilterOperator, valueOf(field, op, text));
  const filterOf = (): data.FilterExpression => {
    const first = condition(s.field, s.op, s.text);
    if (s.join === 'none') return first;
    const second = condition(s.field2, s.op2, s.text2);
    return (s.join === 'and' ? data.and(first, second) : data.or(first, second))!;
  };

  const lit = (v: unknown) => (typeof v === 'string' ? `'${v}'` : String(v));
  const whereCode = (field: string, op: string, text: string) => {
    const v = valueOf(field, op, text);
    return v === undefined ? `data.where('${field}', '${op}')` : `data.where('${field}', '${op}', ${lit(v)})`;
  };
  const codeText = () => {
    const first = whereCode(s.field, s.op, s.text);
    const filter = s.join === 'none' ? first : `data.${s.join}(\n    ${first},\n    ${whereCode(s.field2, s.op2, s.text2)},\n  )`;
    return `await orders.load({\n  filter: ${filter},\n  sort: [{ field: '${s.sortField}', dir: '${s.sortDir}' }],\n  skip: ${(s.page - 1) * PAGE}, take: ${PAGE}, count: true,\n});`;
  };

  let last = 0;
  const run = async () => {
    const mine = ++last;
    const options: data.LoadOptions = {
      filter: filterOf(),
      sort: [{ field: s.sortField, dir: s.sortDir }],
      skip: (s.page - 1) * PAGE,
      take: PAGE,
      count: true,
    };
    const result = await orders.load(options);
    if (mine !== last) return;
    s.rows = result.rows;
    s.total = result.total ?? 0;
    if (!result.rows.length && s.page > 1) s.page = 1;
  };

  return (
    <div class="dlq-playground" onConfig={(c) => c.bindings.watch(() => void run())}>
      <Stack orientation="horizontal" wrap align="end">
        <DropDown label="Field" items={FIELDS} x-model={() => s.field} />
        <DropDown label="Operator" items={OPS} x-model={() => s.op} />
        <TextBox label="Value" updateOn="input" x-model={() => s.text} enabled={() => s.op !== 'isblank' && s.op !== 'isnotblank'} />
      </Stack>
      <Stack orientation="horizontal" wrap align="end">
        <DropDown label="Join with" items={['none', 'and', 'or']} x-model={() => s.join} />
        <DropDown label="Field" items={FIELDS} x-model={() => s.field2} enabled={() => s.join !== 'none'} />
        <DropDown label="Operator" items={OPS} x-model={() => s.op2} enabled={() => s.join !== 'none'} />
        <TextBox label="Value" updateOn="input" x-model={() => s.text2} enabled={() => s.join !== 'none' && s.op2 !== 'isblank' && s.op2 !== 'isnotblank'} />
      </Stack>
      <Stack orientation="horizontal" wrap align="end">
        <DropDown label="Sort by" items={FIELDS} x-model={() => s.sortField} />
        <DropDown label="Direction" items={['asc', 'desc']} x-model={() => s.sortDir} />
        <output class="dlq-total">{() => `${s.total} matching orders`}</output>
      </Stack>
      <pre class="dlq-code">{() => codeText()}</pre>
      <pre class="dlq-json">{() => JSON.stringify(filterOf(), null, 2)}</pre>
      <DataGrid class="dlq-grid" style="block-size: 19rem" rows={() => s.rows} rowKey="id" columns={columns} label="The page the load returns" locale="en" />
      <Pagination label="Pages of matching orders" total={() => s.total} pageSize={PAGE} x-model={() => s.page} />
    </div>
  );
}
