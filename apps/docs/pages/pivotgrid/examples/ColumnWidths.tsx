import { reactive } from '@motifx/core';
import { PivotGrid, type PivotGridColumn, type PivotGridField } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'product', title: 'Product', area: 'column' },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },
];

const sales = makeSales(20000);

/** What a column is called: its field's title. */
const titleOf = (column: PivotGridColumn<Sale>) => ('field' in column && column.field ? column.field.title : column.area);

/** Columns resized at the end of a header (a title of the corner for a column of row headers), or with "Width" in its menu and the arrow keys. */
export default function ColumnWidths() {
  const s = reactive({ told: '' });

  return (
    <>
      <PivotGrid
        class="pg-widths"
        style="block-size: 20rem"
        data={sales}
        fields={fields}
        rowHeaderLayout="tabular"
        label="Sales by city and product"
        columnResizing={{ minWidth: 60 }}
        onColumnResized={(e) => (s.told = `${titleOf(e.column)}: ${e.width} px`)}
      />
      <output class="pg-widths-told">{() => s.told}</output>
    </>
  );
}
