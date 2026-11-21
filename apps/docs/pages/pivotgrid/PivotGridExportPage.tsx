import { Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import PivotExport from './examples/PivotExport';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

export default function PivotGridExportPage() {
  return (
    <>
      <p class="lead">
        <Rich text="A pivot exports what it shows, whole: the line of every open member, read in full where the pivot is read in parts. It writes CSV itself; Excel and PDF are written by the kit's `excel` and `pdf` entries, with the ExcelJS and jsPDF your application brings." />
      </p>

      <Section anchor="export" title="Export">
        <p>
          <Rich text="`export={{ formats }}` puts an export button at the end of the field panel and “Export” in the table's menu: with one format it runs at once, with several it offers each. `exportTo(format)` does the same from code. The pivot saves `'csv'` itself (`exportCsv`); any other format raises `onExporting`, where the file is written. `onExported` follows." />
        </p>
        <Example files={code('PivotExport.tsx', 'pdf-font.ts', 'sales.ts')} stack>
          <PivotExport />
        </Example>
      </Section>

      <Section anchor="excel" title="Excel">
        <p>
          <Rich text="`exportPivotGrid` of `@motifx-community/ui/excel` writes the pivot to an ExcelJS worksheet: the column headers merged over the columns they cover and the row headers down the lines they cover, numbers kept numbers with the format their cells show them with, totals bold, the headers kept in view. In the tree layout a member is indented by its level, and the rows of an open member fold under it." />
        </p>
        <p>
          <Rich text="A table larger than a worksheet (1,048,576 rows, 16,384 columns) goes on in worksheets added after it, “Sales (2)” and on, each with the rows of column headers and the columns of row headers again; `worksheets` lists them all." />
        </p>
      </Section>

      <Section anchor="pdf" title="PDF">
        <p>
          <Rich text="`exportPivotGrid` of `@motifx-community/ui/pdf` draws the pivot on a jsPDF document. Rows that do not fit go on to the next page under the column headers again; columns that do not fit go on to the next pages after the row headers again (`splitColumns: false` narrows them instead). jsPDF's own fonts write Latin-1 only: add a font that has the letters you need." />
        </p>
      </Section>

      <Section anchor="parts" title="Read in parts">
        <p>
          <Rich text="A pivot [read in parts](/pivotgrid/remote#parts) is read whole first, a run of rows at a time with their values, while the load panel over the table tells the rows read and offers to stop (`loadPanel`, `onProgress`, `signal`; a stopped export rejects with an `AbortError`). A member opened or closed meanwhile stops it too: what it wrote would not be one table." />
        </p>
        <p>
          <Rich text="A run is as many rows as 20,000 cells across every column, and the next run is read while one is written. The million orders of the [Remote data](/pivotgrid/remote#parts) example, their 100,017 rows of regions and customers by year, export to CSV in about nine seconds in Chrome on a desktop machine, in 32 requests: the example's server, which answers one request at a time, takes about seven seconds of them, and the pivot about two." />
        </p>
      </Section>

      <Section anchor="sheet" title="A writer of your own">
        <p>
          <Rich text="`exportSheet(options, write)` gives a writer the pivot as rows of cells: the rows of column headers and the corner (`headerRows`), the columns of row headers (`headerColumns`), the merges, and each cell's value, text and number format with the cell of the pivot it stands for (`pivotCell`: its area, kind, paths and data field). The Excel and PDF functions are written on it." />
        </p>
      </Section>
    </>
  );
}
