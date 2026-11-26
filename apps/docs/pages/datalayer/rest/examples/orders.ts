/** An order, as the service in the page stores it. */
export interface Order {
  id: number;
  customer: string;
  city: string;
  amount: number;
}

const CUSTOMERS = ['Aylin Demir', 'Jonas Weber', 'Mia Novak', 'Elif Aksoy', 'Leo Fischer', 'Sara Lund'];
const CITIES = ['Ankara', 'İzmir', 'Vienna', 'Ljubljana', 'Oslo'];

/** `n` invented orders, the same ones every time. */
export function makeOrders(n: number): Order[] {
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    customer: CUSTOMERS[(i * 5) % CUSTOMERS.length],
    city: CITIES[(i * 3) % CITIES.length],
    amount: (((i + 7) * 7919) % 48_000) / 100,
  }));
}
