import { jsPDF } from 'jspdf';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount, settled } from '../../tests/helpers';
import { PivotGrid } from '../components/pivotgrid/PivotGrid';
import type { PivotGridField } from '../components/pivotgrid/pivot-grid-field';
import type { PivotGridProps } from '../components/pivotgrid/pivot-grid-props';
import { exportPivotGrid } from './export-pivot-grid';
import type { PdfCell } from './pdf-cell';

type Sale = { id: number; region: string; city: string; product: string; amount: number };

const SALES: Sale[] = [
  { id: 1, region: 'East', city: 'Ankara', product: 'Tea', amount: 10 },
  { id: 2, region: 'East', city: 'Ankara', product: 'Figs', amount: 20 },
  { id: 3, region: 'East', city: 'Bursa', product: 'Tea', amount: 5 },
  { id: 4, region: 'West', city: 'Izmir', product: 'Figs', amount: 7 },
  { id: 5, region: 'West', city: 'Izmir', product: 'Tea', amount: 3 },
];

const amount = (more: Partial<PivotGridField<Sale>> = {}): PivotGridField<Sale> => ({ field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', ...more });
const FIELDS: PivotGridField<Sale>[] = [{ field: 'region', title: 'Region', area: 'row' }, { field: 'city', title: 'City', area: 'row' }, { field: 'product', title: 'Product', area: 'column' }, amount()];

async function make(props: Partial<PivotGridProps<Sale>> = {}) {
  const grid = mount(new PivotGrid<Sale>({ data: SALES, fields: FIELDS, rowHeight: 30, locale: 'en-US', rowHeaderLayout: 'tabular', ...props } as PivotGridProps<Sale>));
  const vp = grid.viewport.element;
  Object.defineProperty(vp, 'clientWidth', { configurable: true, get: () => 900 });
  Object.defineProperty(vp, 'clientHeight', { configurable: true, get: () => 400 });
  (grid as unknown as { askMeasure(): void }).askMeasure();
  for (let i = 0; i < 4; i++) await settled();
  return grid;
}

/** A jsPDF document whose text calls are recorded: the text and where, on which page. */
function recorded() {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const texts: { text: string; x: number; page: number }[] = [];
  const text = doc.text.bind(doc);
  vi.spyOn(doc, 'text').mockImplementation(((t: string | string[], x: number, y: number, o?: object) => {
    texts.push({ text: Array.isArray(t) ? t.join('\n') : t, x, page: doc.getCurrentPageInfo().pageNumber });
    return text(t, x, y, o as never);
  }) as typeof doc.text);
  return { doc, texts };
}

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('exportPivotGrid (pdf)', () => {
  it('draws the corner, the headers and the lines with the pivot’s texts, totals bold', async () => {
    const grid = await make();
    const { doc, texts } = recorded();
    const cells: { text: string; style?: string; area: string }[] = [];
    await exportPivotGrid({ jsPDFDocument: doc, component: grid, customizeCell: (e) => cells.push({ text: (e.pdfCell as PdfCell).text, style: e.pdfCell.font.style, area: e.pivotCell.area }) });
    expect(texts.map((t) => t.text)).toEqual(['Region', 'City', 'Figs', 'Tea', 'Grand total', 'East', '20', '15', '35', 'West', '7', '3', '10', 'Grand total', '27', '18', '45']);
    expect(cells.find((c) => c.text === '20')?.style).toBe('normal');
    expect(cells.filter((c) => c.text === '35' || c.text === '45').map((c) => c.style)).toEqual(['bold', 'bold']);
    expect(doc.getNumberOfPages()).toBe(1);
    await grid.dispose();
  });

  it('draws the columns that do not fit on the next page, after the row headers again', async () => {
    const grid = await make({ fields: [...FIELDS.slice(0, 3), amount(), amount({ name: 'share', title: 'Share', summaryDisplayMode: 'percentOfColumnTotal' })] });
    const { doc, texts } = recorded();
    await exportPivotGrid({ jsPDFDocument: doc, component: grid });
    expect(doc.getNumberOfPages()).toBe(2);
    const page = (n: number) => texts.filter((t) => t.page === n).map((t) => t.text);
    // Six data columns of 90 points beside 240 of row headers: three a page.
    expect(page(1).slice(0, 8)).toEqual(['Figs', 'Tea', 'Region', 'City', 'Amount', 'Share', 'Amount', 'East']);
    expect(page(2).slice(0, 7)).toEqual(['Tea', 'Grand total', 'Region', 'City', 'Share', 'Amount', 'Share']);
    expect(page(2)).toContain('East');
    const narrowed = recorded();
    await exportPivotGrid({ jsPDFDocument: narrowed.doc, component: grid, splitColumns: false });
    expect(narrowed.doc.getNumberOfPages()).toBe(1);
    await grid.dispose();
  });

  it('indents a member by its level in the tree layout', async () => {
    const grid = await make({ rowHeaderLayout: 'tree' });
    [...grid.element.querySelectorAll<HTMLElement>('.mx-pivot-grid__header[data-expandable]')].find((h) => h.textContent!.includes('East'))!.click();
    for (let i = 0; i < 4; i++) await settled();
    const { doc, texts } = recorded();
    await exportPivotGrid({ jsPDFDocument: doc, component: grid });
    const x = (text: string) => texts.find((t) => t.text === text)!.x;
    expect(x('Ankara') - x('East')).toBeCloseTo(10);
    expect(x('West')).toBeCloseTo(x('East'));
    await grid.dispose();
  });
});
