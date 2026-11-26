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
