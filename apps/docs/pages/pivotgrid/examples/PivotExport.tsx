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
