/** An order of the examples on this page. */
export interface Order {
  id: number;
  customer: string;
  city: string | null;
  product: string;
  orderedOn: string;
  amount: number;
}

const CUSTOMERS = ['Elif Demir', 'Can Yılmaz', 'Zeynep Kaya', 'Mert Şahin', 'Ayşe Çelik', 'Deniz Arslan', 'Burak Koç', 'Selin Aydın'];
const CITIES = ['Ankara', 'Bursa', 'İstanbul', 'İzmir', 'Konya', 'Trabzon'];
const PRODUCTS = ['Desk', 'Chair', 'Lamp', 'Shelf', 'Monitor', 'Keyboard'];

/** `n` orders, the same ones every time; every 19th has no city, so blank values can be tried. */
export function makeOrders(n = 240): Order[] {
  const day = Date.UTC(2026, 0, 1);
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    customer: CUSTOMERS[(i * 5) % CUSTOMERS.length],
    city: i % 19 === 0 ? null : CITIES[(i * 7) % CITIES.length],
    product: PRODUCTS[Math.floor(i / 6) % PRODUCTS.length],
    orderedOn: new Date(day + ((i * 37) % 300) * 86_400_000).toISOString().slice(0, 10),
    amount: 40 + ((i * 7919) % 90_000) / 100,
  }));
}
