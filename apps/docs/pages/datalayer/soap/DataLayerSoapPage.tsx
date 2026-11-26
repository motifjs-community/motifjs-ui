import { ApiTable, Code, Example, Rich, Section } from '../../../shared/doc';
import { sources } from '../../../shared/sources';
import Envelopes from './examples/Envelopes';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

const CREATE = `import { data } from '@motifx-community/data';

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
});`;

const HANDLES = `operations: {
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
lists: { Items: 'Order' },`;

const WRITTEN = `<AddOrder xmlns="http://tempuri.org/" xmlns:i="http://www.w3.org/2001/XMLSchema-instance"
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
</AddOrder>`;

const HEADER = `soapHeader: (operation) => \`<Token xmlns="urn:example:auth">\${token}</Token>\`,`;

const READ_FAULT = `readFault: (fault, operation) => {
  const kind = (fault.detail as { OrderFault?: { Kind?: string } } | undefined)?.OrderFault?.Kind;
  if (kind === 'NotFound') return data.DataError.create('MJD204', { operation, message: fault.message });
},`;

const CSHARP = `using System.Runtime.Serialization;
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
}`;

const OPTIONS = [
  ['url', '—', 'The service address the envelopes are posted to: `https://host/OrderService.svc`.'],
  ['operations', '—', 'The service operation each part of the adapter contract calls ([`SoapOperations`](#api)).'],
  ['namespace', "`'http://tempuri.org/'`", 'The service namespace; the default is what WCF uses when the contract sets none.'],
  ['contract', '—', 'The service contract name (`IOrderService`), part of the default SOAP action.'],
  ['version', "`'1.1'`", "The SOAP version: `'1.1'` (`basicHttpBinding`) or `'1.2'`."],
  ['addressing', '`false`', 'Adds WS-Addressing headers, for bindings that need them (`wsHttpBinding` without security).'],
  ['serializer', "`'datacontract'`", "How the service reads objects: `'datacontract'` (WCF) or `'xml'` (ASMX, `XmlSerializer`). See [How objects are written](#serialization)."],
  ['dataNamespace', '`namespace`', 'The namespace of object fields: `http://schemas.datacontract.org/2004/07/<CLR namespace>`.'],
  ['firstFields', '`[]`', 'The fields written before the others, in this order: the fields of a base class, which WCF reads first.'],
  ['lists', '`{}`', "The fields that are lists, with the element name of their items: `{ Lines: 'OrderLine', Tags: 'string' }`."],
  ['soapHeader', '—', "Returns XML for the envelope's `Header`, such as a security token; called with the operation name."],
  ['readFault', '—', 'Turns a fault into an error of your own; returning nothing keeps the default (see [Faults](#faults)).'],
  ['readRow', '—', 'Changes each row read from the service, after declared `number` and `boolean` fields are converted.'],
];

const OPERATIONS = [
  ['load', '—', 'Loads rows ([`SoapLoadOperation`](#api)). Required.'],
  ['pivot', 'Pivots are grouped in memory.', 'Computes pivots, whole and in parts ([`SoapPivotOperation`](#api), [Pivots](#pivots)).'],
  ['byKey', 'The row is asked from `load` with a key filter.', '`args(key)`. Default read: the result object as the row; a `nil` result is no row.'],
  ['insert', 'The change is sent through `save`.', '`args(values)`. Default read: the saved row, or the new key alone when the operation returns only that.'],
  ['update', 'The change is sent through `save`.', '`args(key, changes, original)`; `original` is the row as it was read. Default read: the saved row.'],
  ['remove', 'The change is sent through `save`.', '`args(key, original)`. The result is ignored.'],
  ['save', 'Each change is sent through the operation above that covers it.', '`args(changes)` sends many changes in one call; `read` returns one `{ ok, row?, error? }` result per change. Without `read`, every change counts as saved.'],
];

const OPERATION = [
  ['name', '—', 'The name of the service operation; the request body holds one `<name>` element with the arguments.'],
  ['action', '`namespace` + `contract/` + `name`', 'The SOAP action sent with the request.'],
  ['args', '—', "The arguments by parameter name, in the operation's parameter order."],
  ['read', 'Per part; see [`SoapOperations`](#api).', 'Reads the result, given as plain values, objects and arrays.'],
];

const LOAD_OPERATION = [
  ['name', '—', 'The name of the service operation.'],
  ['action', '`namespace` + `contract/` + `name`', 'The SOAP action sent with the request.'],
  ['args', 'No arguments.', 'Builds the arguments from the load options; it receives only what `handles` names.'],
  ['read', 'The result is the list of rows.', "Returns `{ rows, total }`; with `group` or `summary` in `handles`, also `groups` or `summary`."],
  ['handles', '`[]`', "What the operation does itself: `'filter'`, `'sort'`, `'paging'`, `'count'`, `'select'`, `'group'`, `'summary'`. The rest runs in memory."],
];

const PIVOT_OPERATION = [
  ['name', '—', 'The name of the service operation.'],
  ['action', '`namespace` + `contract/` + `name`', 'The SOAP action sent with the request.'],
  ['args', '`{ kind, body }`', 'The arguments; `body` is the JSON text of the body a REST pivot endpoint would receive.'],
  ['read', 'The result parsed as JSON when it is text.', 'Reads the result as the REST defaults read an answer body.'],
  ['window', '`true`', '`false` for an operation that answers whole pivots only: a view then loads the pivot whole.'],
  ['blocks', '`false`', "The operation answers `kind: 'blocks'` and members' `descendants` (`capabilities.pivotBlocks`)."],
];

const FAULT = [
  ['code', "The fault code without its namespace prefix: `Client` / `Sender` (the request was rejected), `Server` / `Receiver`, …"],
  ['subcode', 'SOAP 1.2: the most specific subcode.'],
  ['message', 'The fault reason, as the service wrote it.'],
  ['detail', 'The fault detail as plain values, read like a result.'],
];

export default function DataLayerSoapPage() {
  return (
    <>
      <p class="lead">
        <Rich text="`SoapAdapter` loads and saves rows through a SOAP service, such as a WCF `.svc` endpoint. Each part of the adapter contract calls a service operation, and what the service does not do itself runs in memory." />
      </p>

      <Section anchor="adapter" title="Creating a SOAP adapter">
        <p>
          <Rich text="The adapter takes the service address, the namespaces its envelopes are written with, and the operations each part of the contract calls. `key` and `fields` are the options [every adapter takes](/data-layer/api); the declared `number` and `boolean` fields matter here, because XML carries no types." />
        </p>
        <Code code={CREATE} />
        <p>
          <Rich text="`namespace` is the service namespace and defaults to `http://tempuri.org/`, the WCF default. `contract` is the service contract name; the default SOAP action of an operation is `namespace` + `contract/` + the operation name. `dataNamespace` is the namespace object fields are written in, which WCF derives from the CLR namespace of the data contract as `http://schemas.datacontract.org/2004/07/<CLR namespace>`; it defaults to `namespace`. `firstFields` and `lists` describe how objects are written and read ([How objects are written](#serialization))." />
        </p>
      </Section>

      <Section anchor="operations" title="Operations">
        <p>
          <Rich text="SOAP has no query language: each part of the adapter contract (`load`, `byKey`, `insert`, `update`, `remove`, `save`) calls the operation it names in `operations`, with the arguments its `args` function returns, keyed by parameter name and in the operation's parameter order. A part without an operation is provided another way where one exists: without `byKey` the row is asked from `load` with a filter on the key, and a change that `insert`, `update` or `remove` does not cover is sent through `save`; a write without either operation fails as unsupported (`MJD301`)." />
        </p>
        <p>
          <Rich text="The adapter reads the response envelope the way WCF writes it: the body holds a `NameResponse` element with a `NameResult` element inside, whose content is handed to the operation's `read` as plain values, objects and arrays. Without `read`, each part has a default: `load` takes the result as the list of rows; `byKey` takes the result object as the row and a `nil` result as no row; `insert` takes the saved row, or, when the operation returns only the new key, puts it into the key field; `update` takes the saved row; the result of `remove` is ignored." />
        </p>
        <p>
          <Rich text="`load.handles` names what the load operation does itself: `filter`, `sort`, `paging`, `count`, `select`, `group` and `summary`. Everything `handles` does not name runs in memory: the adapter loads what the operation returns, then filters, sorts and pages it in the browser ([queries](/data-layer/queries)). With `handles`, `args` receives the load options and sends what the operation needs, and `read` returns `{ rows, total }`:" />
        </p>
        <Code code={HANDLES} />
        <p>
          <Rich text="A `save` operation sends many changes in one call ([save modes](/data-layer/changes)), and the `params` of a call are appended to `url` as query parameters." />
        </p>
      </Section>

      <Section anchor="example" title="A WCF service in the page">
        <p>
          <Rich text="The service below runs in the page: the adapter's `fetch` option hands it each request envelope, and the service reads it with `DOMParser`, runs the operation against orders in memory and answers as a WCF service would, including a fault for an invalid change. The panes show the request envelope the adapter sent and the response envelope the service answered, pretty-printed." />
        </p>
        <Example title="Load, insert, update and a fault" files={code('Envelopes.tsx', 'wcf-order-service.ts', 'pretty-xml.ts')} stack>
          <Envelopes />
        </Example>
        <p>
          <Rich text="The insert envelope shows the serialization rules at work: `Id` and `Version` first (`firstFields`), the other fields in alphabetical order, and the order lines as `OrderLine` items of the `Lines` element (`lists`). The invalid change comes back as a SOAP fault, which the adapter turns into an `MJD202` error." />
        </p>
      </Section>

      <Section anchor="serialization" title="How objects are written">
        <p>
          <Rich text="Objects in `args` are written the way WCF's `DataContractSerializer` reads them: every field is an element in `dataNamespace`, the fields come in alphabetical order, and the fields of a base class come first; `firstFields` names them, in their order. The order matters: `DataContractSerializer` reads fields in order and silently skips one that arrives out of order, so a value is lost without an error when `firstFields` is missing or wrong." />
        </p>
        <Code code={WRITTEN} lang="html" />
        <p>
          <Rich text="`lists` gives the element name of the items of every field that is a list: `{ Lines: 'OrderLine', Tags: 'string' }`. Writing a list requires its entry (`MJD302` without one); reading uses it so that a list of one item, or of none, stays a list, because XML alone cannot tell them apart. Items that are plain values (`string`, `int`, `boolean`, …) are written in the WCF arrays namespace." />
        </p>
        <p>
          <Rich text='`null` is written as `i:nil="true"` and read back as `null`; a field that is `undefined` is left out. A `Date` is written in ISO format. Reading converts the fields declared `number` and `boolean` from text, and a path such as `Lines.Quantity` reaches into every item of a list; `readRow` then changes each row where more is needed.' />
        </p>
        <p>
          <Rich text="`serializer: 'xml'` is for ASMX and other `XmlSerializer` services: everything is written in the service namespace, without prefixes, and the fields keep the order given." />
        </p>
      </Section>

      <Section anchor="bindings" title="Bindings">
        <p>
          <Rich text="The adapter sends SOAP 1.1 by default, as WCF's `basicHttpBinding` expects it: the envelope goes as `text/xml` with the action in the `SOAPAction` header. `version: '1.2'` sends `application/soap+xml` with the action in the content type, and `addressing: true` adds the WS-Addressing headers (`Action`, `MessageID`, `ReplyTo`, `To`); together they match `wsHttpBinding` without security." />
        </p>
        <p>
          <Rich text="`soapHeader` returns XML for the envelope's `Header`, such as a security token, and is called with the operation name:" />
        </p>
        <Code code={HEADER} />
      </Section>

      <Section anchor="faults" title="Faults">
        <p>
          <Rich text="A `Fault` in the response body becomes the error of the call, whatever the HTTP status; some services answer faults with status 200. A fault whose code is `Client` (SOAP 1.1) or `Sender` (SOAP 1.2) says the request was rejected and becomes `MJD202`; every other code becomes `MJD201`. The error's `details` holds the fault as a [`SoapFault`](#api): its code without the namespace prefix, the most specific SOAP 1.2 subcode, the message, and the detail read like a result. The [shared reference](/data-layer/api) describes the `DataError` codes." />
        </p>
        <p>
          <Rich text="`readFault` maps a fault to an error of your own; returning nothing keeps the default. An answer that is no SOAP envelope fails as `MJD104`." />
        </p>
        <Code code={READ_FAULT} />
      </Section>

      <Section anchor="concurrency" title="Versions and concurrency">
        <p>
          <Rich text="`update` and `remove` receive `original`, the row as it was read; [saving through a change tracker](/data-layer/changes) passes it with each change. Most WCF services take the whole row, so the `update` arguments merge `original` and the changes; a version field the service checks (`Version` above) then travels with them, and a row changed elsewhere since it was read comes back as a fault. The example's service rejects a stale `Version` this way and answers every saved row with the version it wrote." />
        </p>
      </Section>

      <Section anchor="service" title="The service side">
        <p>
          <Rich text="The adapter configuration on this page matches the WCF service below: the CLR namespace `Shop` gives `dataNamespace`, the base class `Entity` gives `firstFields`, and the collection members give `lists`. `[FaultContract]` declares the detail type faults carry, which `readFault` can read." />
        </p>
        <pre tabindex="0" aria-label="The service contract in C#">
          <code>{CSHARP}</code>
        </pre>
      </Section>

      <Section anchor="pivots" title="Pivots">
        <p>
          <Rich text="A `pivot` operation computes pivots, whole and in parts, with the same bodies and answers as a REST pivot endpoint. It is called with two parameters, `kind` and `body`: `body` is the JSON text of the body REST would send for that kind, and the operation answers the JSON text of the REST answer; JSON goes as plain text because XML carries no types. `args` and `read` change both sides; `window: false` is for an operation that answers whole pivots only, and `blocks: true` says it answers block counts and descendants too. Without a `pivot` operation, pivots are grouped in memory from the loaded rows. [Pivots and loading in parts](/data-layer/pivot#soap) gives the bodies and the answers." />
        </p>
      </Section>

      <Section anchor="requests" title="Requests">
        <p>
          <Rich text="`SoapAdapter` is an HTTP adapter: `fetch`, `headers`, `credentials`, `beforeSend`, `afterReceive`, `timeoutMs`, `retry`, `resilience`, `readError` and `errorTextLength` work as for every HTTP adapter and are described with [the REST adapter](/data-layer/rest#requests)." />
        </p>
      </Section>

      <Section anchor="api" title="API reference">
        <p>
          <Rich text="The options of `SoapAdapterOptions` beyond [the shared adapter options](/data-layer/api) and [the HTTP options](/data-layer/rest#requests):" />
        </p>
        <ApiTable head={['Option', 'Default', 'Description']} rows={OPTIONS} />
        <h3>
          <Rich text="`SoapOperations`" />
        </h3>
        <p>
          <Rich text="The second column says what the adapter does when the operation is not given." />
        </p>
        <ApiTable head={['Operation', 'Without it', 'Description']} rows={OPERATIONS} />
        <h3>
          <Rich text="`SoapOperation` (`byKey`, `insert`, `update`, `remove`, `save`)" />
        </h3>
        <ApiTable head={['Member', 'Default', 'Description']} rows={OPERATION} />
        <h3>
          <Rich text="`SoapLoadOperation`" />
        </h3>
        <ApiTable head={['Member', 'Default', 'Description']} rows={LOAD_OPERATION} />
        <h3>
          <Rich text="`SoapPivotOperation`" />
        </h3>
        <ApiTable head={['Member', 'Default', 'Description']} rows={PIVOT_OPERATION} />
        <h3>
          <Rich text="`SoapFault`" />
        </h3>
        <p>
          <Rich text="What `readFault` receives, and what the error's `details` holds when a fault is read the built-in way." />
        </p>
        <ApiTable head={['Member', 'Description']} rows={FAULT} />
      </Section>
    </>
  );
}
