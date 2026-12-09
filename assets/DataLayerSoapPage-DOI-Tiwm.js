import{er as e,n as t,nr as n,rr as r,tr as i}from"./next-id-CYBuPU0a.js";import{t as a}from"./dist-C-KRM8ZE.js";import{t as o}from"./Stack-B4tMrwbN.js";import{i as s,n as c,o as l,r as u,t as d}from"./docs-DzjEcYzO.js";import{t as f}from"./sources-BXVvOiIY.js";var p=`import { reactive } from '@motifx/core';\r
import { data } from '@motifx-community/data';\r
import { Button, Stack } from '@motifx-community/ui';\r
import { prettyXml } from './pretty-xml';\r
import { OrderService, SHOP, type Order } from './wcf-order-service';\r
\r
const CUSTOMERS = ['Nora Flint', 'Omar Sayan', 'Petra Lund'];\r
\r
/** Loads, inserts and updates orders through a WCF-style service in the page, showing each envelope pair. */\r
export default function Envelopes() {\r
  const service = new OrderService();\r
  const s = reactive({ rows: [] as Order[], sent: '', received: '', note: 'Loading…' });\r
  let added = 0;\r
\r
  const orders = new data.SoapAdapter<Order, number>({\r
    url: 'https://host/OrderService.svc',\r
    key: 'Id',\r
    contract: 'IOrderService',\r
    dataNamespace: SHOP,\r
    fields: { Id: 'number', Version: 'number', Amount: 'number', Shipped: 'boolean', 'Lines.Quantity': 'number' },\r
    firstFields: ['Id', 'Version'],\r
    lists: { Lines: 'OrderLine' },\r
    operations: {\r
      load: { name: 'GetAllOrders' },\r
      insert: { name: 'AddOrder', args: (order) => ({ order }) },\r
      update: { name: 'UpdateOrder', args: (id, changes, original) => ({ order: { ...original, ...changes, Id: id } }) },\r
    },\r
    // The service runs in the page: this fetch hands it the envelope and notes both sides.\r
    fetch: async (url, init) => {\r
      const headers = new Headers(init.headers);\r
      s.sent = \`POST \${url}\\nContent-Type: \${headers.get('Content-Type')}\\nSOAPAction: \${headers.get('SOAPAction')}\\n\\n\${prettyXml(String(init.body))}\`;\r
      const { status, body } = service.answer(String(init.body));\r
      s.received = \`HTTP \${status}\\nContent-Type: text/xml; charset=utf-8\\n\\n\${prettyXml(body)}\`;\r
      return new Response(body, { status, headers: { 'content-type': 'text/xml; charset=utf-8' } });\r
    },\r
  });\r
\r
  const run = async (operation: () => Promise<string>) => {\r
    try {\r
      s.note = await operation();\r
    } catch (error) {\r
      s.note = error instanceof data.DataError ? \`\${error.code}: \${error.plainMessage}\` : String(error);\r
    }\r
    s.rows = service.orders.map((o) => ({ ...o, Lines: o.Lines.map((l) => ({ ...l })) }));\r
  };\r
\r
  const load = () =>\r
    run(async () => {\r
      const { rows } = await orders.load();\r
      return \`Loaded \${rows.length} orders.\`;\r
    });\r
  const insert = () =>\r
    run(async () => {\r
      const row = await orders.insert({ Id: 0, Version: 0, Customer: CUSTOMERS[added++ % CUSTOMERS.length], Amount: 60, Shipped: false, Lines: [{ Product: 'Lamp', Quantity: 1 }] });\r
      return \`Added order \${row.Id}.\`;\r
    });\r
  const update = () =>\r
    run(async () => {\r
      const row = s.rows[0];\r
      const saved = await orders.update(row.Id, { Amount: row.Amount + 25, Shipped: true }, { original: row });\r
      return \`Updated order \${row.Id}; the service wrote version \${saved.Version}.\`;\r
    });\r
  const invalid = () =>\r
    run(async () => {\r
      const row = s.rows[0];\r
      await orders.update(row.Id, { Customer: '' }, { original: row });\r
      return 'Saved.';\r
    });\r
\r
  void load();\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Load" variant="outline" onclick={load} />\r
        <Button text="Add an order" variant="outline" onclick={insert} />\r
        <Button text="Ship the first order" variant="outline" onclick={update} enabled={() => s.rows.length > 0} />\r
        <Button text="Send an empty customer" variant="outline" onclick={invalid} enabled={() => s.rows.length > 0} />\r
        <output class="soap-note">{() => s.note}</output>\r
      </Stack>\r
      <table class="token-table soap-rows">\r
        <thead>\r
          <tr>\r
            <th>Id</th>\r
            <th>Version</th>\r
            <th>Customer</th>\r
            <th>Amount</th>\r
            <th>Shipped</th>\r
            <th>Lines</th>\r
          </tr>\r
        </thead>\r
        <tbody>\r
          {s.rows.map((o) => (\r
            <tr key={o.Id}>\r
              <td>{o.Id}</td>\r
              <td>{o.Version}</td>\r
              <td>{o.Customer}</td>\r
              <td>{o.Amount}</td>\r
              <td>{String(o.Shipped)}</td>\r
              <td>{o.Lines.map((l) => \`\${l.Product} × \${l.Quantity}\`).join(', ')}</td>\r
            </tr>\r
          ))}\r
        </tbody>\r
      </table>\r
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(22rem, 1fr)); gap: var(--mx-space-3); inline-size: 100%">\r
        <pre tabindex="0" aria-label="The request" style="max-block-size: 20rem; overflow: auto; margin: 0">{() => s.sent}</pre>\r
        <pre tabindex="0" aria-label="The answer" style="max-block-size: 20rem; overflow: auto; margin: 0">{() => s.received}</pre>\r
      </div>\r
    </>\r
  );\r
}\r
`,m=`/** An XML document with one element per line, indented, for reading; text stays escaped. */\r
export function prettyXml(xml: string): string {\r
  const declaration = xml.startsWith('<?xml') ? \`\${xml.slice(0, xml.indexOf('?>') + 2)}\\n\` : '';\r
  const root = new DOMParser().parseFromString(xml, 'text/xml').documentElement;\r
  return declaration + writeElement(root, 0);\r
}\r
\r
function writeElement(element: Element, depth: number): string {\r
  const pad = '  '.repeat(depth);\r
  const attributes = Array.from(element.attributes)\r
    .map((a) => \` \${a.name}="\${escapeXml(a.value)}"\`)\r
    .join('');\r
  const name = element.tagName;\r
  if (element.firstElementChild) {\r
    const children = Array.from(element.children)\r
      .map((c) => writeElement(c, depth + 1))\r
      .join('\\n');\r
    return \`\${pad}<\${name}\${attributes}>\\n\${children}\\n\${pad}</\${name}>\`;\r
  }\r
  if (!element.childNodes.length) return \`\${pad}<\${name}\${attributes}/>\`;\r
  return \`\${pad}<\${name}\${attributes}>\${escapeXml(element.textContent ?? '')}</\${name}>\`;\r
}\r
\r
function escapeXml(text: string): string {\r
  return text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);\r
}\r
`,h=`// A WCF-style order service that runs in the page: it reads each request envelope with DOMParser,\r
// runs the operation against orders in memory and answers as a WCF \`.svc\` endpoint would.\r
\r
export interface OrderLine {\r
  Product: string;\r
  Quantity: number;\r
}\r
\r
export interface Order {\r
  Id: number;\r
  Version: number;\r
  Customer: string;\r
  Amount: number;\r
  Shipped: boolean;\r
  Lines: OrderLine[];\r
}\r
\r
export const SHOP = 'http://schemas.datacontract.org/2004/07/Shop';\r
const XSI = 'http://www.w3.org/2001/XMLSchema-instance';\r
\r
/** A rejected change: it becomes the fault the service answers. */\r
class Rejection {\r
  constructor(\r
    readonly kind: 'Invalid' | 'Conflict' | 'NotFound',\r
    readonly field: string | null,\r
    readonly message: string,\r
  ) {}\r
}\r
\r
export class OrderService {\r
  orders: Order[] = [\r
    { Id: 1, Version: 1, Customer: 'Alva Reed', Amount: 120, Shipped: true, Lines: [{ Product: 'Notebook', Quantity: 4 }] },\r
    { Id: 2, Version: 1, Customer: 'Mete Aksoy', Amount: 80.5, Shipped: false, Lines: [{ Product: 'Pen', Quantity: 10 }, { Product: 'Folder', Quantity: 2 }] },\r
    { Id: 3, Version: 2, Customer: 'Iris Vane', Amount: 45, Shipped: false, Lines: [] },\r
  ];\r
  private nextId = 4;\r
\r
  /** Answers one request envelope, as WCF would: a response envelope, or a fault with status 500. */\r
  answer(request: string): { status: number; body: string } {\r
    const root = new DOMParser().parseFromString(request, 'text/xml').documentElement;\r
    const call = child(root, 'Body')?.firstElementChild;\r
    try {\r
      if (!call) throw new Rejection('Invalid', null, 'The request is not a SOAP envelope.');\r
      if (call.localName === 'GetAllOrders') return respond('GetAllOrders', this.orders.map((o) => \`<a:Order>\${writeOrder(o)}</a:Order>\`).join(''));\r
      if (call.localName === 'AddOrder') return respond('AddOrder', writeOrder(this.add(readOrder(child(call, 'order')))));\r
      if (call.localName === 'UpdateOrder') return respond('UpdateOrder', writeOrder(this.update(readOrder(child(call, 'order')))));\r
      throw new Rejection('Invalid', null, \`No operation \${call.localName}.\`);\r
    } catch (error) {\r
      if (error instanceof Rejection) return fault(error);\r
      throw error;\r
    }\r
  }\r
\r
  private add(order: Order): Order {\r
    checkCustomer(order);\r
    const saved = { ...order, Id: this.nextId++, Version: 1 };\r
    this.orders.push(saved);\r
    return saved;\r
  }\r
\r
  private update(order: Order): Order {\r
    const found = this.orders.find((o) => o.Id === order.Id);\r
    if (!found) throw new Rejection('NotFound', null, \`No order \${order.Id}.\`);\r
    if (order.Version !== found.Version) throw new Rejection('Conflict', 'Version', 'The order was changed since it was read.');\r
    checkCustomer(order);\r
    Object.assign(found, order, { Version: found.Version + 1 });\r
    return found;\r
  }\r
}\r
\r
function checkCustomer(order: Order): void {\r
  if (!order.Customer.trim()) throw new Rejection('Invalid', 'Customer', 'Customer must not be empty.');\r
}\r
\r
function child(element: Element, name: string): Element | undefined {\r
  return Array.from(element.children).find((c) => c.localName === name);\r
}\r
\r
function readOrder(element: Element | undefined): Order {\r
  if (!element) throw new Rejection('Invalid', null, 'The request holds no order.');\r
  const text = (name: string) => child(element, name)?.textContent ?? '';\r
  return {\r
    Id: Number(text('Id')),\r
    Version: Number(text('Version')),\r
    Customer: text('Customer'),\r
    Amount: Number(text('Amount')),\r
    Shipped: text('Shipped') === 'true',\r
    Lines: Array.from(child(element, 'Lines')?.children ?? []).map((l) => ({\r
      Product: child(l, 'Product')?.textContent ?? '',\r
      Quantity: Number(child(l, 'Quantity')?.textContent ?? '0'),\r
    })),\r
  };\r
}\r
\r
// DataContractSerializer order: the fields of the base class first, the rest alphabetical.\r
function writeOrder(o: Order): string {\r
  const lines = o.Lines.map((l) => \`<a:OrderLine><a:Product>\${escapeXml(l.Product)}</a:Product><a:Quantity>\${l.Quantity}</a:Quantity></a:OrderLine>\`).join('');\r
  return \`<a:Id>\${o.Id}</a:Id><a:Version>\${o.Version}</a:Version><a:Amount>\${o.Amount}</a:Amount><a:Customer>\${escapeXml(o.Customer)}</a:Customer><a:Lines>\${lines}</a:Lines><a:Shipped>\${o.Shipped}</a:Shipped>\`;\r
}\r
\r
function respond(name: string, inner: string): { status: number; body: string } {\r
  const result = \`<\${name}Result xmlns:a="\${SHOP}" xmlns:i="\${XSI}">\${inner}</\${name}Result>\`;\r
  return { status: 200, body: envelope(\`<\${name}Response xmlns="http://tempuri.org/">\${result}</\${name}Response>\`) };\r
}\r
\r
function fault(rejection: Rejection): { status: number; body: string } {\r
  const field = rejection.field ? \`<Field>\${escapeXml(rejection.field)}</Field>\` : '<Field i:nil="true"/>';\r
  const detail = \`<detail><OrderFault xmlns="\${SHOP}" xmlns:i="\${XSI}">\${field}<Kind>\${rejection.kind}</Kind></OrderFault></detail>\`;\r
  return { status: 500, body: envelope(\`<s:Fault><faultcode>s:Client</faultcode><faultstring>\${escapeXml(rejection.message)}</faultstring>\${detail}</s:Fault>\`) };\r
}\r
\r
function envelope(content: string): string {\r
  return \`<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/"><s:Body>\${content}</s:Body></s:Envelope>\`;\r
}\r
\r
function escapeXml(text: string): string {\r
  return text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);\r
}\r
`;function g(e){let t=e.startsWith(`<?xml`)?`${e.slice(0,e.indexOf(`?>`)+2)}\n`:``,n=new DOMParser().parseFromString(e,`text/xml`).documentElement;return t+_(n,0)}function _(e,t){let n=`  `.repeat(t),r=Array.from(e.attributes).map(e=>` ${e.name}="${v(e.value)}"`).join(``),i=e.tagName;return e.firstElementChild?`${n}<${i}${r}>\n${Array.from(e.children).map(e=>_(e,t+1)).join(`
`)}\n${n}</${i}>`:e.childNodes.length?`${n}<${i}${r}>${v(e.textContent??``)}</${i}>`:`${n}<${i}${r}/>`}function v(e){return e.replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e])}var y=`http://schemas.datacontract.org/2004/07/Shop`,b=`http://www.w3.org/2001/XMLSchema-instance`,x=class{kind;field;message;constructor(e,t,n){this.kind=e,this.field=t,this.message=n}},S=class{orders=[{Id:1,Version:1,Customer:`Alva Reed`,Amount:120,Shipped:!0,Lines:[{Product:`Notebook`,Quantity:4}]},{Id:2,Version:1,Customer:`Mete Aksoy`,Amount:80.5,Shipped:!1,Lines:[{Product:`Pen`,Quantity:10},{Product:`Folder`,Quantity:2}]},{Id:3,Version:2,Customer:`Iris Vane`,Amount:45,Shipped:!1,Lines:[]}];nextId=4;answer(e){let t=new DOMParser().parseFromString(e,`text/xml`).documentElement,n=w(t,`Body`)?.firstElementChild;try{if(!n)throw new x(`Invalid`,null,`The request is not a SOAP envelope.`);if(n.localName===`GetAllOrders`)return D(`GetAllOrders`,this.orders.map(e=>`<a:Order>${E(e)}</a:Order>`).join(``));if(n.localName===`AddOrder`)return D(`AddOrder`,E(this.add(T(w(n,`order`)))));if(n.localName===`UpdateOrder`)return D(`UpdateOrder`,E(this.update(T(w(n,`order`)))));throw new x(`Invalid`,null,`No operation ${n.localName}.`)}catch(e){if(e instanceof x)return O(e);throw e}}add(e){C(e);let t={...e,Id:this.nextId++,Version:1};return this.orders.push(t),t}update(e){let t=this.orders.find(t=>t.Id===e.Id);if(!t)throw new x(`NotFound`,null,`No order ${e.Id}.`);if(e.Version!==t.Version)throw new x(`Conflict`,`Version`,`The order was changed since it was read.`);return C(e),Object.assign(t,e,{Version:t.Version+1}),t}};function C(e){if(!e.Customer.trim())throw new x(`Invalid`,`Customer`,`Customer must not be empty.`)}function w(e,t){return Array.from(e.children).find(e=>e.localName===t)}function T(e){if(!e)throw new x(`Invalid`,null,`The request holds no order.`);let t=t=>w(e,t)?.textContent??``;return{Id:Number(t(`Id`)),Version:Number(t(`Version`)),Customer:t(`Customer`),Amount:Number(t(`Amount`)),Shipped:t(`Shipped`)===`true`,Lines:Array.from(w(e,`Lines`)?.children??[]).map(e=>({Product:w(e,`Product`)?.textContent??``,Quantity:Number(w(e,`Quantity`)?.textContent??`0`)}))}}function E(e){let t=e.Lines.map(e=>`<a:OrderLine><a:Product>${A(e.Product)}</a:Product><a:Quantity>${e.Quantity}</a:Quantity></a:OrderLine>`).join(``);return`<a:Id>${e.Id}</a:Id><a:Version>${e.Version}</a:Version><a:Amount>${e.Amount}</a:Amount><a:Customer>${A(e.Customer)}</a:Customer><a:Lines>${t}</a:Lines><a:Shipped>${e.Shipped}</a:Shipped>`}function D(e,t){return{status:200,body:k(`<${e}Response xmlns="http://tempuri.org/">${`<${e}Result xmlns:a="${y}" xmlns:i="${b}">${t}</${e}Result>`}</${e}Response>`)}}function O(e){let t=`<detail><OrderFault xmlns="${y}" xmlns:i="${b}">${e.field?`<Field>${A(e.field)}</Field>`:`<Field i:nil="true"/>`}<Kind>${e.kind}</Kind></OrderFault></detail>`;return{status:500,body:k(`<s:Fault><faultcode>s:Client</faultcode><faultstring>${A(e.message)}</faultstring>${t}</s:Fault>`)}}function k(e){return`<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/"><s:Body>${e}</s:Body></s:Envelope>`}function A(e){return e.replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e])}var j=[`Nora Flint`,`Omar Sayan`,`Petra Lund`];function M(){let s=new S,c=r({rows:[],sent:``,received:``,note:`Loading…`}),l=0,u=new a.SoapAdapter({url:`https://host/OrderService.svc`,key:`Id`,contract:`IOrderService`,dataNamespace:y,fields:{Id:`number`,Version:`number`,Amount:`number`,Shipped:`boolean`,"Lines.Quantity":`number`},firstFields:[`Id`,`Version`],lists:{Lines:`OrderLine`},operations:{load:{name:`GetAllOrders`},insert:{name:`AddOrder`,args:e=>({order:e})},update:{name:`UpdateOrder`,args:(e,t,n)=>({order:{...n,...t,Id:e}})}},fetch:async(e,t)=>{let n=new Headers(t.headers);c.sent=`POST ${e}\nContent-Type: ${n.get(`Content-Type`)}\nSOAPAction: ${n.get(`SOAPAction`)}\n\n${g(String(t.body))}`;let{status:r,body:i}=s.answer(String(t.body));return c.received=`HTTP ${r}\nContent-Type: text/xml; charset=utf-8\n\n${g(i)}`,new Response(i,{status:r,headers:{"content-type":`text/xml; charset=utf-8`}})}}),d=async e=>{try{c.note=await e()}catch(e){c.note=e instanceof a.DataError?`${e.code}: ${e.plainMessage}`:String(e)}c.rows=s.orders.map(e=>({...e,Lines:e.Lines.map(e=>({...e}))}))},f=()=>d(async()=>{let{rows:e}=await u.load();return`Loaded ${e.length} orders.`}),p=()=>d(async()=>`Added order ${(await u.insert({Id:0,Version:0,Customer:j[l++%j.length],Amount:60,Shipped:!1,Lines:[{Product:`Lamp`,Quantity:1}]})).Id}.`),m=()=>d(async()=>{let e=c.rows[0],t=await u.update(e.Id,{Amount:e.Amount+25,Shipped:!0},{original:e});return`Updated order ${e.Id}; the service wrote version ${t.Version}.`}),h=()=>d(async()=>{let e=c.rows[0];return await u.update(e.Id,{Customer:``},{original:e}),`Saved.`});return f(),i({initializeComponent:r=>{{let i=e(o,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[e(t,{text:`Load`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,f)}},childs:[]}),e(t,{text:`Add an order`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,p)}},childs:[]}),e(t,{text:`Ship the first order`,variant:`outline`,enabled:()=>c.rows.length>0,runover:{initializeComponent:e=>{e.motif.on(`click`,m)}},childs:[]}),e(t,{text:`Send an empty customer`,variant:`outline`,enabled:()=>c.rows.length>0,runover:{initializeComponent:e=>{e.motif.on(`click`,h)}},childs:[]}),e(`output`,{initializeComponent:e=>{e.class.add(`soap-note`),e.bindings.method(()=>c.note)}},1)]});r.controls.add(i);let a=e(`table`,{initializeComponent:t=>{t.class.add(`token-table soap-rows`);let r=e(`thead`,{initializeComponent:t=>{let n=e(`tr`,{initializeComponent:t=>{let n=e(`th`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Id`)}},1);t.controls.add(n)}},1);t.controls.add(n);let r=e(`th`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Version`)}},1);t.controls.add(n)}},1);t.controls.add(r);let i=e(`th`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Customer`)}},1);t.controls.add(n)}},1);t.controls.add(i);let a=e(`th`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Amount`)}},1);t.controls.add(n)}},1);t.controls.add(a);let o=e(`th`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Shipped`)}},1);t.controls.add(n)}},1);t.controls.add(o);let s=e(`th`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Lines`)}},1);t.controls.add(n)}},1);t.controls.add(s)}},1);t.controls.add(n)}},1);t.controls.add(r);let i=e(`tbody`,{initializeComponent:t=>{let r=e({initializeComponent:t=>{t.bindings.list(()=>c&&c.rows!==null&&c.rows!==void 0?c.rows:[],t=>e(`tr`,{indexkey:()=>t.Id,initializeComponent:r=>{let i=e(`td`,{initializeComponent:n=>{let r=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,t,`Id`)},__childExpr:()=>t.Id});n.controls.add(r)}},1);r.controls.add(i);let a=e(`td`,{initializeComponent:n=>{let r=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,t,`Version`)},__childExpr:()=>t.Version});n.controls.add(r)}},1);r.controls.add(a);let o=e(`td`,{initializeComponent:n=>{let r=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,t,`Customer`)},__childExpr:()=>t.Customer});n.controls.add(r)}},1);r.controls.add(o);let s=e(`td`,{initializeComponent:n=>{let r=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,t,`Amount`)},__childExpr:()=>t.Amount});n.controls.add(r)}},1);r.controls.add(s);let c=e(`td`,{initializeComponent:e=>{let n=String(t.Shipped);e.controls.add(n)}},1);r.controls.add(c);let l=e(`td`,{initializeComponent:e=>{e.bindings.method(()=>{try{return t.Lines.map(e=>`${e.Product} × ${e.Quantity}`).join(`, `)}catch(e){n(e);return}})}},1);r.controls.add(l)}}))}});t.controls.add(r)}},1);t.controls.add(i)}},1);r.controls.add(a);let s=e(`div`,{initializeComponent:t=>{t.style(`display: grid; grid-template-columns: repeat(auto-fit, minmax(22rem, 1fr)); gap: var(--mx-space-3); inline-size: 100%`);let n=e(`pre`,{initializeComponent:e=>{e.style(`max-block-size: 20rem; overflow: auto; margin: 0`),e.attr.add({tabindex:`0`,"aria-label":`The request`}),e.bindings.method(()=>c.sent)}},1);t.controls.add(n);let r=e(`pre`,{initializeComponent:e=>{e.style(`max-block-size: 20rem; overflow: auto; margin: 0`),e.attr.add({tabindex:`0`,"aria-label":`The answer`}),e.bindings.method(()=>c.received)}},1);t.controls.add(r)}},1);r.controls.add(s)}}})}var N=f(Object.assign({"./examples/Envelopes.tsx":p,"./examples/pretty-xml.ts":m,"./examples/wcf-order-service.ts":h})),P=`import { data } from '@motifx-community/data';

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
});`,F=`operations: {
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
lists: { Items: 'Order' },`,I=`<AddOrder xmlns="http://tempuri.org/" xmlns:i="http://www.w3.org/2001/XMLSchema-instance"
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
</AddOrder>`,L='soapHeader: (operation) => `<Token xmlns="urn:example:auth">${token}</Token>`,',R=`readFault: (fault, operation) => {
  const kind = (fault.detail as { OrderFault?: { Kind?: string } } | undefined)?.OrderFault?.Kind;
  if (kind === 'NotFound') return data.DataError.create('MJD204', { operation, message: fault.message });
},`,z=`using System.Runtime.Serialization;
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
}`,B=[[`url`,`—`,"The service address the envelopes are posted to: `https://host/OrderService.svc`."],[`operations`,`—`,"The service operation each part of the adapter contract calls ([`SoapOperations`](#api))."],[`namespace`,"`'http://tempuri.org/'`",`The service namespace; the default is what WCF uses when the contract sets none.`],[`contract`,`—`,"The service contract name (`IOrderService`), part of the default SOAP action."],[`version`,"`'1.1'`","The SOAP version: `'1.1'` (`basicHttpBinding`) or `'1.2'`."],[`addressing`,"`false`","Adds WS-Addressing headers, for bindings that need them (`wsHttpBinding` without security)."],[`serializer`,"`'datacontract'`","How the service reads objects: `'datacontract'` (WCF) or `'xml'` (ASMX, `XmlSerializer`). See [How objects are written](#serialization)."],[`dataNamespace`,"`namespace`","The namespace of object fields: `http://schemas.datacontract.org/2004/07/<CLR namespace>`."],[`firstFields`,"`[]`",`The fields written before the others, in this order: the fields of a base class, which WCF reads first.`],[`lists`,"`{}`","The fields that are lists, with the element name of their items: `{ Lines: 'OrderLine', Tags: 'string' }`."],[`soapHeader`,`—`,"Returns XML for the envelope's `Header`, such as a security token; called with the operation name."],[`readFault`,`—`,`Turns a fault into an error of your own; returning nothing keeps the default (see [Faults](#faults)).`],[`readRow`,`—`,"Changes each row read from the service, after declared `number` and `boolean` fields are converted."]],V=[[`load`,`—`,"Loads rows ([`SoapLoadOperation`](#api)). Required."],[`pivot`,`Pivots are grouped in memory.`,"Computes pivots, whole and in parts ([`SoapPivotOperation`](#api), [Pivots](#pivots))."],[`byKey`,"The row is asked from `load` with a key filter.","`args(key)`. Default read: the result object as the row; a `nil` result is no row."],[`insert`,"The change is sent through `save`.","`args(values)`. Default read: the saved row, or the new key alone when the operation returns only that."],[`update`,"The change is sent through `save`.","`args(key, changes, original)`; `original` is the row as it was read. Default read: the saved row."],[`remove`,"The change is sent through `save`.","`args(key, original)`. The result is ignored."],[`save`,`Each change is sent through the operation above that covers it.`,"`args(changes)` sends many changes in one call; `read` returns one `{ ok, row?, error? }` result per change. Without `read`, every change counts as saved."]],H=[[`name`,`—`,"The name of the service operation; the request body holds one `<name>` element with the arguments."],[`action`,"`namespace` + `contract/` + `name`",`The SOAP action sent with the request.`],[`args`,`—`,`The arguments by parameter name, in the operation's parameter order.`],[`read`,"Per part; see [`SoapOperations`](#api).",`Reads the result, given as plain values, objects and arrays.`]],U=[[`name`,`—`,`The name of the service operation.`],[`action`,"`namespace` + `contract/` + `name`",`The SOAP action sent with the request.`],[`args`,`No arguments.`,"Builds the arguments from the load options; it receives only what `handles` names."],[`read`,`The result is the list of rows.`,"Returns `{ rows, total }`; with `group` or `summary` in `handles`, also `groups` or `summary`."],[`handles`,"`[]`","What the operation does itself: `'filter'`, `'sort'`, `'paging'`, `'count'`, `'select'`, `'group'`, `'summary'`. The rest runs in memory."]],W=[[`name`,`—`,`The name of the service operation.`],[`action`,"`namespace` + `contract/` + `name`",`The SOAP action sent with the request.`],[`args`,"`{ kind, body }`","The arguments; `body` is the JSON text of the body a REST pivot endpoint would receive."],[`read`,`The result parsed as JSON when it is text.`,`Reads the result as the REST defaults read an answer body.`],[`window`,"`true`","`false` for an operation that answers whole pivots only: a view then loads the pivot whole."],[`blocks`,"`false`","The operation answers `kind: 'blocks'` and members' `descendants` (`capabilities.pivotBlocks`)."]],G=[[`code`,"The fault code without its namespace prefix: `Client` / `Sender` (the request was rejected), `Server` / `Receiver`, …"],[`subcode`,`SOAP 1.2: the most specific subcode.`],[`message`,`The fault reason, as the service wrote it.`],[`detail`,`The fault detail as plain values, read like a result.`]];function K(){return i({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(u,{text:"`SoapAdapter` loads and saves rows through a SOAP service, such as a WCF `.svc` endpoint. Each part of the adapter contract calls a service operation, and what the service does not do itself runs in memory.",runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(s,{anchor:`adapter`,title:`Creating a SOAP adapter`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"The adapter takes the service address, the namespaces its envelopes are written with, and the operations each part of the contract calls. `key` and `fields` are the options [every adapter takes](/data-layer/api); the declared `number` and `boolean` fields matter here, because XML carries no types.",runover:{},childs:[]});t.controls.add(n)}},1),e(l,{code:P,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(u,{text:"`namespace` is the service namespace and defaults to `http://tempuri.org/`, the WCF default. `contract` is the service contract name; the default SOAP action of an operation is `namespace` + `contract/` + the operation name. `dataNamespace` is the namespace object fields are written in, which WCF derives from the CLR namespace of the data contract as `http://schemas.datacontract.org/2004/07/<CLR namespace>`; it defaults to `namespace`. `firstFields` and `lists` describe how objects are written and read ([How objects are written](#serialization)).",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(r);let i=e(s,{anchor:`operations`,title:`Operations`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"SOAP has no query language: each part of the adapter contract (`load`, `byKey`, `insert`, `update`, `remove`, `save`) calls the operation it names in `operations`, with the arguments its `args` function returns, keyed by parameter name and in the operation's parameter order. A part without an operation is provided another way where one exists: without `byKey` the row is asked from `load` with a filter on the key, and a change that `insert`, `update` or `remove` does not cover is sent through `save`; a write without either operation fails as unsupported (`MJD301`).",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(u,{text:"The adapter reads the response envelope the way WCF writes it: the body holds a `NameResponse` element with a `NameResult` element inside, whose content is handed to the operation's `read` as plain values, objects and arrays. Without `read`, each part has a default: `load` takes the result as the list of rows; `byKey` takes the result object as the row and a `nil` result as no row; `insert` takes the saved row, or, when the operation returns only the new key, puts it into the key field; `update` takes the saved row; the result of `remove` is ignored.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(u,{text:"`load.handles` names what the load operation does itself: `filter`, `sort`, `paging`, `count`, `select`, `group` and `summary`. Everything `handles` does not name runs in memory: the adapter loads what the operation returns, then filters, sorts and pages it in the browser ([queries](/data-layer/queries)). With `handles`, `args` receives the load options and sends what the operation needs, and `read` returns `{ rows, total }`:",runover:{},childs:[]});t.controls.add(n)}},1),e(l,{code:F,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(u,{text:"A `save` operation sends many changes in one call ([save modes](/data-layer/changes)), and the `params` of a call are appended to `url` as query parameters.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(i);let a=e(s,{anchor:`example`,title:`A WCF service in the page`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"The service below runs in the page: the adapter's `fetch` option hands it each request envelope, and the service reads it with `DOMParser`, runs the operation against orders in memory and answers as a WCF service would, including a fault for an invalid change. The panes show the request envelope the adapter sent and the response envelope the service answered, pretty-printed.",runover:{},childs:[]});t.controls.add(n)}},1),e(c,{title:`Load, insert, update and a fault`,files:N(`Envelopes.tsx`,`wcf-order-service.ts`,`pretty-xml.ts`),stack:!0,runover:{},childs:[e(M,{runover:{},childs:[]})]}),e(`p`,{initializeComponent:t=>{let n=e(u,{text:"The insert envelope shows the serialization rules at work: `Id` and `Version` first (`firstFields`), the other fields in alphabetical order, and the order lines as `OrderLine` items of the `Lines` element (`lists`). The invalid change comes back as a SOAP fault, which the adapter turns into an `MJD202` error.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(a);let o=e(s,{anchor:`serialization`,title:`How objects are written`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"Objects in `args` are written the way WCF's `DataContractSerializer` reads them: every field is an element in `dataNamespace`, the fields come in alphabetical order, and the fields of a base class come first; `firstFields` names them, in their order. The order matters: `DataContractSerializer` reads fields in order and silently skips one that arrives out of order, so a value is lost without an error when `firstFields` is missing or wrong.",runover:{},childs:[]});t.controls.add(n)}},1),e(l,{code:I,lang:`html`,runover:{},childs:[]}),e(`p`,{initializeComponent:t=>{let n=e(u,{text:"`lists` gives the element name of the items of every field that is a list: `{ Lines: 'OrderLine', Tags: 'string' }`. Writing a list requires its entry (`MJD302` without one); reading uses it so that a list of one item, or of none, stays a list, because XML alone cannot tell them apart. Items that are plain values (`string`, `int`, `boolean`, …) are written in the WCF arrays namespace.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(u,{text:'`null` is written as `i:nil="true"` and read back as `null`; a field that is `undefined` is left out. A `Date` is written in ISO format. Reading converts the fields declared `number` and `boolean` from text, and a path such as `Lines.Quantity` reaches into every item of a list; `readRow` then changes each row where more is needed.',runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(u,{text:"`serializer: 'xml'` is for ASMX and other `XmlSerializer` services: everything is written in the service namespace, without prefixes, and the fields keep the order given.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(o);let f=e(s,{anchor:`bindings`,title:`Bindings`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"The adapter sends SOAP 1.1 by default, as WCF's `basicHttpBinding` expects it: the envelope goes as `text/xml` with the action in the `SOAPAction` header. `version: '1.2'` sends `application/soap+xml` with the action in the content type, and `addressing: true` adds the WS-Addressing headers (`Action`, `MessageID`, `ReplyTo`, `To`); together they match `wsHttpBinding` without security.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(u,{text:"`soapHeader` returns XML for the envelope's `Header`, such as a security token, and is called with the operation name:",runover:{},childs:[]});t.controls.add(n)}},1),e(l,{code:L,runover:{},childs:[]})]});t.controls.add(f);let p=e(s,{anchor:`faults`,title:`Faults`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"A `Fault` in the response body becomes the error of the call, whatever the HTTP status; some services answer faults with status 200. A fault whose code is `Client` (SOAP 1.1) or `Sender` (SOAP 1.2) says the request was rejected and becomes `MJD202`; every other code becomes `MJD201`. The error's `details` holds the fault as a [`SoapFault`](#api): its code without the namespace prefix, the most specific SOAP 1.2 subcode, the message, and the detail read like a result. The [shared reference](/data-layer/api) describes the `DataError` codes.",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(u,{text:"`readFault` maps a fault to an error of your own; returning nothing keeps the default. An answer that is no SOAP envelope fails as `MJD104`.",runover:{},childs:[]});t.controls.add(n)}},1),e(l,{code:R,runover:{},childs:[]})]});t.controls.add(p);let m=e(s,{anchor:`concurrency`,title:`Versions and concurrency`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"`update` and `remove` receive `original`, the row as it was read; [saving through a change tracker](/data-layer/changes) passes it with each change. Most WCF services take the whole row, so the `update` arguments merge `original` and the changes; a version field the service checks (`Version` above) then travels with them, and a row changed elsewhere since it was read comes back as a fault. The example's service rejects a stale `Version` this way and answers every saved row with the version it wrote.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(m);let h=e(s,{anchor:`service`,title:`The service side`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"The adapter configuration on this page matches the WCF service below: the CLR namespace `Shop` gives `dataNamespace`, the base class `Entity` gives `firstFields`, and the collection members give `lists`. `[FaultContract]` declares the detail type faults carry, which `readFault` can read.",runover:{},childs:[]});t.controls.add(n)}},1),e(`pre`,{initializeComponent:t=>{t.attr.add({tabindex:`0`,"aria-label":`The service contract in C#`});let n=e(`code`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,()=>{if(z!=null)return typeof z==`function`?z():()=>z})},__childExpr:()=>z});t.controls.add(n)}},1);t.controls.add(n)}},1)]});t.controls.add(h);let g=e(s,{anchor:`pivots`,title:`Pivots`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"A `pivot` operation computes pivots, whole and in parts, with the same bodies and answers as a REST pivot endpoint. It is called with two parameters, `kind` and `body`: `body` is the JSON text of the body REST would send for that kind, and the operation answers the JSON text of the REST answer; JSON goes as plain text because XML carries no types. `args` and `read` change both sides; `window: false` is for an operation that answers whole pivots only, and `blocks: true` says it answers block counts and descendants too. Without a `pivot` operation, pivots are grouped in memory from the loaded rows. [Pivots and loading in parts](/data-layer/pivot#soap) gives the bodies and the answers.",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(g);let _=e(s,{anchor:`requests`,title:`Requests`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"`SoapAdapter` is an HTTP adapter: `fetch`, `headers`, `credentials`, `beforeSend`, `afterReceive`, `timeoutMs`, `retry`, `resilience`, `readError` and `errorTextLength` work as for every HTTP adapter and are described with [the REST adapter](/data-layer/rest#requests).",runover:{},childs:[]});t.controls.add(n)}},1)]});t.controls.add(_);let v=e(s,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(u,{text:"The options of `SoapAdapterOptions` beyond [the shared adapter options](/data-layer/api) and [the HTTP options](/data-layer/rest#requests):",runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Option`,`Default`,`Description`],rows:B,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(u,{text:"`SoapOperations`",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(u,{text:`The second column says what the adapter does when the operation is not given.`,runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Operation`,`Without it`,`Description`],rows:V,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(u,{text:"`SoapOperation` (`byKey`, `insert`, `update`, `remove`, `save`)",runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Member`,`Default`,`Description`],rows:H,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(u,{text:"`SoapLoadOperation`",runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Member`,`Default`,`Description`],rows:U,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(u,{text:"`SoapPivotOperation`",runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Member`,`Default`,`Description`],rows:W,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(u,{text:"`SoapFault`",runover:{},childs:[]});t.controls.add(n)}},1),e(`p`,{initializeComponent:t=>{let n=e(u,{text:"What `readFault` receives, and what the error's `details` holds when a fault is read the built-in way.",runover:{},childs:[]});t.controls.add(n)}},1),e(d,{head:[`Member`,`Description`],rows:G,runover:{},childs:[]})]});t.controls.add(v)}}})}export{K as default};