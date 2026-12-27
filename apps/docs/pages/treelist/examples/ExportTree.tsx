import { reactive } from '@motifx/core';
import { CheckBox, TreeList, type GridExportingEventArgs } from '@motifx-community/ui';
import { exportDataGrid as toExcel } from '@motifx-community/ui/excel';
import { exportDataGrid as toPdf } from '@motifx-community/ui/pdf';
import { BUDGET, columns } from './budget';

/** Saves a file through a link the browser downloads. */
function saveFile(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * The toolbar's export menu writes the tree to Excel (its levels fold) and PDF, with the closed rows or without them.
 * `layoutKey` keeps the open rows, the sort, the filters, the columns and the selection for the next visit.
 */
export default function ExportTree() {
  const s = reactive({ closed: false, saved: '' });
  // ExcelJS and jsPDF load the first time someone exports.
  const onExporting = async (e: GridExportingEventArgs) => {
    const collapsedRows = s.closed;
    if (e.format === 'xlsx') {
      const { default: ExcelJS } = await import('exceljs');
      const workbook = new ExcelJS.Workbook();
      const range = await toExcel({ component: e.component, worksheet: workbook.addWorksheet('Budget'), collapsedRows });
      const buffer = await workbook.xlsx.writeBuffer();
      saveFile(new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Budget.xlsx');
      s.saved = `Budget.xlsx: ${range.to.row - range.from.row} rows`;
    } else if (e.format === 'pdf') {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF();
      await toPdf({ jsPDFDocument: doc, component: e.component, collapsedRows, margin: 14 });
      doc.save('Budget.pdf');
      s.saved = `Budget.pdf: ${doc.getNumberOfPages()} page(s)`;
    }
  };
  return (
    <div style="display: grid; gap: var(--mx-space-3)">
      <CheckBox class="tl-export-closed" label="Include the rows below closed rows" x-model={() => s.closed} />
      <TreeList
        class="tl-export"
        style="block-size: 26rem"
        rows={BUDGET}
        expandedKeys={[1, 2]}
        columns={columns}
        label="Budget to export"
        locale="en"
        layoutKey="docs-treelist-budget"
        nodeSummary={[{ column: 'hours' }, { column: 'cost' }]}
        settings={{ exportButton: true, selection: 'multiple' }}
        export={{ formats: ['xlsx', 'pdf'] }}
        onExporting={onExporting}
      />
      <output class="tl-export-saved">{() => s.saved}</output>
    </div>
  );
}
