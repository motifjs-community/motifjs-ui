import { data } from '@motifx-community/data';
import type { Order } from './orders';

/** One request as the service saw it: the method, the URL decoded, the body, and the status it answered. */
export interface ServiceCall {
  id: number;
  method: string;
  url: string;
  body?: string;
  status: number;
}

let callId = 0;

/**
 * A REST service in the page at `/api/orders`: it answers the default protocol from orders in memory,
 * computing each load with the data layer's memory engine, and reports every call. Nothing leaves the page.
 */
export function ordersService(rows: Order[], report: (call: ServiceCall) => void) {
  let nextId = rows.length + 1;
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

  return async (input: string, init: RequestInit): Promise<Response> => {
    const url = new URL(input, location.origin);
    const answer = (response: Response) => {
      report({ id: ++callId, method: init.method ?? 'GET', url: decodeURIComponent(input), body: init.body ? String(init.body) : undefined, status: response.status });
      return response;
    };

    if (url.pathname === '/api/orders' && init.method === 'GET') {
      const q = url.searchParams;
      const sort = q
        .get('sort')
        ?.split(',')
        .map((s): data.SortItem => (s.startsWith('-') ? { field: s.slice(1), dir: 'desc' } : { field: s, dir: 'asc' }));
      const result = data.queryArray(rows, {
        filter: q.has('filter') ? JSON.parse(q.get('filter')!) : undefined,
        sort,
        skip: q.has('skip') ? Number(q.get('skip')) : undefined,
        take: q.has('take') ? Number(q.get('take')) : undefined,
        count: q.get('count') === 'true',
      });
      return answer(json({ rows: result.rows, total: result.total }));
    }
    if (url.pathname === '/api/orders' && init.method === 'POST') {
      const row = { ...(JSON.parse(String(init.body)) as Order), id: nextId++ };
      rows.push(row);
      return answer(json(row, 201));
    }

    const id = Number(url.pathname.slice('/api/orders/'.length));
    const row = rows.find((r) => r.id === id);
    if (!row) return answer(json({ message: `No order ${id}.` }, 404));
    if (init.method === 'GET') return answer(json(row));
    if (init.method === 'PATCH') return answer(json(Object.assign(row, JSON.parse(String(init.body)))));
    rows.splice(rows.indexOf(row), 1);
    return answer(new Response(null, { status: 204 }));
  };
}
