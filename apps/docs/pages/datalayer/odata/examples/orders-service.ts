import { customers, orderLines, orders, products, type Order } from './orders';

// An OData v4 service over the orders, running in the page. It reads only the URL it is given, so the
// answer can never contradict the request: the small $filter subset the inspector writes is parsed and
// evaluated here, and a condition outside it answers 400.

/** Splits a `$filter` on its top-level ` and `, leaving quoted text alone. */
function conditions(filter: string): string[] {
  const out: string[] = [];
  let part = '';
  let quoted = false;
  for (let i = 0; i < filter.length; i++) {
    if (filter[i] === "'") quoted = !quoted;
    if (!quoted && filter.startsWith(' and ', i)) {
      out.push(part);
      part = '';
      i += 4;
      continue;
    }
    part += filter[i];
  }
  return [...out, part];
}

const unquote = (text: string) => text.replace(/''/g, "'");

function test(condition: string): (o: Order) => boolean {
  let m = /^contains\(tolower\(city\),'(.*)'\)$/.exec(condition);
  if (m) {
    const value = unquote(m[1]);
    return (o) => o.city.toLowerCase().includes(value);
  }
  m = /^tags\/any\(x: tolower\(x\) eq '(.*)'\)$/.exec(condition);
  if (m) {
    const value = unquote(m[1]);
    return (o) => o.tags.some((tag) => tag.toLowerCase() === value);
  }
  m = /^orderedOn ge (\d{4}-\d{2}-\d{2})$/.exec(condition);
  if (m) {
    const day = m[1];
    return (o) => o.orderedOn >= day;
  }
  throw new Error(`The sample service does not read "${condition}".`);
}

function sorted(rows: Order[], orderby: string): Order[] {
  const m = /^(\w+)( desc)?$/.exec(orderby);
  if (!m) throw new Error(`The sample service does not read "$orderby=${orderby}".`);
  const field = m[1] as keyof Order;
  const sign = m[2] ? -1 : 1;
  return [...rows].sort((a, b) => {
    const [x, y] = [a[field], b[field]];
    return sign * (typeof x === 'number' && typeof y === 'number' ? x - y : String(x) < String(y) ? -1 : x === y ? 0 : 1);
  });
}

function expanded(order: Order, expand: string): Record<string, unknown> {
  const row: Record<string, unknown> = { ...order };
  for (const path of expand ? expand.split(',') : []) {
    if (path === 'customer') {
      row.customer = customers.find((c) => c.id === order.customerId);
    } else if (path === 'lines' || path === 'lines($expand=product)') {
      row.lines = orderLines
        .filter((line) => line.order === order.id)
        .map((line) => (path === 'lines' ? { ...line } : { ...line, product: products.find((p) => p.id === line.product) }));
    } else {
      throw new Error(`The sample service does not read "$expand=${path}".`);
    }
  }
  return row;
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

/** The `fetch` the adapter is given: `asked` sees every URL before it is answered. */
export function ordersService(asked: (url: string) => void) {
  return async (input: string, _init: RequestInit): Promise<Response> => {
    asked(input);
    try {
      const query = new URL(input).searchParams;
      const filter = query.get('$filter');
      let rows = filter ? orders.filter((o) => conditions(filter).every((c) => test(c)(o))) : [...orders];
      const orderby = query.get('$orderby');
      if (orderby) rows = sorted(rows, orderby);
      const total = rows.length;
      const skip = Number(query.get('$skip') ?? 0);
      const top = query.get('$top');
      rows = rows.slice(skip, top === null ? undefined : skip + Number(top));
      const expand = query.get('$expand') ?? '';
      return json({
        '@odata.context': 'https://host/odata/$metadata#Orders',
        ...(query.get('$count') === 'true' ? { '@odata.count': total } : {}),
        value: rows.map((o) => expanded(o, expand)),
      });
    } catch (error) {
      return json({ error: { code: 'NotSupported', message: (error as Error).message } }, 400);
    }
  };
}
