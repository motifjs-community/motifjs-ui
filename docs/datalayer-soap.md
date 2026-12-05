# Data layer: SOAP and WCF

> Data layer · @motifx-community/data 0.1.0-beta.3

`SoapAdapter` loads and saves rows through a SOAP service, such as a WCF `.svc` endpoint. Each part of the adapter contract calls a service operation, and what the service does not do itself runs in memory.

## Creating a SOAP adapter

The adapter takes the service address, the namespaces its envelopes are written with, and the operations each part of the contract calls. `key` and `fields` are the options [every adapter takes](datalayer-api.md); the declared `number` and `boolean` fields matter here, because XML carries no types.

```tsx
import { data } from '@motifx-community/data';

const orders = new data.SoapAdapter<Order, number>({
  url: 'https://host/OrderService.svc',
  contract: 'IOrderService',
  dataNamespace: 'http://schemas.datacontract.org/2004/07/Shop',
  key: 'Id',
  fields: { Id: 'number', Version: 'number', Amount: 'number', Shipped: 'boolean', 'Lines.Quantity': 'number' },
  firstFields: ['Id', 'Version'],
  lists: { Lines: 'OrderLine', Tags: 'string' },
  operations: {
    load: { name: 'GetAllOrders' },
    byKey: { name: 'GetOrder', args: (id) => ({ id }) },
    insert: { name: 'AddOrder', args: (order) => ({ order }) },
    update: { name: 'UpdateOrder', args: (id, changes, original) => ({ order: { ...original, ...changes, Id: id } }) },
    remove: { name: 'DeleteOrder', args: (id) => ({ id }) },
  },
});
```

`namespace` is the service namespace and defaults to `http://tempuri.org/`, the WCF default. `contract` is the service contract name; the default SOAP action of an operation is `namespace` + `contract/` + the operation name. `dataNamespace` is the namespace object fields are written in, which WCF derives from the CLR namespace of the data contract as `http://schemas.datacontract.org/2004/07/<CLR namespace>`; it defaults to `namespace`. `firstFields` and `lists` describe how objects are written and read ([How objects are written](#serialization)).

## Operations

SOAP has no query language: each part of the adapter contract (`load`, `byKey`, `insert`, `update`, `remove`, `save`) calls the operation it names in `operations`, with the arguments its `args` function returns, keyed by parameter name and in the operation's parameter order. A part without an operation is provided another way where one exists: without `byKey` the row is asked from `load` with a filter on the key, and a change that `insert`, `update` or `remove` does not cover is sent through `save`; a write without either operation fails as unsupported (`MJD301`).

The adapter reads the response envelope the way WCF writes it: the body holds a `NameResponse` element with a `NameResult` element inside, whose content is handed to the operation's `read` as plain values, objects and arrays. Without `read`, each part has a default: `load` takes the result as the list of rows; `byKey` takes the result object as the row and a `nil` result as no row; `insert` takes the saved row, or, when the operation returns only the new key, puts it into the key field; `update` takes the saved row; the result of `remove` is ignored.

`load.handles` names what the load operation does itself: `filter`, `sort`, `paging`, `count`, `select`, `group` and `summary`. Everything `handles` does not name runs in memory: the adapter loads what the operation returns, then filters, sorts and pages it in the browser ([queries](datalayer-queries.md)). With `handles`, `args` receives the load options and sends what the operation needs, and `read` returns `{ rows, total }`:

```tsx
operations: {
  load: {
    name: 'GetOrders',
    handles: ['paging', 'sort', 'count'],
    args: (o) => ({ skip: o.skip ?? 0, take: o.take ?? 0, sortBy: o.sort?.[0]?.field ?? null, descending: o.sort?.[0]?.dir === 'desc' }),
    read: (r) => {
      const page = r as { Items: Order[]; Total: number };
      return { rows: page.Items, total: page.Total };
    },
  },
},
lists: { Items: 'Order' },
```

A `save` operation sends many changes in one call ([save modes](datalayer-changes.md)), and the `params` of a call are appended to `url` as query parameters.

## A WCF service in the page

The service below runs in the page: the adapter's `fetch` option hands it each request envelope, and the service reads it with `DOMParser`, runs the operation against orders in memory and answers as a WCF service would, including a fault for an invalid change. The panes show the request envelope the adapter sent and the response envelope the service answered, pretty-printed.

```tsx
/** An XML document with one element per line, indented, for reading; text stays escaped. */
export function prettyXml(xml: string): string {
  const declaration = xml.startsWith('<?xml') ? `${xml.slice(0, xml.indexOf('?>') + 2)}\n` : '';
  const root = new DOMParser().parseFromString(xml, 'text/xml').documentElement;
  return declaration + writeElement(root, 0);
}

function writeElement(element: Element, depth: number): string {
  const pad = '  '.repeat(depth);
  const attributes = Array.from(element.attributes)
    .map((a) => ` ${a.name}="${escapeXml(a.value)}"`)
    .join('');
  const name = element.tagName;
  if (element.firstElementChild) {
    const children = Array.from(element.children)
      .map((c) => writeElement(c, depth + 1))
      .join('\n');
    return `${pad}<${name}${attributes}>\n${children}\n${pad}</${name}>`;
  }
  if (!element.childNodes.length) return `${pad}<${name}${attributes}/>`;
  return `${pad}<${name}${attributes}>${escapeXml(element.textContent ?? '')}</${name}>`;
}

function escapeXml(text: string): string {
  return text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
}
```

The insert envelope shows the serialization rules at work: `Id` and `Version` first (`firstFields`), the other fields in alphabetical order, and the order lines as `OrderLine` items of the `Lines` element (`lists`). The invalid change comes back as a SOAP fault, which the adapter turns into an `MJD202` error.

## How objects are written

Objects in `args` are written the way WCF's `DataContractSerializer` reads them: every field is an element in `dataNamespace`, the fields come in alphabetical order, and the fields of a base class come first; `firstFields` names them, in their order. The order matters: `DataContractSerializer` reads fields in order and silently skips one that arrives out of order, so a value is lost without an error when `firstFields` is missing or wrong.

```tsx
<AddOrder xmlns="http://tempuri.org/" xmlns:i="http://www.w3.org/2001/XMLSchema-instance"
    xmlns:d="http://schemas.datacontract.org/2004/07/Shop"
    xmlns:arr="http://schemas.microsoft.com/2003/10/Serialization/Arrays">
  <order>
    <d:Id>0</d:Id>
    <d:Version>0</d:Version>
    <d:Amount>62.5</d:Amount>
    <d:Customer>Nora Flint</d:Customer>
    <d:Lines>
      <d:OrderLine>
        <d:Product>Lamp</d:Product>
        <d:Quantity>1</d:Quantity>
      </d:OrderLine>
    </d:Lines>
    <d:Note i:nil="true"/>
    <d:Tags>
      <arr:string>new</arr:string>
    </d:Tags>
  </order>
</AddOrder>
```

`lists` gives the element name of the items of every field that is a list: `{ Lines: 'OrderLine', Tags: 'string' }`. Writing a list requires its entry (`MJD302` without one); reading uses it so that a list of one item, or of none, stays a list, because XML alone cannot tell them apart. Items that are plain values (`string`, `int`, `boolean`, …) are written in the WCF arrays namespace.

`null` is written as `i:nil="true"` and read back as `null`; a field that is `undefined` is left out. A `Date` is written in ISO format. Reading converts the fields declared `number` and `boolean` from text, and a path such as `Lines.Quantity` reaches into every item of a list; `readRow` then changes each row where more is needed.

`serializer: 'xml'` is for ASMX and other `XmlSerializer` services: everything is written in the service namespace, without prefixes, and the fields keep the order given.

## Bindings

The adapter sends SOAP 1.1 by default, as WCF's `basicHttpBinding` expects it: the envelope goes as `text/xml` with the action in the `SOAPAction` header. `version: '1.2'` sends `application/soap+xml` with the action in the content type, and `addressing: true` adds the WS-Addressing headers (`Action`, `MessageID`, `ReplyTo`, `To`); together they match `wsHttpBinding` without security.

`soapHeader` returns XML for the envelope's `Header`, such as a security token, and is called with the operation name:

```tsx
soapHeader: (operation) => `<Token xmlns="urn:example:auth">${token}</Token>`,
```

## Faults

A `Fault` in the response body becomes the error of the call, whatever the HTTP status; some services answer faults with status 200. A fault whose code is `Client` (SOAP 1.1) or `Sender` (SOAP 1.2) says the request was rejected and becomes `MJD202`; every other code becomes `MJD201`. The error's `details` holds the fault as a [`SoapFault`](#api): its code without the namespace prefix, the most specific SOAP 1.2 subcode, the message, and the detail read like a result. The [shared reference](datalayer-api.md) describes the `DataError` codes.

`readFault` maps a fault to an error of your own; returning nothing keeps the default. An answer that is no SOAP envelope fails as `MJD104`.

```tsx
readFault: (fault, operation) => {
  const kind = (fault.detail as { OrderFault?: { Kind?: string } } | undefined)?.OrderFault?.Kind;
  if (kind === 'NotFound') return data.DataError.create('MJD204', { operation, message: fault.message });
},
```

## Versions and concurrency

`update` and `remove` receive `original`, the row as it was read; [saving through a change tracker](datalayer-changes.md) passes it with each change. Most WCF services take the whole row, so the `update` arguments merge `original` and the changes; a version field the service checks (`Version` above) then travels with them, and a row changed elsewhere since it was read comes back as a fault. The example's service rejects a stale `Version` this way and answers every saved row with the version it wrote.

## The service side

The adapter configuration on this page matches the WCF service below: the CLR namespace `Shop` gives `dataNamespace`, the base class `Entity` gives `firstFields`, and the collection members give `lists`. `[FaultContract]` declares the detail type faults carry, which `readFault` can read.

```tsx
using System.Runtime.Serialization;
using System.ServiceModel;

namespace Shop;

[ServiceContract]
public interface IOrderService
{
    [OperationContract]
    List<Order> GetAllOrders();

    [OperationContract]
    Order? GetOrder(int id);

    [OperationContract]
    [FaultContract(typeof(OrderFault))]
    Order AddOrder(Order order);

    [OperationContract]
    [FaultContract(typeof(OrderFault))]
    Order UpdateOrder(Order order);

    [OperationContract]
    [FaultContract(typeof(OrderFault))]
    void DeleteOrder(int id);
}

[DataContract]
public class Entity
{
    [DataMember] public int Id { get; set; }
    [DataMember] public int Version { get; set; }
}

[DataContract]
public class Order : Entity
{
    [DataMember] public string Customer { get; set; } = "";
    [DataMember] public decimal Amount { get; set; }
    [DataMember] public bool Shipped { get; set; }
    [DataMember] public string? Note { get; set; }
    [DataMember] public List<string> Tags { get; set; } = [];
    [DataMember] public List<OrderLine> Lines { get; set; } = [];
}

[DataContract]
public class OrderLine
{
    [DataMember] public string Product { get; set; } = "";
    [DataMember] public int Quantity { get; set; }
}

[DataContract]
public class OrderFault
{
    [DataMember] public string Kind { get; set; } = "";
    [DataMember] public string? Field { get; set; }
}
```

## Pivots

A `pivot` operation computes pivots, whole and in parts, with the same bodies and answers as a REST pivot endpoint. It is called with two parameters, `kind` and `body`: `body` is the JSON text of the body REST would send for that kind, and the operation answers the JSON text of the REST answer; JSON goes as plain text because XML carries no types. `args` and `read` change both sides; `window: false` is for an operation that answers whole pivots only, and `blocks: true` says it answers block counts and descendants too. Without a `pivot` operation, pivots are grouped in memory from the loaded rows. [Pivots and loading in parts](datalayer-pivot.md#soap) gives the bodies and the answers.

## Requests

`SoapAdapter` is an HTTP adapter: `fetch`, `headers`, `credentials`, `beforeSend`, `afterReceive`, `timeoutMs`, `retry`, `resilience`, `readError` and `errorTextLength` work as for every HTTP adapter and are described with [the REST adapter](datalayer-rest.md#requests).

## API reference

The options of `SoapAdapterOptions` beyond [the shared adapter options](datalayer-api.md) and [the HTTP options](datalayer-rest.md#requests):

| Option | Default | Description |
| --- | --- | --- |
| `url` | — | The service address the envelopes are posted to: `https://host/OrderService.svc`. |
| `operations` | — | The service operation each part of the adapter contract calls ([`SoapOperations`](#api)). |
| `namespace` | `'http://tempuri.org/'` | The service namespace; the default is what WCF uses when the contract sets none. |
| `contract` | — | The service contract name (`IOrderService`), part of the default SOAP action. |
| `version` | `'1.1'` | The SOAP version: `'1.1'` (`basicHttpBinding`) or `'1.2'`. |
| `addressing` | `false` | Adds WS-Addressing headers, for bindings that need them (`wsHttpBinding` without security). |
| `serializer` | `'datacontract'` | How the service reads objects: `'datacontract'` (WCF) or `'xml'` (ASMX, `XmlSerializer`). See [How objects are written](#serialization). |
| `dataNamespace` | `namespace` | The namespace of object fields: `http://schemas.datacontract.org/2004/07/<CLR namespace>`. |
| `firstFields` | `[]` | The fields written before the others, in this order: the fields of a base class, which WCF reads first. |
| `lists` | `{}` | The fields that are lists, with the element name of their items: `{ Lines: 'OrderLine', Tags: 'string' }`. |
| `soapHeader` | — | Returns XML for the envelope's `Header`, such as a security token; called with the operation name. |
| `readFault` | — | Turns a fault into an error of your own; returning nothing keeps the default (see [Faults](#faults)). |
| `readRow` | — | Changes each row read from the service, after declared `number` and `boolean` fields are converted. |

### SoapOperations

The second column says what the adapter does when the operation is not given.

| Operation | Without it | Description |
| --- | --- | --- |
| `load` | — | Loads rows ([`SoapLoadOperation`](#api)). Required. |
| `pivot` | Pivots are grouped in memory. | Computes pivots, whole and in parts ([`SoapPivotOperation`](#api), [Pivots](#pivots)). |
| `byKey` | The row is asked from `load` with a key filter. | `args(key)`. Default read: the result object as the row; a `nil` result is no row. |
| `insert` | The change is sent through `save`. | `args(values)`. Default read: the saved row, or the new key alone when the operation returns only that. |
| `update` | The change is sent through `save`. | `args(key, changes, original)`; `original` is the row as it was read. Default read: the saved row. |
| `remove` | The change is sent through `save`. | `args(key, original)`. The result is ignored. |
| `save` | Each change is sent through the operation above that covers it. | `args(changes)` sends many changes in one call; `read` returns one `{ ok, row?, error? }` result per change. Without `read`, every change counts as saved. |

### SoapOperation (byKey, insert, update, remove, save)

| Member | Default | Description |
| --- | --- | --- |
| `name` | — | The name of the service operation; the request body holds one `<name>` element with the arguments. |
| `action` | `namespace` + `contract/` + `name` | The SOAP action sent with the request. |
| `args` | — | The arguments by parameter name, in the operation's parameter order. |
| `read` | Per part; see [`SoapOperations`](#api). | Reads the result, given as plain values, objects and arrays. |

### SoapLoadOperation

| Member | Default | Description |
| --- | --- | --- |
| `name` | — | The name of the service operation. |
| `action` | `namespace` + `contract/` + `name` | The SOAP action sent with the request. |
| `args` | No arguments. | Builds the arguments from the load options; it receives only what `handles` names. |
| `read` | The result is the list of rows. | Returns `{ rows, total }`; with `group` or `summary` in `handles`, also `groups` or `summary`. |
| `handles` | `[]` | What the operation does itself: `'filter'`, `'sort'`, `'paging'`, `'count'`, `'select'`, `'group'`, `'summary'`. The rest runs in memory. |

### SoapPivotOperation

| Member | Default | Description |
| --- | --- | --- |
| `name` | — | The name of the service operation. |
| `action` | `namespace` + `contract/` + `name` | The SOAP action sent with the request. |
| `args` | `{ kind, body }` | The arguments; `body` is the JSON text of the body a REST pivot endpoint would receive. |
| `read` | The result parsed as JSON when it is text. | Reads the result as the REST defaults read an answer body. |
| `window` | `true` | `false` for an operation that answers whole pivots only: a view then loads the pivot whole. |
| `blocks` | `false` | The operation answers `kind: 'blocks'` and members' `descendants` (`capabilities.pivotBlocks`). |

### SoapFault

What `readFault` receives, and what the error's `details` holds when a fault is read the built-in way.

| Member | Description |
| --- | --- |
| `code` | The fault code without its namespace prefix: `Client` / `Sender` (the request was rejected), `Server` / `Receiver`, … |
| `subcode` | SOAP 1.2: the most specific subcode. |
| `message` | The fault reason, as the service wrote it. |
| `detail` | The fault detail as plain values, read like a result. |

## Feedback

Loading issues…

## Example files

`Envelopes.tsx`

```tsx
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
```

`wcf-order-service.ts`

```tsx
// A WCF-style order service that runs in the page: it reads each request envelope with DOMParser,
// runs the operation against orders in memory and answers as a WCF `.svc` endpoint would.

export interface OrderLine {
  Product: string;
  Quantity: number;
}

export interface Order {
  Id: number;
  Version: number;
  Customer: string;
  Amount: number;
  Shipped: boolean;
  Lines: OrderLine[];
}

export const SHOP = 'http://schemas.datacontract.org/2004/07/Shop';
const XSI = 'http://www.w3.org/2001/XMLSchema-instance';

/** A rejected change: it becomes the fault the service answers. */
class Rejection {
  constructor(
    readonly kind: 'Invalid' | 'Conflict' | 'NotFound',
    readonly field: string | null,
    readonly message: string,
  ) {}
}

export class OrderService {
  orders: Order[] = [
    { Id: 1, Version: 1, Customer: 'Alva Reed', Amount: 120, Shipped: true, Lines: [{ Product: 'Notebook', Quantity: 4 }] },
    { Id: 2, Version: 1, Customer: 'Mete Aksoy', Amount: 80.5, Shipped: false, Lines: [{ Product: 'Pen', Quantity: 10 }, { Product: 'Folder', Quantity: 2 }] },
    { Id: 3, Version: 2, Customer: 'Iris Vane', Amount: 45, Shipped: false, Lines: [] },
  ];
  private nextId = 4;

  /** Answers one request envelope, as WCF would: a response envelope, or a fault with status 500. */
  answer(request: string): { status: number; body: string } {
    const root = new DOMParser().parseFromString(request, 'text/xml').documentElement;
    const call = child(root, 'Body')?.firstElementChild;
    try {
      if (!call) throw new Rejection('Invalid', null, 'The request is not a SOAP envelope.');
      if (call.localName === 'GetAllOrders') return respond('GetAllOrders', this.orders.map((o) => `<a:Order>${writeOrder(o)}</a:Order>`).join(''));
      if (call.localName === 'AddOrder') return respond('AddOrder', writeOrder(this.add(readOrder(child(call, 'order')))));
      if (call.localName === 'UpdateOrder') return respond('UpdateOrder', writeOrder(this.update(readOrder(child(call, 'order')))));
      throw new Rejection('Invalid', null, `No operation ${call.localName}.`);
    } catch (error) {
      if (error instanceof Rejection) return fault(error);
      throw error;
    }
  }

  private add(order: Order): Order {
    checkCustomer(order);
    const saved = { ...order, Id: this.nextId++, Version: 1 };
    this.orders.push(saved);
    return saved;
  }

  private update(order: Order): Order {
    const found = this.orders.find((o) => o.Id === order.Id);
    if (!found) throw new Rejection('NotFound', null, `No order ${order.Id}.`);
    if (order.Version !== found.Version) throw new Rejection('Conflict', 'Version', 'The order was changed since it was read.');
    checkCustomer(order);
    Object.assign(found, order, { Version: found.Version + 1 });
    return found;
  }
}

function checkCustomer(order: Order): void {
  if (!order.Customer.trim()) throw new Rejection('Invalid', 'Customer', 'Customer must not be empty.');
}

function child(element: Element, name: string): Element | undefined {
  return Array.from(element.children).find((c) => c.localName === name);
}

function readOrder(element: Element | undefined): Order {
  if (!element) throw new Rejection('Invalid', null, 'The request holds no order.');
  const text = (name: string) => child(element, name)?.textContent ?? '';
  return {
    Id: Number(text('Id')),
    Version: Number(text('Version')),
    Customer: text('Customer'),
    Amount: Number(text('Amount')),
    Shipped: text('Shipped') === 'true',
    Lines: Array.from(child(element, 'Lines')?.children ?? []).map((l) => ({
      Product: child(l, 'Product')?.textContent ?? '',
      Quantity: Number(child(l, 'Quantity')?.textContent ?? '0'),
    })),
  };
}

// DataContractSerializer order: the fields of the base class first, the rest alphabetical.
function writeOrder(o: Order): string {
  const lines = o.Lines.map((l) => `<a:OrderLine><a:Product>${escapeXml(l.Product)}</a:Product><a:Quantity>${l.Quantity}</a:Quantity></a:OrderLine>`).join('');
  return `<a:Id>${o.Id}</a:Id><a:Version>${o.Version}</a:Version><a:Amount>${o.Amount}</a:Amount><a:Customer>${escapeXml(o.Customer)}</a:Customer><a:Lines>${lines}</a:Lines><a:Shipped>${o.Shipped}</a:Shipped>`;
}

function respond(name: string, inner: string): { status: number; body: string } {
  const result = `<${name}Result xmlns:a="${SHOP}" xmlns:i="${XSI}">${inner}</${name}Result>`;
  return { status: 200, body: envelope(`<${name}Response xmlns="http://tempuri.org/">${result}</${name}Response>`) };
}

function fault(rejection: Rejection): { status: number; body: string } {
  const field = rejection.field ? `<Field>${escapeXml(rejection.field)}</Field>` : '<Field i:nil="true"/>';
  const detail = `<detail><OrderFault xmlns="${SHOP}" xmlns:i="${XSI}">${field}<Kind>${rejection.kind}</Kind></OrderFault></detail>`;
  return { status: 500, body: envelope(`<s:Fault><faultcode>s:Client</faultcode><faultstring>${escapeXml(rejection.message)}</faultstring>${detail}</s:Fault>`) };
}

function envelope(content: string): string {
  return `<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/"><s:Body>${content}</s:Body></s:Envelope>`;
}

function escapeXml(text: string): string {
  return text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
}
```

`pretty-xml.ts`

```tsx
/** An XML document with one element per line, indented, for reading; text stays escaped. */
export function prettyXml(xml: string): string {
  const declaration = xml.startsWith('<?xml') ? `${xml.slice(0, xml.indexOf('?>') + 2)}\n` : '';
  const root = new DOMParser().parseFromString(xml, 'text/xml').documentElement;
  return declaration + writeElement(root, 0);
}

function writeElement(element: Element, depth: number): string {
  const pad = '  '.repeat(depth);
  const attributes = Array.from(element.attributes)
    .map((a) => ` ${a.name}="${escapeXml(a.value)}"`)
    .join('');
  const name = element.tagName;
  if (element.firstElementChild) {
    const children = Array.from(element.children)
      .map((c) => writeElement(c, depth + 1))
      .join('\n');
    return `${pad}<${name}${attributes}>\n${children}\n${pad}</${name}>`;
  }
  if (!element.childNodes.length) return `${pad}<${name}${attributes}/>`;
  return `${pad}<${name}${attributes}>${escapeXml(element.textContent ?? '')}</${name}>`;
}

function escapeXml(text: string): string {
  return text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
}
```
