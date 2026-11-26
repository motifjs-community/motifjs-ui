import { data } from '@motifx-community/data';

/** A sale the endpoint holds. */
export interface SaleRow {
  id: number;
  region: string;
  city: string;
  date: string;
  amount: number;
}

const REGIONS = ['Marmara', 'Aegean', 'Mediterranean', 'Central Anatolia', 'Black Sea', 'Eastern Anatolia'];
const CITIES = Array.from({ length: 180 }, (_, c) => `City ${String(c + 1).padStart(3, '0')}`);
const DAYS = Array.from({ length: 730 }, (_, d) => {
  const day = new Date(2024, 0, 1 + d);
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
});

/** The rows the endpoint holds: 6,000 sales of 180 cities in 6 regions over two years. */
export const salesRows: SaleRow[] = Array.from({ length: 6000 }, (_, i) => {
  const city = (i * 31) % CITIES.length;
  return { id: i + 1, region: REGIONS[city % REGIONS.length], city: CITIES[city], date: DAYS[(i * 13) % DAYS.length], amount: ((i * 7919) % 90_000) / 100 };
});

// How the engine reads the rows: the locale of texts, and that `date` holds dates (they arrive in JSON as text).
const ctx: data.EvaluateContext = { locale: 'en-US', fields: { date: 'date' } };

/** The endpoint: each body the adapter sends, answered with the memory engine over the rows, as a server would answer it. */
export function answerPivot(body: Record<string, unknown>): unknown {
  switch (body.kind) {
    case 'members':
      return data.pivotMembers(salesRows, body as unknown as data.PivotMembersOptions<SaleRow>, ctx);
    case 'counts': {
      const o = body as unknown as data.PivotCountsOptions<SaleRow>;
      const counts = data.pivotCounts(salesRows, o, ctx);
      return { counts: o.paths.map((path) => ({ path, count: counts.childCount(path) })) };
    }
    case 'cells':
      return data.pivotCellGroups(salesRows, body as unknown as data.PivotCellsOptions<SaleRow>, ctx);
    case 'blocks':
      return data.pivotBlocks(salesRows, body as unknown as data.PivotBlocksOptions<SaleRow>, ctx);
    default:
      // No `kind`: the body of a whole pivot.
      return data.pivotGroups(salesRows, body as unknown as data.PivotLoadOptions<SaleRow>, ctx);
  }
}
