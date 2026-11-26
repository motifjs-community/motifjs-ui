import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Button, Stack } from '@motifx-community/ui';
import { prettyXml } from './pretty-xml';
import { OrderService, SHOP, type Order } from './wcf-order-service';

const CUSTOMERS = ['Nora Flint', 'Omar Sayan', 'Petra Lund'];

/** Loads, inserts and updates orders through a WCF-style service in the page, showing each envelope pair. */
export default function Envelopes() {
  const service = new OrderService();
  const s = reactive({ rows: [] as Order[], sent: '', received: '', note: 'Loading…' });
  let added = 0;

  const orders = new data.SoapAdapter<Order, number>({
    url: 'https://host/OrderService.svc',
    key: 'Id',
    contract: 'IOrderService',
    dataNamespace: SHOP,
    fields: { Id: 'number', Version: 'number', Amount: 'number', Shipped: 'boolean', 'Lines.Quantity': 'number' },
    firstFields: ['Id', 'Version'],
    lists: { Lines: 'OrderLine' },
    operations: {
      load: { name: 'GetAllOrders' },
      insert: { name: 'AddOrder', args: (order) => ({ order }) },
      update: { name: 'UpdateOrder', args: (id, changes, original) => ({ order: { ...original, ...changes, Id: id } }) },
    },
    // The service runs in the page: this fetch hands it the envelope and notes both sides.
    fetch: async (url, init) => {
      const headers = new Headers(init.headers);
      s.sent = `POST ${url}\nContent-Type: ${headers.get('Content-Type')}\nSOAPAction: ${headers.get('SOAPAction')}\n\n${prettyXml(String(init.body))}`;
      const { status, body } = service.answer(String(init.body));
      s.received = `HTTP ${status}\nContent-Type: text/xml; charset=utf-8\n\n${prettyXml(body)}`;
      return new Response(body, { status, headers: { 'content-type': 'text/xml; charset=utf-8' } });
    },
  });

  const run = async (operation: () => Promise<string>) => {
    try {
      s.note = await operation();
    } catch (error) {
      s.note = error instanceof data.DataError ? `${error.code}: ${error.plainMessage}` : String(error);
    }
    s.rows = service.orders.map((o) => ({ ...o, Lines: o.Lines.map((l) => ({ ...l })) }));
  };

  const load = () =>
    run(async () => {
      const { rows } = await orders.load();
      return `Loaded ${rows.length} orders.`;
    });
  const insert = () =>
    run(async () => {
      const row = await orders.insert({ Id: 0, Version: 0, Customer: CUSTOMERS[added++ % CUSTOMERS.length], Amount: 60, Shipped: false, Lines: [{ Product: 'Lamp', Quantity: 1 }] });
      return `Added order ${row.Id}.`;
    });
  const update = () =>
    run(async () => {
      const row = s.rows[0];
      const saved = await orders.update(row.Id, { Amount: row.Amount + 25, Shipped: true }, { original: row });
      return `Updated order ${row.Id}; the service wrote version ${saved.Version}.`;
    });
  const invalid = () =>
    run(async () => {
      const row = s.rows[0];
      await orders.update(row.Id, { Customer: '' }, { original: row });
      return 'Saved.';
    });

  void load();

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Load" variant="outline" onclick={load} />
        <Button text="Add an order" variant="outline" onclick={insert} />
        <Button text="Ship the first order" variant="outline" onclick={update} enabled={() => s.rows.length > 0} />
        <Button text="Send an empty customer" variant="outline" onclick={invalid} enabled={() => s.rows.length > 0} />
        <output class="soap-note">{() => s.note}</output>
      </Stack>
      <table class="token-table soap-rows">
        <thead>
          <tr>
            <th>Id</th>
            <th>Version</th>
            <th>Customer</th>
            <th>Amount</th>
            <th>Shipped</th>
            <th>Lines</th>
          </tr>
        </thead>
        <tbody>
          {s.rows.map((o) => (
            <tr key={o.Id}>
              <td>{o.Id}</td>
              <td>{o.Version}</td>
              <td>{o.Customer}</td>
              <td>{o.Amount}</td>
              <td>{String(o.Shipped)}</td>
              <td>{o.Lines.map((l) => `${l.Product} × ${l.Quantity}`).join(', ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(22rem, 1fr)); gap: var(--mx-space-3); inline-size: 100%">
        <pre tabindex="0" aria-label="The request" style="max-block-size: 20rem; overflow: auto; margin: 0">{() => s.sent}</pre>
        <pre tabindex="0" aria-label="The answer" style="max-block-size: 20rem; overflow: auto; margin: 0">{() => s.received}</pre>
      </div>
    </>
  );
}
