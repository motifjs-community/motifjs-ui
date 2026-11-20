/**
 * Real-browser checks of the PivotGrid pages: members open by the pointer and the keys, a far cell is scrolled to, a
 * server's pivot loads the open members and tells a failed answer, the fields' areas, intervals, order, filters and
 * summaries, the totals and the layouts, events, cell templates, the locale, right to left, axe in both themes.
 */
import { useTheme } from '../theme.mjs';

export default async function ({ page, base, check, axeSource }) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  // The body rows of a pivot in their order, each as its cells' texts in column order.
  const rowsOf = (sel) =>
    page.evaluate((s) => {
      const index = (el, name) => Number(el.getAttribute(name));
      return [...document.querySelectorAll(`${s} .mx-pivot-grid__body > .mx-pivot-grid__row`)]
        .sort((a, b) => index(a, 'aria-rowindex') - index(b, 'aria-rowindex'))
        .map((r) => [...r.children].sort((a, b) => index(a, 'aria-colindex') - index(b, 'aria-colindex')).map((c) => c.textContent.trim()).join(' | '));
    }, sel);
  const columnsOf = (sel) => page.evaluate((s) => [...document.querySelectorAll(`${s} .mx-pivot-grid__head .mx-pivot-grid__header[data-axis='column']`)].map((c) => c.textContent.trim()), sel);
  // Waits until `test` holds of the rows (or the column headers), and tells whether it did.
  const until = async (read, sel, test) => {
    for (let i = 0; i < 50; i++) {
      if (test(await read(sel))) return true;
      await page.waitForTimeout(100);
    }
    return false;
  };
  const example = (sel) => page.locator('.docs-example').filter({ has: page.locator(sel) });
  const ready = (sel) => page.waitForSelector(`${sel} .mx-pivot-grid__cell`, { timeout: 30000 });
  const axe = async (label) => {
    for (const theme of ['light', 'dark']) {
      await useTheme(page, theme);
      await page.addScriptTag({ content: axeSource });
      const violations = await page.evaluate(async () => (await window.axe.run(document.querySelector('.docs-article'))).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`));
      check(`pivotgrid ${label}: axe clean in ${theme}`, violations.length === 0, violations.join(' ;; '));
    }
    await useTheme(page, null);
  };

  // Overview: a member opens by the pointer and by Enter, the keys move between cells, Ctrl + End reaches the far corner.
  await page.goto(base + 'pivotgrid', { waitUntil: 'load' });
  const overview = page.locator('.mx-pivot-grid').first();
  await overview.locator('.mx-pivot-grid__cell').first().waitFor({ timeout: 30000 });
  const header = (g, text) => g.locator('.mx-pivot-grid__header[data-expandable]', { hasText: text }).first();
  await header(overview, 'Aegean').click({ position: { x: 150, y: 10 } });
  check('pivotgrid: a press anywhere on a member header opens it', (await header(overview, 'Aegean').getAttribute('aria-expanded')) === 'true');
  await header(overview, 'Aegean').press('Enter');
  check('pivotgrid: Enter closes it, and the header keeps the focus', (await header(overview, 'Aegean').getAttribute('aria-expanded')) === 'false' && (await page.evaluate(() => document.activeElement?.textContent?.trim())) === 'Aegean');
  await page.keyboard.press('ArrowRight');
  const label = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '');
  check('pivotgrid: the cell beside it reads its row, its column, its data field and its value', /^Aegean, 2024, Amount: [\d,]+$/.test(label), label);
  check('pivotgrid: one Tab stop', (await overview.locator('[tabindex="0"]').count()) === 1);

  const large = page.locator('.mx-pivot-grid').nth(2);
  await large.scrollIntoViewIfNeeded();
  await large.locator('.mx-pivot-grid__cell').first().waitFor({ timeout: 30000 });
  await large.locator('[tabindex="0"]').focus();
  await page.keyboard.press('Control+End');
  await page.waitForTimeout(300);
  const far = await page.evaluate(() => {
    const vp = document.activeElement.closest('.mx-pivot-grid__viewport');
    return { label: document.activeElement.getAttribute('aria-label'), end: Math.abs(vp.scrollTop - (vp.scrollHeight - vp.clientHeight)) <= 1 && Math.abs(Math.abs(vp.scrollLeft) - (vp.scrollWidth - vp.clientWidth)) <= 1 };
  });
  check('pivotgrid: Ctrl + End focuses the grand total of 100,000 sales and scrolls to it', far.end && /^Grand total, Grand total, Amount: [\d,]+$/.test(far.label ?? ''), JSON.stringify(far));
  const drawn = await large.locator('.mx-pivot-grid__cell').count();
  check('pivotgrid: only the cells in view are drawn', drawn > 0 && drawn < 600, String(drawn));

  // A server's pivot: an open member asks again; a failed answer is told with Retry, which loads it.
  const server = '.pg-server';
  await page.locator(server).scrollIntoViewIfNeeded();
  await ready(server);
  const answers = () => page.locator('.pg-server-answers').textContent();
  check('pivotgrid server: the first answer is for no open member', await until(answers, null, (t) => t === 'Answers: 1 · open members in the last: 0'), await answers());
  await header(page.locator(server), 'Marmara').click();
  check('pivotgrid server: opening a member asks for its children', await until(answers, null, (t) => t === 'Answers: 2 · open members in the last: 1'), await answers());
  check('pivotgrid server: its children arrive', await until(rowsOf, server, (rows) => rows.some((r) => r.startsWith('İstanbul'))));
  await example(server).getByRole('button', { name: 'Fail the next answer' }).click();
  await header(page.locator(server), 'Aegean').click();
  const note = page.locator(`${server} .mx-pivot-grid__note`);
  await note.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
  check('pivotgrid server: a failed answer is told under the table', (await note.isVisible()) && (await note.getAttribute('role')) === 'alert', await note.textContent());
  await note.getByRole('button').click();
  check('pivotgrid server: Retry loads it, with the member open', await until(rowsOf, server, (rows) => rows.some((r) => r.startsWith('İzmir'))));
  check('pivotgrid server: the note goes', !(await note.isVisible()));
  await axe('overview');

  // Fields: areas, intervals, order, filters, summaries, values read by functions.
  await page.goto(base + 'pivotgrid/fields', { waitUntil: 'load' });
  for (const sel of ['.pg-areas', '.pg-intervals', '.pg-sorting', '.pg-filtering', '.pg-summaries', '.pg-computed']) await ready(sel);
  check('pivotgrid areas: a filter field keeps four cities', (await rowsOf('.pg-areas')).map((r) => r.split(' | ')[0]).join() === 'Aegean,Central Anatolia,Marmara,Grand total', (await rowsOf('.pg-areas')).join(' / '));
  await example('.pg-areas').getByRole('button', { name: 'Swap rows and columns' }).click();
  check('pivotgrid areas: rows and columns swap', await until(columnsOf, '.pg-areas', (c) => c[0] === 'Aegean'), (await columnsOf('.pg-areas')).join());
  await example('.pg-intervals').getByRole('button', { name: 'Day of the week' }).click();
  check('pivotgrid intervals: dates by the day of the week, from Sunday', await until(rowsOf, '.pg-intervals', (r) => r.length === 8 && r[0].startsWith('Sunday')), (await rowsOf('.pg-intervals')).join(' / '));
  check('pivotgrid intervals: amounts by ranges of 100', (await columnsOf('.pg-intervals'))[0] === '0 – 100', (await columnsOf('.pg-intervals')).join());
  await example('.pg-sorting').getByRole('button', { name: 'By text' }).click();
  check('pivotgrid sorting: months by their names', await until(rowsOf, '.pg-sorting', (r) => r[0].startsWith('April') && r[1].startsWith('August')), (await rowsOf('.pg-sorting')).slice(0, 3).join(' / '));
  await example('.pg-sorting').getByRole('button', { name: 'By amount' }).click();
  await example('.pg-sorting').getByRole('checkbox', { name: 'Descending' }).check();
  const totals = (rows) => rows.slice(0, -1).map((r) => Number(r.split(' | ').at(-1).replace(/,/g, '')));
  check('pivotgrid sorting: months by their total, largest first', await until(rowsOf, '.pg-sorting', (r) => totals(r).every((n, i, all) => i === 0 || all[i - 1] >= n) && totals(r)[0] > totals(r).at(-1)), (await rowsOf('.pg-sorting')).slice(0, 3).join(' / '));
  const regions = (rows) => rows.filter((r) => / total \|/.test(r) && !r.startsWith('Grand total')).map((r) => r.split(' total')[0]);
  check('pivotgrid filtering: the chosen regions', (await regions(await rowsOf('.pg-filtering'))).join() === 'Aegean,Marmara', (await rowsOf('.pg-filtering')).join(' / '));
  await example('.pg-filtering').getByRole('checkbox', { name: 'Leave these out' }).check();
  check('pivotgrid filtering: every region but those', await until(rowsOf, '.pg-filtering', (r) => regions(r).join() === 'Black Sea,Central Anatolia,Mediterranean'), (await rowsOf('.pg-filtering')).join(' / '));
  await example('.pg-filtering').getByRole('button', { name: '2025' }).click();
  check('pivotgrid filtering: a member of an interval keeps its year', await until(columnsOf, '.pg-filtering', (c) => c.includes('2025') && !c.includes('2024')), (await columnsOf('.pg-filtering')).join());
  check('pivotgrid summaries: the summary types under the grand total', (await columnsOf('.pg-summaries')).join().startsWith('Grand total,Sales,Cities,Total,Average'), (await columnsOf('.pg-summaries')).join());
  const grand = (await rowsOf('.pg-summaries')).at(-1).split(' | ');
  check('pivotgrid summaries: the grand total counts every sale and the different cities', grand[0] === 'Grand total' && grand[1] === '20,000' && grand[2] === '8', grand.join(' | '));
  await page.locator('.pg-summaries [tabindex="0"]').focus();
  await page.keyboard.press('Control+End');
  const perUnit = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '');
  check('pivotgrid summaries: a custom summary', /^Grand total, Grand total, Per unit: \d+\.\d{1,2}$/.test(perUnit), perUnit);
  check('pivotgrid computed: members read and shown by functions, in their order', (await columnsOf('.pg-computed')).join() === 'Winter,Spring,Summer,Autumn,Grand total', (await columnsOf('.pg-computed')).join());
  check('pivotgrid computed: values shown by a function', (await rowsOf('.pg-computed'))[0].endsWith(' pcs'), (await rowsOf('.pg-computed'))[0]);
  await axe('fields');

  // Layout: totals, where they stand, the two layouts, events, cells.
  await page.goto(base + 'pivotgrid/layout', { waitUntil: 'load' });
  for (const sel of ['.pg-totals', '.pg-tabular', '.pg-expanding', '.pg-cells']) await ready(sel);
  const kinds = (sel) => page.evaluate((s) => [...document.querySelectorAll(`${s} .mx-pivot-grid__body > .mx-pivot-grid__row`)].map((r) => r.dataset.kind), sel);
  check('pivotgrid totals: open members have totals', (await kinds('.pg-totals')).includes('total'));
  await example('.pg-totals').getByRole('checkbox', { name: 'Row totals' }).uncheck();
  check('pivotgrid totals: row totals switch off', await until(kinds, '.pg-totals', (k) => k.length > 0 && !k.includes('total')));
  await example('.pg-totals').getByRole('checkbox', { name: 'Row totals' }).check();
  await example('.pg-totals').getByRole('button', { name: 'Before, rows' }).click();
  // In the tree, a total before the children stands on its member's own line.
  check('pivotgrid totals: before their members', await until(rowsOf, '.pg-totals', (r) => r[0].startsWith('Grand total |') && /^Aegean \| [\d,]+/.test(r[1]) && !r.some((x) => x.startsWith('Aegean total'))), (await rowsOf('.pg-totals')).slice(0, 3).join(' / '));
  await example('.pg-tabular').getByRole('button', { name: 'Tree' }).click();
  await example('.pg-tabular').getByRole('button', { name: 'Down' }).click();
  check('pivotgrid layout: a tree with the data fields down the rows', await until(rowsOf, '.pg-tabular', (r) => r.some((x) => /(^| \| )Amount \|/.test(x)) && r.some((x) => /(^| \| )Units \|/.test(x))), (await rowsOf('.pg-tabular')).slice(0, 4).join(' / '));
  const log = () => page.locator('.pg-expanding-log').textContent();
  const expanding = page.locator('.pg-expanding');
  await header(expanding, 'Mediterranean').click();
  check('pivotgrid expanding: onExpanding keeps a member closed', (await header(expanding, 'Mediterranean').getAttribute('aria-expanded')) === 'false' && (await log()).includes('Mediterranean stays closed'), await log());
  await header(expanding, 'Marmara').click();
  check('pivotgrid expanding: onExpanded tells an opened member', await until(log, null, (t) => t.includes('Opened Marmara')), await log());
  await example('.pg-expanding').getByRole('button', { name: 'Open every column' }).click();
  check('pivotgrid expanding: expandAll opens every column member', await until(columnsOf, '.pg-expanding', (c) => c.includes('Q1') && c.includes('2024 total')), (await columnsOf('.pg-expanding')).join());
  const empty = page.locator('.pg-cells .mx-pivot-grid__cell', { hasText: '–' }).first();
  check('pivotgrid cells: emptyText shows, and the cell reads as having no value', (await empty.getAttribute('aria-label'))?.endsWith('Amount: no value'), await empty.getAttribute('aria-label'));
  const bar = await page.evaluate(() => [...document.querySelectorAll('.pg-cells .mx-pivot-grid__cell > span > span:first-child')].some((s) => s.getBoundingClientRect().width > 4));
  check('pivotgrid cells: cellTemplate draws its content', bar);
  await page.locator('.pg-cells .mx-pivot-grid__cell').nth(0).click();
  check('pivotgrid cells: onCellClick tells the cell', /^Aegean, \S+: /.test(await page.locator('.pg-cells-clicked').textContent()), await page.locator('.pg-cells-clicked').textContent());
  await axe('layout');

  // Keyboard page: the locale and own texts, right to left.
  await page.goto(base + 'pivotgrid/keyboard', { waitUntil: 'load' });
  for (const sel of ['.pg-localization', '.pg-rtl']) await ready(sel);
  check('pivotgrid localization: own texts', (await rowsOf('.pg-localization')).at(-1).startsWith('Every region') && (await columnsOf('.pg-localization')).includes('Quarter 1'), (await columnsOf('.pg-localization')).slice(0, 4).join());
  await example('.pg-localization').getByRole('button', { name: 'Deutsch' }).click();
  check('pivotgrid localization: numbers and months in the locale', await until(columnsOf, '.pg-localization', (c) => c.includes('Januar')) && /\d\.\d{3}/.test((await rowsOf('.pg-localization'))[0]), (await rowsOf('.pg-localization'))[0]);
  const rtl = page.locator('.pg-rtl');
  const sides = await rtl.evaluate((g) => {
    const header = g.querySelector(".mx-pivot-grid__header[data-axis='row']").getBoundingClientRect();
    const cell = g.querySelector('.mx-pivot-grid__cell').getBoundingClientRect();
    return { header: Math.round(header.left), cell: Math.round(cell.left) };
  });
  check('pivotgrid right to left: row headers at the right', sides.header > sides.cell, JSON.stringify(sides));
  await rtl.locator('[tabindex="0"]').focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  const before = await page.evaluate(() => document.activeElement.getBoundingClientRect().left);
  await page.keyboard.press('ArrowLeft');
  const after = await page.evaluate(() => document.activeElement.getBoundingClientRect().left);
  check('pivotgrid right to left: Left moves toward the end', after < before, `${before} → ${after}`);
  await axe('keyboard');

  await page.goto(base + 'pivotgrid/api', { waitUntil: 'load' });
  await page.waitForSelector('.docs-article table');
  check('pivotgrid api: the reference tables', (await page.locator('.docs-article table').count()) >= 7);
  await axe('api');
  check('pivotgrid: no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
}
