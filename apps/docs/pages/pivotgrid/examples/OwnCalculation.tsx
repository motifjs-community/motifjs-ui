import { PivotGrid, type PivotGridField, type PivotGridSummaryCell } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

/**
 * How much more a product sells in a region than it does everywhere, 100 being the same: the product's share of the
 * region against its share of all sales.
 */
function index(cell: PivotGridSummaryCell<Sale>): number | null {
  const value = cell.value() as number | undefined;
  const region = cell.total('column').value() as number | undefined;
  const product = cell.total('row').value() as number | undefined;
  const all = cell.grandTotal().value() as number | undefined;
  if (!value || !region || !product || !all) return null;
  return (value / region / (product / all)) * 100;
}

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'product', title: 'Product', area: 'column' },
  { field: 'amount', title: 'Index', type: 'number', area: 'data', summaryType: 'sum', calculateSummaryValue: index, format: { maximumFractionDigits: 0 } },
];

/** A product's index in each region: a calculation of the field's own over the cell and its totals. */
export default function OwnCalculation() {
  return <PivotGrid class="pg-own-calculation" style="block-size: 18rem" data={sales} fields={fields} label="Product index by region" />;
}
