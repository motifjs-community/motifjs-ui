import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { PivotGrid, type PivotGridField } from '@motifx-community/ui';
import { answerPivot, salesRows, type SaleRow } from './sales-endpoint';

const fields: PivotGridField<SaleRow>[] = [
  { field: 'region', title: 'Region', area: 'row', expanded: true },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'date', title: 'Year', type: 'date', area: 'column', groupInterval: 'year' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
];

// One line per request, from its body.
function describe(body: Record<string, unknown>): string {
  switch (body.kind) {
    case 'members': {
      const slices = body.slices as { parent: unknown[]; skip?: number; take?: number }[];
      return `members: ${slices.length} slice(s), parents on level ${(slices[0]?.parent ?? []).length}${body.descendants ? `, descendants ${body.descendants}` : ''}`;
    }
    case 'counts':
      return `counts: ${(body.paths as unknown[]).length} path(s)`;
    case 'cells':
      return `cells: ${(body.rowPaths as unknown[]).length} row × ${(body.columnPaths as unknown[]).length} column paths`;
    case 'blocks':
      return `blocks: ${(body.parents as unknown[]).length} parent(s), depth ${body.depth}`;
    default:
      return 'a whole pivot';
  }
}

/** A REST pivot endpoint served in the page: `fetch` answers each body with the memory engine, and the log names its kind. */
export default function Endpoint() {
  const s = reactive({ asked: 0, requests: [] as { id: number; text: string }[] });

  const fetch = async (_url: string, init: RequestInit): Promise<Response> => {
    if (!init.body) return new Response(JSON.stringify(salesRows), { status: 200, headers: { 'content-type': 'application/json' } });
    const body = JSON.parse(String(init.body)) as Record<string, unknown>;
    s.requests.unshift({ id: ++s.asked, text: describe(body) });
    if (s.requests.length > 6) s.requests.pop();
    return new Response(JSON.stringify(answerPivot(body)), { status: 200, headers: { 'content-type': 'application/json' } });
  };

  const adapter = new data.RestAdapter<SaleRow, number>({
    url: '/sales',
    key: 'id',
    fields: { date: 'date' },
    pivot: { url: '/sales/pivot', blocks: true },
    fetch,
  });
  const source = new data.DataSource<SaleRow, number>({ adapter });

  return (
    <>
      <PivotGrid style="block-size: 24rem" dataSource={source} fields={fields} label="Sales from a pivot endpoint served in the page" />
      <p class="dl-pivot-asked" aria-live="polite">
        {() => `The endpoint answered ${s.asked} request(s), the newest first:`}
      </p>
      <ol class="dl-pivot-log" aria-label="Pivot requests">
        {s.requests.map((r) => (
          <li key={r.id}>{r.text}</li>
        ))}
      </ol>
    </>
  );
}
