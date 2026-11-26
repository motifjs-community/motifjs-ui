// An OData v4 service with two orders, running in the page: writes save only over the version named in
// If-Match, and a $batch body is read part by part, a change set as one unit.

interface Stored {
  id: number;
  customer: string;
  freight: number;
  version: number;
}

interface Answer {
  status: number;
  statusText: string;
  headers?: Record<string, string>;
  body?: unknown;
}

interface BatchPart {
  contentId: string;
  method: string;
  url: string;
  headers: Record<string, string>;
  body?: string;
}

const fail = (status: number, statusText: string, message: string): Answer => ({ status, statusText, body: { error: { code: '', message } } });
const splitOnce = (text: string, mark: string): [string, string] => {
  const at = text.indexOf(mark);
  return at < 0 ? [text, ''] : [text.slice(0, at), text.slice(at + mark.length)];
};
const boundaryOf = (contentType: string) => /boundary="?([^";\s]+)"?/i.exec(contentType)?.[1] ?? '';

export class WriteService {
  private readonly rows = new Map<number, Stored>([
    [1, { id: 1, customer: 'Elif Demir', freight: 42.5, version: 1 }],
    [2, { id: 2, customer: 'Can Yılmaz', freight: 18, version: 1 }],
  ]);

  constructor(private readonly asked: (method: string, url: string, headers: Headers, body: string | undefined) => void) {}

  /** Another session saves the row: its version moves on. */
  changeElsewhere(id: number): void {
    const row = this.rows.get(id)!;
    row.freight = Math.round((row.freight + 2.5) * 100) / 100;
    row.version++;
  }

  row(id: number): Record<string, unknown> {
    return this.entity(this.rows.get(id)!);
  }

  readonly fetch = async (input: string, init: RequestInit): Promise<Response> => {
    const headers = new Headers(init.headers);
    const body = init.body === undefined || init.body === null ? undefined : String(init.body);
    this.asked(init.method ?? 'GET', input, headers, body);
    if (new URL(input).pathname.endsWith('/$batch')) return this.batch(body ?? '', headers.get('content-type') ?? '');
    const record: Record<string, string> = {};
    headers.forEach((value, name) => (record[name] = value));
    const a = this.answer(init.method ?? 'GET', input, record, body);
    const head = { ...(a.body === undefined ? {} : { 'content-type': 'application/json' }), ...a.headers };
    return new Response(a.body === undefined ? null : JSON.stringify(a.body), { status: a.status, statusText: a.statusText, headers: head });
  };

  private entity(row: Stored): Record<string, unknown> {
    return { '@odata.etag': `W/"${row.version}"`, id: row.id, customer: row.customer, freight: row.freight };
  }

  // What would stop this request; null when it saves.
  private trouble(method: string, row: Stored | undefined, headers: Record<string, string>): Answer | null {
    if (!row) return fail(404, 'Not Found', 'No order with this key.');
    if (method !== 'PATCH' && method !== 'GET') return fail(405, 'Method Not Allowed', `This service does not take ${method}.`);
    if (method === 'GET') return null;
    const ifMatch = headers['if-match'];
    if (!ifMatch) return fail(428, 'Precondition Required', 'This service saves only over a version: send If-Match.');
    if (ifMatch !== `W/"${row.version}"`) return fail(412, 'Precondition Failed', 'The order was changed by someone else.');
    return null;
  }

  private answer(method: string, url: string, headers: Record<string, string>, body: string | undefined): Answer {
    const id = Number(/\((\d+)\)/.exec(new URL(url).pathname)?.[1]);
    const row = this.rows.get(id);
    const stopped = this.trouble(method, row, headers);
    if (stopped || !row) return stopped ?? fail(404, 'Not Found', 'No order with this key.');
    if (method === 'GET') return { status: 200, statusText: 'OK', body: this.entity(row) };
    const changes = JSON.parse(body ?? '{}') as Partial<Stored>;
    if (typeof changes.freight === 'number') row.freight = changes.freight;
    if (typeof changes.customer === 'string') row.customer = changes.customer;
    row.version++;
    if ((headers.prefer ?? '').includes('return=representation')) return { status: 200, statusText: 'OK', body: this.entity(row) };
    return { status: 204, statusText: 'No Content', headers: { ETag: `W/"${row.version}"` } };
  }

  private parts(body: string, boundary: string): string[] {
    return body
      .split(`--${boundary}`)
      .slice(1)
      .filter((part) => !part.startsWith('--'));
  }

  private request(part: string): BatchPart {
    const [outerHead, rest] = splitOnce(part.replace(/^\r\n/, ''), '\r\n\r\n');
    const contentId = /content-id:\s*(\S+)/i.exec(outerHead)?.[1] ?? '';
    const [head, reqBody] = splitOnce(rest, '\r\n\r\n');
    const lines = head.split('\r\n');
    const [method, url] = lines[0].split(' ');
    const headers: Record<string, string> = {};
    for (const line of lines.slice(1)) {
      const colon = line.indexOf(':');
      if (colon > 0) headers[line.slice(0, colon).trim().toLowerCase()] = line.slice(colon + 1).trim();
    }
    return { contentId, method, url, headers, body: reqBody.trim() || undefined };
  }

  private httpPart(a: Answer, contentId: string): string {
    const head = { ...(a.body === undefined ? {} : { 'Content-Type': 'application/json' }), ...a.headers };
    const lines = ['Content-Type: application/http', `Content-ID: ${contentId}`, '', `HTTP/1.1 ${a.status} ${a.statusText}`];
    for (const [name, value] of Object.entries(head)) lines.push(`${name}: ${value}`);
    return [...lines, '', a.body === undefined ? '' : JSON.stringify(a.body)].join('\r\n');
  }

  private multipart(parts: string[], boundary: string): string {
    return parts.map((part) => `--${boundary}\r\n${part}\r\n`).join('') + `--${boundary}--\r\n`;
  }

  private batch(body: string, contentType: string): Response {
    const outer = this.parts(body, boundaryOf(contentType));
    const changeset = outer.length === 1 && /multipart\/mixed/i.test(splitOnce(outer[0], '\r\n\r\n')[0]);
    const requests = changeset ? this.parts(splitOnce(outer[0], '\r\n\r\n')[1], boundaryOf(splitOnce(outer[0], '\r\n\r\n')[0])).map((p) => this.request(p)) : outer.map((p) => this.request(p));
    let answered: string;
    const stopped = changeset ? requests.map((r) => this.trouble(r.method, this.rows.get(Number(/\((\d+)\)/.exec(r.url)?.[1])), r.headers)).find((a) => a !== null) : null;
    if (stopped) {
      // A failed change set answers once for all of its changes.
      answered = this.multipart([this.httpPart(stopped, '1')], 'response_1');
    } else {
      const parts = requests.map((r) => this.httpPart(this.answer(r.method, r.url, r.headers, r.body), r.contentId));
      answered = changeset ? this.multipart([`Content-Type: multipart/mixed; boundary=cs_1\r\n\r\n${this.multipart(parts, 'cs_1').trimEnd()}`], 'response_1') : this.multipart(parts, 'response_1');
    }
    return new Response(answered, { status: 200, statusText: 'OK', headers: { 'content-type': 'multipart/mixed; boundary=response_1' } });
  }
}
