/** Invented customers for the paging example. */
export interface Customer {
  id: number;
  name: string;
  city: string;
  orders: number;
}

const FIRST = ['Ada', 'Deniz', 'Elif', 'Ivan', 'Kerem', 'Lena', 'Mert', 'Omar', 'Petra', 'Sara', 'Tomas', 'Yuki'];
const LAST = ['Aksoy', 'Demir', 'Fischer', 'Garcia', 'Johansson', 'Kaya', 'Moreau', 'Novak', 'Rossi', 'Silva', 'Tanaka', 'Weber'];
const CITIES = ['Ankara', 'Berlin', 'Lisbon', 'Madrid', 'Oslo', 'Prague', 'Rome', 'Tokyo', 'Vienna', 'Warsaw'];

/** `count` customers, the same ones on every run. */
export function makeCustomers(count: number): Customer[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `${FIRST[i % FIRST.length]} ${LAST[(i * 5 + Math.floor(i / FIRST.length)) % LAST.length]}`,
    city: CITIES[(i * 3) % CITIES.length],
    orders: ((i * 37) % 90) + 1,
  }));
}
