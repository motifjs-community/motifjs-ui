/**
 * Real-browser checks of the PivotGrid export page: the field panel's export button is a menu of Excel, PDF and CSV; the
 * CSV is the pivot's table, the xlsx reads back with its merged headers, numbers and headers kept in view, the PDF has its
 * pages; the table's menu offers the same; axe in both themes.
 */
import { readFileSync } from 'node:fs';
import ExcelJS from 'exceljs';
import { useTheme } from '../theme.mjs';

export default async function ({ page, base, check, axeSource }) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // The PDF's font comes from the network: a failed fetch is no error of the page.
  page.on('console', (m) => m.type() === 'error' && !m.text().includes('Failed to load resource') && errors.push(m.text()));

  await page.goto(base + 'pivotgrid/export', { waitUntil: 'load' });
  const pivot = '.pg-export';
  await page.waitForSelector(`${pivot} .mx-pivot-grid__cell`, { timeout: 30000 });
  const button = page.locator(`${pivot} .mx-pivot-grid__export-button`);
  const menu = async () => {
    await button.click();
    await page.waitForSelector('[role="menu"] [role="menuitem"]');
  };
  await menu();
  const items = (await page.locator('[role="menu"] [role="menuitem"]').allTextContents()).map((t) => t.trim());
  check(
    'pivotgrid export: the button at the end of the field panel is a menu of the formats',
    (await button.getAttribute('aria-haspopup')) === 'menu' && (await button.getAttribute('aria-label')) === 'Export' && JSON.stringify(items) === JSON.stringify(['Export to Excel', 'Export to PDF', 'Export to CSV']),
    items.join(' | '),
  );

  // CSV, saved by the pivot: the rows of column headers, then a row per line.
  const [csvFile] = await Promise.all([page.waitForEvent('download', { timeout: 30_000 }), page.getByRole('menuitem', { name: 'Export to CSV' }).click()]);
  const lines = readFileSync(await csvFile.path(), 'utf8').replace(/^﻿/, '').split('\r\n');
  check(
    'pivotgrid export: the CSV is the pivot’s table',
    csvFile.suggestedFilename() === 'Sales.csv' && lines[0] === ',2024,2025,Grand total' && lines[1] === 'Region · City,,,' && lines.some((l) => l.startsWith('Aegean,')) && lines.at(-2).startsWith('Grand total,'),
    `${csvFile.suggestedFilename()} · ${lines.slice(0, 3).join(' / ')}`,
  );
  await page.waitForFunction(() => document.querySelector('.pg-export-saved')?.textContent.startsWith('Sales.csv'));
  check('pivotgrid export: onExported tells the rows written', (await page.textContent('.pg-export-saved')) === 'Sales.csv: 6 rows', await page.textContent('.pg-export-saved'));

  // Excel, written in onExporting with exportPivotGrid.
  await menu();
  const [xlsx] = await Promise.all([page.waitForEvent('download', { timeout: 30_000 }), page.getByRole('menuitem', { name: 'Export to Excel' }).click()]);
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(readFileSync(await xlsx.path()));
  const ws = workbook.getWorksheet('Sales');
  const cell = (a) => ws?.getCell(a);
  check(
    'pivotgrid export: the xlsx has the headers merged over what they cover',
    xlsx.suggestedFilename() === 'Sales.xlsx' && cell('B1')?.value === '2024' && cell('B2')?.master.address === 'B1' && cell('A2')?.value === 'Region · City' && cell('A3')?.value === 'Aegean' && cell('D1')?.value === 'Grand total',
    `${xlsx.suggestedFilename()} · ${cell('B1')?.value} · ${cell('B2')?.master.address} · ${cell('A2')?.value} · ${cell('A3')?.value}`,
  );
  const amount = cell('B3');
  check('pivotgrid export: the xlsx keeps numbers with their format, the headers in view', amount?.type === ExcelJS.ValueType.Number && String(amount.numFmt).includes('#,##0') && ws.views[0]?.state === 'frozen' && ws.views[0]?.xSplit === 1 && ws.views[0]?.ySplit === 2, `${amount?.value} ${amount?.numFmt} · ${JSON.stringify(ws?.views[0])}`);

  // PDF, written in onExporting with exportPivotGrid.
  await menu();
  const [pdf] = await Promise.all([page.waitForEvent('download', { timeout: 60_000 }), page.getByRole('menuitem', { name: 'Export to PDF' }).click()]);
  const text = readFileSync(await pdf.path()).toString('latin1');
  check('pivotgrid export: the download is a PDF', pdf.suggestedFilename() === 'Sales.pdf' && text.startsWith('%PDF') && (text.match(/\/Type\s*\/Page\b/g) ?? []).length >= 1, `${pdf.suggestedFilename()} · ${text.slice(0, 8)}`);
  await page.waitForFunction(() => document.querySelector('.pg-export-saved')?.textContent.startsWith('Sales.pdf'));

  // The table's menu has them under "Export".
  await page.locator(`${pivot} .mx-pivot-grid__cell`).first().click({ button: 'right' });
  await page.waitForSelector('.mx-context-menu [role="menuitem"]');
  const own = (await page.locator('.mx-context-menu [role="menuitem"]').allTextContents()).map((t) => t.trim());
  check('pivotgrid export: the table’s menu offers it', own.includes('Export'), own.join(' | '));
  await page.keyboard.press('Escape');

  // A pivot read in parts: the million orders of the Remote data page, read whole as they export, the panel counting.
  await page.goto(base + 'pivotgrid/remote', { waitUntil: 'load' });
  await page.waitForSelector('.pg-parts .mx-pivot-grid__cell:not([data-loading])', { timeout: 60000 });
  const panelSeen = page.waitForFunction(() => /of 100,017 rows/.test(document.querySelector('.pg-parts .mx-load-panel')?.textContent ?? ''), null, { timeout: 120_000, polling: 100 }).then(
    () => true,
    () => false,
  );
  const [orders] = await Promise.all([page.waitForEvent('download', { timeout: 180_000 }), page.locator('.pg-parts .mx-pivot-grid__export-button').click()]);
  const rows = readFileSync(await orders.path(), 'utf8').split('\r\n').filter(Boolean);
  check('pivotgrid export: a pivot read in parts exports every line', orders.suggestedFilename() === 'Orders.csv' && rows.length === 100_019 && rows[2] === 'Aegean,,,', `${orders.suggestedFilename()} · ${rows.length} lines · ${rows.slice(0, 3).join(' / ')}`);
  check('pivotgrid export: the panel counts the rows read', await panelSeen);
  await page.waitForFunction(() => document.querySelector('.pg-parts-exported')?.textContent);
  check('pivotgrid export: the example tells the time it took', /^Exported 100,017 rows in [\d.]+ s\.$/.test((await page.textContent('.pg-parts-exported')) ?? ''), await page.textContent('.pg-parts-exported'));
  await page.goto(base + 'pivotgrid/export', { waitUntil: 'load' });
  await page.waitForSelector(`${pivot} .mx-pivot-grid__cell`, { timeout: 30000 });

  for (const theme of ['light', 'dark']) {
    await useTheme(page, theme);
    await page.addScriptTag({ content: axeSource });
    const violations = await page.evaluate(async () => (await window.axe.run(document.querySelector('.docs-article'))).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`));
    check(`pivotgrid export: axe clean in ${theme}`, violations.length === 0, violations.join(' ;; '));
  }
  await useTheme(page, null);
  check('pivotgrid export: no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
}
