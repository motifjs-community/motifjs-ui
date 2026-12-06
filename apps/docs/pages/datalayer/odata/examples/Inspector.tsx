import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { CheckBox, DateBox, DropDown, NumberBox, Stack, TextBox } from '@motifx-community/ui';
import type { Customer, Product } from './orders';
import { ordersService } from './orders-service';

type Row = Record<string, unknown>;
type Line = { units: number; product: Product };

const TAGS = ['express', 'fragile', 'gift'];
const SORTS = ['orderedOn', 'freight', 'city', 'id'];
const PAGE = 4;

const customerOf = (r: Row) => (r.customer ? (r.customer as Customer).name : '');
const linesOf = (r: Row) => ((r.lines as Line[] | undefined) ?? []).map((l) => `${l.units} × ${l.product.name}`).join(', ');

/** Builds a query from the controls, sends it through the adapter, and shows the URL and the answer. */
export default function Inspector() {
  const s = reactive({
    city: 'ber',
    tag: null as string | null,
    after: null as Date | null,
    sort: 'orderedOn',
    desc: false,
    page: 1 as number | null,
    customer: false,
    lines: false,
    url: '',
    total: 0,
    rows: [] as Row[],
    problem: '',
  });
  const adapter = new data.ODataAdapter<Row, number>({
    url: 'https://host/odata/Orders',
    key: 'id',
    locale: 'en-US',
    fields: { orderedOn: 'date' },
    collections: ['tags'],
    fetch: ordersService((url) => (s.url = decodeURIComponent(url))),
  });

  const send = async () => {
    try {
      const result = await adapter.load({
        filter: data.and(
          data.where('city', 'contains', s.city),
          s.tag === null ? null : data.where('tags', '=', s.tag),
          s.after === null ? null : data.where('orderedOn', '>=', s.after),
        ),
        sort: [{ field: s.sort, dir: s.desc ? 'desc' : 'asc' }],
        skip: ((s.page ?? 1) - 1) * PAGE,
        take: PAGE,
        count: true,
        expand: [...(s.customer ? ['customer'] : []), ...(s.lines ? ['lines.product'] : [])],
      });
      s.rows = result.rows;
      s.total = result.total ?? 0;
      s.problem = '';
    } catch (error) {
      s.rows = [];
      s.total = 0;
      s.problem = (error as Error).message;
    }
  };
  void send();

  return (
    <>
      <Stack orientation="horizontal" wrap align="control">
        <TextBox label="City contains" clearButton x-model={() => s.city} onValueChanged={send} style="inline-size: 9rem" />
        <DropDown label="Has the tag" items={TAGS} clearButton placeholder="any" x-model={() => s.tag} onValueChanged={send} style="inline-size: 9rem" />
        <DateBox label="Ordered on or after" clearButton x-model={() => s.after} onValueChanged={send} style="inline-size: 11rem" />
        <DropDown label="Sort by" items={SORTS} x-model={() => s.sort} onValueChanged={send} style="inline-size: 8.5rem" />
        <NumberBox label="Page" min={1} max={9} x-model={() => s.page} onValueChanged={send} style="inline-size: 6rem" />
        <CheckBox label="Descending" x-model={() => s.desc} onValueChanged={send} />
        <CheckBox label="Expand customer" x-model={() => s.customer} onValueChanged={send} />
        <CheckBox label="Expand lines.product" x-model={() => s.lines} onValueChanged={send} />
      </Stack>
      <pre class="od-url" style="white-space: pre-wrap; overflow-wrap: anywhere; inline-size: 100%; box-sizing: border-box">{() => s.url}</pre>
      <output class="od-problem" style="color: var(--mx-color-danger-fg)" x-wait={() => !s.problem}>
        {() => s.problem}
      </output>
      <div class="table-scroll" style="inline-size: 100%">
        <table class="token-table">
          <thead>
            <tr>
              <th>id</th>
              <th>city</th>
              <th>orderedOn</th>
              <th>freight</th>
              <th>tags</th>
              <th>customer</th>
              <th>lines</th>
            </tr>
          </thead>
          <tbody>
            {() =>
              s.rows.map((r) => (
                <tr key={r.id as number}>
                  <td>{String(r.id)}</td>
                  <td>{String(r.city)}</td>
                  <td>{String(r.orderedOn)}</td>
                  <td>{String(r.freight)}</td>
                  <td>{(r.tags as string[]).join(', ')}</td>
                  <td>{customerOf(r)}</td>
                  <td>{linesOf(r)}</td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>
      <output class="od-total">{() => `@odata.count: ${s.total} matching rows · the page shows ${s.rows.length}`}</output>
    </>
  );
}
