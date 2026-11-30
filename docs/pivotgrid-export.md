# PivotGrid: Export

> PivotGrid · @motifx-community/ui 0.1.0-beta.19

A pivot exports what it shows, whole: the line of every open member, read in full where the pivot is read in parts. It writes CSV itself; Excel and PDF are written by the kit's `excel` and `pdf` entries, with the ExcelJS and jsPDF your application brings.

## Export

`export={{ formats }}` puts an export button at the end of the field panel and “Export” in the table's menu: with one format it runs at once, with several it offers each. `exportTo(format)` does the same from code. The pivot saves `'csv'` itself (`exportCsv`); any other format raises `onExporting`, where the file is written. `onExported` follows.

```tsx
export type Sale = { id: number; region: string; city: string; product: string; date: string; amount: number; units: number };

const PLACES: [string, string][] = [
  ['Marmara', 'İstanbul'],
  ['Marmara', 'Bursa'],
  ['Central Anatolia', 'Ankara'],
  ['Central Anatolia', 'Konya'],
  ['Aegean', 'İzmir'],
  ['Aegean', 'Muğla'],
  ['Black Sea', 'Trabzon'],
  ['Mediterranean', 'Antalya'],
];
const PRODUCTS = ['Tea', 'Coffee', 'Hazelnuts', 'Figs', 'Olive oil'];

/** Sales spread over the places, the products and the days of 2024 and 2025; the same rows every time. */
export function makeSales(count: number): Sale[] {
  return Array.from({ length: count }, (_, i) => {
    const [region, city] = PLACES[(i * 7) % PLACES.length];
    const day = new Date(2024, 0, 1 + ((i * 13) % 731));
    return {
      id: i + 1,
      region,
      city,
      product: PRODUCTS[(i * 3) % PRODUCTS.length],
      date: `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`,
      amount: ((i * 7919) % 50000) / 100,
      units: 1 + ((i * 31) % 12),
    };
  });
}
```

## Excel

`exportPivotGrid` of `@motifx-community/ui/excel` writes the pivot to an ExcelJS worksheet: the column headers merged over the columns they cover and the row headers down the lines they cover, numbers kept numbers with the format their cells show them with, totals bold, the headers kept in view. In the tree layout a member is indented by its level, and the rows of an open member fold under it.

A table larger than a worksheet (1,048,576 rows, 16,384 columns) goes on in worksheets added after it, “Sales (2)” and on, each with the rows of column headers and the columns of row headers again; `worksheets` lists them all.

## PDF

`exportPivotGrid` of `@motifx-community/ui/pdf` draws the pivot on a jsPDF document. Rows that do not fit go on to the next page under the column headers again; columns that do not fit go on to the next pages after the row headers again (`splitColumns: false` narrows them instead). jsPDF's own fonts write Latin-1 only: add a font that has the letters you need.

## Read in parts

A pivot [read in parts](pivotgrid-remote.md#parts) is read whole first, a run of rows at a time with their values, while the load panel over the table tells the rows read and offers to stop (`loadPanel`, `onProgress`, `signal`; a stopped export rejects with an `AbortError`). A member opened or closed meanwhile stops it too: what it wrote would not be one table.

A run is as many rows as 20,000 cells across every column, and the next run is read while one is written. The million orders of the [Remote data](pivotgrid-remote.md#parts) example, their 100,017 rows of regions and customers by year, export to CSV in about nine seconds in Chrome on a desktop machine, in 32 requests: the example's server, which answers one request at a time, takes about seven seconds of them, and the pivot about two.

## A writer of your own

`exportSheet(options, write)` gives a writer the pivot as rows of cells: the rows of column headers and the corner (`headerRows`), the columns of row headers (`headerColumns`), the merges, and each cell's value, text and number format with the cell of the pivot it stands for (`pivotCell`: its area, kind, paths and data field). The Excel and PDF functions are written on it.

## Feedback

Loading issues…

## Example files

`PivotExport.tsx`

```tsx
import { reactive } from '@motifx/core';
import { PivotGrid, type PivotGridExportingEventArgs, type PivotGridField } from '@motifx-community/ui';
import { exportPivotGrid as exportToExcel } from '@motifx-community/ui/excel';
import { exportPivotGrid as exportToPdf } from '@motifx-community/ui/pdf';
import { useNotoSans } from './pdf-font';
import { makeSales, type Sale } from './sales';

const sales = makeSales(20000);

const fields: PivotGridField<Sale>[] = [
  { field: 'region', title: 'Region', area: 'row' },
  { field: 'city', title: 'City', area: 'row' },
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'] },
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 } },
];

/** Saves a file through a link the browser downloads. */
function saveFile(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** The export button at the end of the field panel, and "Export" in the menu: CSV by the pivot, Excel and PDF written in `onExporting`. */
export default function PivotExport() {
  const s = reactive({ saved: '' });

  // The pivot raises onExporting for 'xlsx' and 'pdf'; the file is written here. ExcelJS and jsPDF load the first time
  // someone exports, so the page does not carry them until then.
  const onExporting = async (e: PivotGridExportingEventArgs) => {
    if (e.format === 'xlsx') {
      const { default: ExcelJS } = await import('exceljs');
      const workbook = new ExcelJS.Workbook();
      const result = await exportToExcel({ component: e.component, worksheet: workbook.addWorksheet('Sales') });
      const buffer = await workbook.xlsx.writeBuffer();
      saveFile(new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Sales.xlsx');
      s.saved = `Sales.xlsx: ${result.to.row} rows, ${result.to.column} columns`;
    } else if (e.format === 'pdf') {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF();
      await useNotoSans(doc);
      await exportToPdf({ jsPDFDocument: doc, component: e.component, margin: 14 });
      doc.save('Sales.pdf');
      s.saved = `Sales.pdf: ${doc.getNumberOfPages()} pages`;
    }
  };

  return (
    <>
      <PivotGrid
        class="pg-export"
        style="block-size: 20rem"
        data={sales}
        fields={fields}
        label="Sales by region and quarter"
        fieldPanel={{ visible: true }}
        export={{ formats: ['xlsx', 'pdf', 'csv'], fileName: 'Sales' }}
        onExporting={onExporting}
        onExported={(e) => e.format === 'csv' && (s.saved = `Sales.csv: ${e.rows} rows`)}
      />
      <output class="pg-export-saved">{() => s.saved}</output>
    </>
  );
}
```

`pdf-font.ts`

```tsx
import type { jsPDF } from 'jspdf';

// jsPDF's own fonts write Latin-1 only: "İzmir" and "Muğla" need a font that has their letters.
const FONT = 'https://cdn.jsdelivr.net/npm/@expo-google-fonts/noto-sans@0.2.3/';
let font: Promise<{ regular: string; bold: string }> | null = null;

async function base64(url: string): Promise<string> {
  const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());
  let text = '';
  for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(text);
}

/** Noto Sans in the document, fetched once; without the network the document keeps jsPDF's own font. */
export async function useNotoSans(doc: jsPDF) {
  font ??= Promise.all([base64(`${FONT}NotoSans_400Regular.ttf`), base64(`${FONT}NotoSans_700Bold.ttf`)]).then(([regular, bold]) => ({ regular, bold }));
  try {
    const { regular, bold } = await font;
    doc.addFileToVFS('NotoSans-Regular.ttf', regular);
    doc.addFont('NotoSans-Regular.ttf', 'NotoSans', 'normal');
    doc.addFileToVFS('NotoSans-Bold.ttf', bold);
    doc.addFont('NotoSans-Bold.ttf', 'NotoSans', 'bold');
    doc.setFont('NotoSans', 'normal');
  } catch {
    font = null;
  }
}
```

`sales.ts`

```tsx
export type Sale = { id: number; region: string; city: string; product: string; date: string; amount: number; units: number };

const PLACES: [string, string][] = [
  ['Marmara', 'İstanbul'],
  ['Marmara', 'Bursa'],
  ['Central Anatolia', 'Ankara'],
  ['Central Anatolia', 'Konya'],
  ['Aegean', 'İzmir'],
  ['Aegean', 'Muğla'],
  ['Black Sea', 'Trabzon'],
  ['Mediterranean', 'Antalya'],
];
const PRODUCTS = ['Tea', 'Coffee', 'Hazelnuts', 'Figs', 'Olive oil'];

/** Sales spread over the places, the products and the days of 2024 and 2025; the same rows every time. */
export function makeSales(count: number): Sale[] {
  return Array.from({ length: count }, (_, i) => {
    const [region, city] = PLACES[(i * 7) % PLACES.length];
    const day = new Date(2024, 0, 1 + ((i * 13) % 731));
    return {
      id: i + 1,
      region,
      city,
      product: PRODUCTS[(i * 3) % PRODUCTS.length],
      date: `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`,
      amount: ((i * 7919) % 50000) / 100,
      units: 1 + ((i * 31) % 12),
    };
  });
}
```
