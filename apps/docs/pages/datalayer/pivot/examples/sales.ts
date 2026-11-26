/** A sale of the first example: a region, a city, a day and an amount. */
export interface Sale {
  id: number;
  region: string;
  city: string;
  date: string;
  amount: number;
}

const PLACES = [
  { region: 'Marmara', cities: ['İstanbul', 'Bursa', 'Kocaeli'] },
  { region: 'Aegean', cities: ['İzmir', 'Denizli', 'Muğla'] },
  { region: 'Mediterranean', cities: ['Antalya', 'Mersin', 'Adana'] },
] as const;

/** `n` sales over three regions and the years 2024 to 2026, the same ones every time. */
export function makeSales(n = 405): Sale[] {
  return Array.from({ length: n }, (_, i) => {
    const place = PLACES[i % PLACES.length];
    const year = 2024 + (Math.floor(i / 9) % 3);
    const month = String(((i * 5) % 12) + 1).padStart(2, '0');
    const day = String(((i * 11) % 28) + 1).padStart(2, '0');
    return {
      id: i + 1,
      region: place.region,
      city: place.cities[Math.floor(i / 3) % place.cities.length],
      date: `${year}-${month}-${day}`,
      amount: ((i * 7919) % 90_000) / 100,
    };
  });
}
