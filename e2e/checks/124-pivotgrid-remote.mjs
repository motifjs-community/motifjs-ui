/**
 * Real-browser checks of the PivotGrid remote data page: a million orders on a server in a worker, read in parts as
 * the view scrolls. No whole pivot is read, the first view takes three requests (one more for a level open by
 * default), a scroll reads the parts it reaches without long tasks, a far move fills its lines, every customer open is
 * placed by counts without one long answer, and 100,000 customers across scroll on a scaled bar to the last of them;
 * axe in both themes.
 */
import { useTheme } from '../theme.mjs';

export default async function ({ page, base, check, speed, axeSource }) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.addInitScript(() => {
    window.__long = [];
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.__long.push(Math.round(e.duration));
    }).observe({ type: 'longtask', buffered: true });
    // The longest answer of the server since it was last looked at.
    window.__largest = 0;
    const Native = window.Worker;
    window.Worker = class extends Native {
      constructor(...args) {
        super(...args);
        this.addEventListener('message', (e) => (window.__largest = Math.max(window.__largest, String(e.data?.body ?? '').length)));
      }
    };
  });

  const grid = page.locator('.pg-parts');
  const viewport = grid.locator('.mx-pivot-grid__viewport');
  // What the note under the pivot counts: parts of members, of values, whole pivots.
  const asked = async () => {
    const m = /Asked for (\d+) parts of members and (\d+) of values, (\d+) whole/.exec((await page.locator('.pg-parts-asked').textContent()) ?? '');
    return m ? { members: Number(m[1]), cells: Number(m[2]), whole: Number(m[3]) } : null;
  };
  const waiting = () =>
    page.evaluate(() => document.querySelectorAll('.pg-parts .mx-pivot-grid__row[data-kind="loading"], .pg-parts .mx-pivot-grid__header[data-kind="loading"], .pg-parts .mx-pivot-grid__cell[data-loading]').length);
  // Two frames first: the view takes a scroll on the next one, and until then shows the lines it had, all filled.
  const filled = async () => {
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    for (let i = 0; i < 100; i++) {
      if ((await grid.locator('.mx-pivot-grid__cell').count()) > 0 && (await waiting()) === 0) return true;
      await page.waitForTimeout(100);
    }
    return false;
  };
  const scrollBy = async (prop, by, steps) => {
    for (let i = 0; i < steps; i++) {
      await viewport.evaluate((v, [p, n]) => (v[p] += n), [prop, by]);
      await page.waitForTimeout(30);
    }
  };
  const columns = () => viewport.evaluate((v) => [...v.querySelectorAll('.mx-pivot-grid__header[data-axis="column"]')].map((h) => h.textContent.trim()));

  await page.goto(base + 'pivotgrid/remote', { waitUntil: 'load' });
  check('pivotgrid remote: the first view fills', await filled(), String(await waiting()));
  await page.waitForTimeout(300);
  const first = await asked();
  // Regions open by default: their members whole first, then the first part of each axis, then the values.
  check('pivotgrid remote: the first view in four requests, no whole pivot', first?.members === 3 && first.cells === 1 && first.whole === 0, JSON.stringify(first));
  check('pivotgrid remote: 100,000 customers down, under their regions', (await viewport.getAttribute('aria-rowcount')) === '100019', await viewport.getAttribute('aria-rowcount'));

  // A wheel's steps read the parts they reach, a part at a time, without long tasks.
  await grid.scrollIntoViewIfNeeded();
  const longBefore = await page.evaluate(() => window.__long.length);
  await scrollBy('scrollTop', 300, 20);
  const longs = await page.evaluate((n) => window.__long.slice(n), longBefore);
  speed('pivotgrid remote: no long task while scrolling', longs.length === 0, JSON.stringify(longs));
  check('pivotgrid remote: the lines scrolled to fill', await filled(), String(await waiting()));
  const scrolled = await asked();
  check('pivotgrid remote: a part at a time as the view nears it', scrolled.members - first.members <= 3 && scrolled.cells - first.cells <= 3 && scrolled.whole === 0, JSON.stringify(scrolled));

  // A far move waits until the scroll stops, then fills its lines.
  await viewport.evaluate((v) => (v.scrollTop = v.scrollHeight / 2));
  check('pivotgrid remote: a far move fills its lines', await filled(), String(await waiting()));

  // Every customer open with its years below, 400,000 lines: placed by the counts of their parts, read a part at a time.
  const closed = await asked();
  await page.evaluate(() => (window.__largest = 0));
  await page.getByRole('button', { name: 'Customers open' }).click();
  await page.waitForFunction(() => Number(document.querySelector('.pg-parts .mx-pivot-grid__viewport')?.getAttribute('aria-rowcount')) > 300000, null, { timeout: 30000 }).catch(() => {});
  check('pivotgrid remote: every customer open fills', await filled(), String(await waiting()));
  await page.waitForTimeout(300);
  const opened = await asked();
  check('pivotgrid remote: every customer open, 400,000 lines in four requests', (await viewport.getAttribute('aria-rowcount')) === '400018' && opened.members - closed.members === 4 && opened.cells === closed.cells && opened.whole === 0, `${await viewport.getAttribute('aria-rowcount')} · ${JSON.stringify(closed)} → ${JSON.stringify(opened)}`);
  await scrollBy('scrollTop', 300, 20);
  check('pivotgrid remote: open customers scrolled to fill', await filled(), String(await waiting()));
  const wheeled = await asked();
  check('pivotgrid remote: open customers, each part asked for once', wheeled.members - opened.members <= 5, `${wheeled.members - opened.members} more`);
  await viewport.evaluate((v) => (v.scrollTop = v.scrollHeight / 2));
  check('pivotgrid remote: the middle of the open customers fills', await filled(), String(await waiting()));
  await viewport.evaluate((v) => (v.scrollTop = v.scrollHeight));
  check('pivotgrid remote: the end of the open customers fills', await filled(), String(await waiting()));
  const largest = await page.evaluate(() => window.__largest);
  check('pivotgrid remote: no answer brings the customers whole', largest > 0 && largest < 100_000, `${(largest / 1024).toFixed(1)} KB`);

  // 100,000 customers across: the first view in three requests, the scroll scaled, its end the last customer.
  const down = await asked();
  await page.getByRole('button', { name: 'Customers across' }).click();
  await page.waitForFunction(() => Number(document.querySelector('.pg-parts .mx-pivot-grid__viewport')?.getAttribute('aria-colcount')) > 1000, null, { timeout: 30000 }).catch(() => {});
  check('pivotgrid remote: across fills', await filled(), String(await waiting()));
  await page.waitForTimeout(300);
  const across = await asked();
  check('pivotgrid remote: across, the first view in three requests', across.members - down.members === 2 && across.cells - down.cells === 1 && across.whole === 0, `${JSON.stringify(down)} → ${JSON.stringify(across)}`);
  check('pivotgrid remote: 100,000 customers across', (await viewport.getAttribute('aria-colcount')) === '100002', await viewport.getAttribute('aria-colcount'));
  const width = await viewport.evaluate((v) => v.scrollWidth);
  check('pivotgrid remote: the scroll across is scaled to what a browser scrolls', width > 9_000_000 && width <= 10_001_000, String(width));
  await scrollBy('scrollLeft', 400, 15);
  check('pivotgrid remote: columns scrolled to fill', await filled(), String(await waiting()));
  await viewport.evaluate((v) => (v.scrollLeft = v.scrollWidth));
  check('pivotgrid remote: the end across fills', await filled(), String(await waiting()));
  const end = await columns();
  check('pivotgrid remote: the end across is the last customer and the grand total', end.slice(-2).join() === 'Customer 099999,Grand total', end.slice(-3).join());
  await viewport.evaluate((v) => (v.scrollLeft = v.scrollWidth / 2));
  check('pivotgrid remote: the middle across fills', await filled(), String(await waiting()));
  const middle = (await columns()).filter((c) => c.startsWith('Customer')).map((c) => Number(c.slice(9)));
  check('pivotgrid remote: the middle across is the middle customers', middle.some((n) => n > 45_000 && n < 55_000), middle.slice(0, 4).join());

  for (const theme of ['light', 'dark']) {
    await useTheme(page, theme);
    await page.addScriptTag({ content: axeSource });
    const violations = await page.evaluate(async () => (await window.axe.run(document.querySelector('.docs-article'))).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`));
    check(`pivotgrid remote: axe clean in ${theme}`, violations.length === 0, violations.join(' ;; '));
  }
  await useTheme(page, null);
  check('pivotgrid remote: no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
}
