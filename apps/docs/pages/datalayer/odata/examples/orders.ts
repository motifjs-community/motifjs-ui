// Invented rows behind the in-page OData service: orders with a customer, lines with a product, and tags.
export interface Customer {
  id: number;
  name: string;
  city: string;
}

export interface Product {
  id: number;
  name: string;
}

export interface OrderLine {
  id: number;
  order: number;
  product: number;
  units: number;
}

export interface Order {
  id: number;
  customerId: number;
  city: string;
  /** A calendar day, as an OData date property answers. */
  orderedOn: string;
  freight: number;
  tags: string[];
}

export const customers: Customer[] = [
  { id: 1, name: 'Elif Demir', city: 'Oslo' },
  { id: 2, name: 'Can Yılmaz', city: 'Berlin' },
  { id: 3, name: 'Zeynep Kaya', city: 'İzmir' },
  { id: 4, name: 'Mert Şahin', city: 'Lisbon' },
];

export const products: Product[] = [
  { id: 1, name: 'Walnut desk' },
  { id: 2, name: 'Brass lamp' },
  { id: 3, name: 'Wool rug' },
  { id: 4, name: 'Oak shelf' },
  { id: 5, name: 'Glass vase' },
];

export const orders: Order[] = [
  { id: 1, customerId: 1, city: 'Oslo', orderedOn: '2026-01-12', freight: 42.5, tags: ['express'] },
  { id: 2, customerId: 2, city: 'Berlin', orderedOn: '2026-02-03', freight: 18, tags: ['gift'] },
  { id: 3, customerId: 3, city: 'İzmir', orderedOn: '2026-02-21', freight: 96.2, tags: ['fragile', 'express'] },
  { id: 4, customerId: 1, city: 'Bergen', orderedOn: '2026-03-15', freight: 7.75, tags: [] },
  { id: 5, customerId: 4, city: 'Lisbon', orderedOn: '2026-04-02', freight: 130, tags: ['fragile'] },
  { id: 6, customerId: 2, city: 'Hamburg', orderedOn: '2026-05-19', freight: 55.4, tags: ['express', 'gift'] },
  { id: 7, customerId: 3, city: 'Ankara', orderedOn: '2026-06-08', freight: 23.9, tags: [] },
  { id: 8, customerId: 1, city: 'Oslo', orderedOn: '2026-07-27', freight: 61, tags: ['gift'] },
  { id: 9, customerId: 4, city: 'Porto', orderedOn: '2026-08-14', freight: 12.3, tags: ['express'] },
  { id: 10, customerId: 2, city: 'Berlin', orderedOn: '2026-09-05', freight: 88.8, tags: ['fragile'] },
  { id: 11, customerId: 3, city: 'İzmir', orderedOn: '2026-10-22', freight: 34, tags: ['gift', 'express'] },
  { id: 12, customerId: 1, city: 'Bodø', orderedOn: '2026-11-10', freight: 150.25, tags: [] },
];

export const orderLines: OrderLine[] = [
  { id: 1, order: 1, product: 1, units: 2 },
  { id: 2, order: 1, product: 3, units: 1 },
  { id: 3, order: 2, product: 2, units: 4 },
  { id: 4, order: 3, product: 5, units: 6 },
  { id: 5, order: 4, product: 4, units: 1 },
  { id: 6, order: 5, product: 5, units: 12 },
  { id: 7, order: 6, product: 2, units: 2 },
  { id: 8, order: 6, product: 1, units: 1 },
  { id: 9, order: 7, product: 3, units: 3 },
  { id: 10, order: 8, product: 4, units: 5 },
  { id: 11, order: 9, product: 2, units: 1 },
  { id: 12, order: 10, product: 5, units: 8 },
  { id: 13, order: 11, product: 1, units: 1 },
  { id: 14, order: 12, product: 3, units: 2 },
];
