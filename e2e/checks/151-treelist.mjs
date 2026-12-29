/** Real-browser checks of the tree list page. */
import { framesDrawn, framesText, missedAfter, screenFrame } from '../frames.mjs';
import { designLanguages } from '../languages.mjs';
import { useTheme } from '../theme.mjs';

export default async function ({ page, base, check, speed, axeSource, box }) {
  await page.goto(base + 'treelist', { waitUntil: 'load' });
  await page.evaluate(() => document.documentElement.removeAttribute('data-density'));
  const rowOf = (list, name) => list.locator('.mx-data-grid__body > .mx-data-grid__row:not([hidden])').filter({ has: page.locator('[data-field="name"]', { hasText: name }) }).first();
  const shown = (list) => list.locator('.mx-data-grid__body > .mx-data-grid__row:not([hidden])').count();

  const org = page.locator('.tl-org');
  await org.locator('.mx-data-grid__row').first().waitFor();
  check('a treegrid named by its label', (await page.getByRole('treegrid', { name: 'Staff', exact: true }).count()) === 1);
  check('every row opens at the start', (await rowOf(org, 'Burak Çelik').getAttribute('aria-level')) === '4' && (await rowOf(org, 'Selin Aydın').getAttribute('aria-expanded')) === 'true');
  const arrowOf = (name) => box(rowOf(org, name).locator('.mx-data-grid__tree-toggle'));
  const [top, below] = [await arrowOf('Selin Aydın'), await arrowOf('Mert Kaya')];
  check('a row below is indented', below.left - top.left > 10, `${below.left - top.left}px`);
  const [arrowTop, arrowLeaf] = [below, await arrowOf('Deniz Şahin')];
  check('a row with nothing below keeps the arrow room', arrowLeaf.width > 0 && (await rowOf(org, 'Deniz Şahin').locator('.mx-data-grid__tree-toggle').evaluate((el) => getComputedStyle(el).visibility === 'hidden')) && arrowLeaf.left > arrowTop.left);
  await rowOf(org, 'Mert Kaya').locator('.mx-data-grid__tree-toggle').click();
  await page.waitForTimeout(100);
  check('the arrow closes a row', (await rowOf(org, 'Mert Kaya').getAttribute('aria-expanded')) === 'false' && (await org.getByText('Deniz Şahin').count()) === 0);
  await rowOf(org, 'Mert Kaya').locator('[data-field="title"]').click();
  await page.keyboard.press('ArrowLeft');
  check('in another column the arrows move between cells', (await page.evaluate(() => document.activeElement?.getAttribute('data-field'))) === 'name');
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(100);
  check('Right opens the row in the tree column', (await rowOf(org, 'Mert Kaya').getAttribute('aria-expanded')) === 'true' && (await org.getByText('Deniz Şahin').count()) === 1);
  await page.keyboard.press('ArrowRight');
  check('Right again goes to the first row below', (await page.evaluate(() => document.activeElement?.textContent)) === 'Deniz Şahin');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(100);
  check('Left goes up, then closes', (await rowOf(org, 'Mert Kaya').getAttribute('aria-expanded')) === 'false');

  const folders = page.locator('.tl-folders');
  check('nested rows open as expandedKeys says', (await shown(folders)) === 5 && (await rowOf(folders, 'app').getAttribute('aria-level')) === '2');
  await page.getByRole('button', { name: 'Collapse all' }).first().click();
  await page.waitForTimeout(100);
  check('collapseAll closes every row', (await shown(folders)) === 3);
  await page.getByRole('button', { name: 'Open docs only' }).click();
  await page.waitForTimeout(100);
  check('expandedKeys opens the rows it names', (await rowOf(folders, 'docs').getAttribute('aria-expanded')) === 'true' && (await shown(folders)) === 4);
  await rowOf(folders, 'src').locator('.mx-data-grid__tree-toggle').click();
  await page.waitForTimeout(100);
  check('a row the user opens stays open', (await rowOf(folders, 'src').getAttribute('aria-expanded')) === 'true' && (await rowOf(folders, 'docs').getAttribute('aria-expanded')) === 'true');

  const filtered = page.locator('.tl-filter');
  await rowOf(filtered, 'Zeynep Arslan').waitFor();
  check('a search shows the matches with the rows above them, open', (await shown(filtered)) === 4 && (await rowOf(filtered, 'Zeynep Arslan').getAttribute('aria-level')) === '3' && (await rowOf(filtered, 'Can Demir').getAttribute('aria-expanded')) === 'true');
  await page.getByRole('button', { name: 'Full branch' }).click();
  await rowOf(filtered, 'Burak Çelik').waitFor();
  check('fullBranch adds every row below a match', (await shown(filtered)) === 7);
  await page.getByRole('button', { name: 'Matches only' }).click();
  await page.waitForTimeout(200);
  check('matchOnly shows the matches alone, flat', (await shown(filtered)) === 2 && (await rowOf(filtered, 'Emre Öztürk').getAttribute('aria-level')) === '1');
  await page.getByRole('button', { name: 'With ancestors' }).click();
  await filtered.locator('.mx-data-grid__search input').fill('');
  await page.waitForTimeout(500);
  check('without the search the open rows before come back', (await shown(filtered)) === 1 && (await rowOf(filtered, 'Selin Aydın').getAttribute('aria-expanded')) === 'false');

  const lazy = page.locator('.tl-lazy');
  await rowOf(lazy, 'Documents').locator('.mx-data-grid__tree-toggle').click();
  check('a row whose rows load shows busy', (await rowOf(lazy, 'Documents').getAttribute('aria-busy')) === 'true' && (await rowOf(lazy, 'Documents').locator('.mx-data-grid__tree-spinner').isVisible()));
  await rowOf(lazy, 'Reports').waitFor();
  check('the rows below arrive', (await shown(lazy)) === 6 && (await rowOf(lazy, 'Documents').getAttribute('aria-busy')) === null);
  check('a file has no arrow, a folder keeps it', (await rowOf(lazy, 'plan.pdf').locator('.mx-data-grid__tree-toggle').evaluate((el) => getComputedStyle(el).visibility)) === 'hidden' && (await rowOf(lazy, 'Reports').getAttribute('aria-expanded')) === 'false');
  await rowOf(lazy, 'Shared').locator('.mx-data-grid__tree-toggle').click();
  await rowOf(lazy, 'Shared').locator('.mx-data-grid__tree-error').waitFor();
  check('a failed load marks the row and closes it', (await rowOf(lazy, 'Shared').getAttribute('aria-expanded')) === 'false');
  await rowOf(lazy, 'Shared').locator('[data-field="name"]').click();
  await page.keyboard.press('ArrowRight');
  await rowOf(lazy, 'team.xlsx').waitFor();
  check('Right tries again', (await rowOf(lazy, 'Shared').getAttribute('aria-expanded')) === 'true' && (await rowOf(lazy, 'Shared').locator('.mx-data-grid__tree-error').isHidden()));
  await rowOf(lazy, 'Empty folder').locator('.mx-data-grid__tree-toggle').click();
  await page.waitForTimeout(900);
  check('a folder that opens empty loses its arrow', (await rowOf(lazy, 'Empty folder').getAttribute('aria-expanded')) === null);

  const server = page.locator('.tl-server');
  await rowOf(server, 'Region 1').waitFor();
  check('a source read on demand shows the roots only', (await shown(server)) === 10, `${await shown(server)} rows`);
  await rowOf(server, 'Region 1').locator('.mx-data-grid__tree-toggle').click();
  await rowOf(server, 'City 1.1').waitFor();
  check('a row opens with its rows from the server', (await rowOf(server, 'City 1.1').getAttribute('aria-level')) === '2');
  await rowOf(server, 'City 1.1').locator('.mx-data-grid__tree-toggle').click();
  await rowOf(server, 'Store 1.1.1').waitFor();
  check('three loads for the roots and two rows', (await page.locator('.tl-server-loads').textContent()) === '3 loads');
  await page.getByRole('button', { name: 'Load again' }).click();
  // The example's server answers 400 ms later: wait for the answer, not for a time a busy machine may pass.
  await page
    .waitForFunction(() => document.querySelectorAll('.tl-server .mx-data-grid__body > .mx-data-grid__row:not([hidden])').length === 10 && document.querySelector('.tl-server-loads')?.textContent === '4 loads', null, { timeout: 5000 })
    .catch(() => {});
  check('Load again reads the roots again', (await shown(server)) === 10 && (await page.locator('.tl-server-loads').textContent()) === '4 loads');

  const large = page.locator('.tl-large');
  const drawn = await shown(large);
  check('a large tree draws only the rows on screen', drawn > 5 && drawn < 80, `${drawn} rows`);
  await large.locator('.mx-data-grid__viewport').evaluate((el) => (el.scrollTop = el.scrollHeight));
  await page.waitForTimeout(200);
  await framesDrawn(page);
  check('the last row shows at the bottom', (await rowOf(large, 'Person 100.10.10').count()) === 1);

  // 111,000 rows: how long the tree takes to build, open and close, search, and scroll, and that the page holds as
  // many elements as with 11,100. Timed in the page, from the press until the count is right and two frames drew.
  const elements = () => large.evaluate((el) => el.querySelectorAll('*').length);
  const smallElements = await elements();
  const timed = (text, want, search) =>
    page.evaluate(
      ([text, want, search]) =>
        new Promise((done) => {
          const list = document.querySelector('.tl-large');
          const grid = list.matches('[aria-rowcount]') ? list : list.querySelector('[aria-rowcount]');
          const start = performance.now();
          if (search !== null) {
            const input = list.querySelector('.mx-data-grid__search input');
            input.value = search;
            input.dispatchEvent(new Event('input', { bubbles: true }));
            // Enter searches at once, without the pause typing waits for.
            input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
          } else [...list.parentElement.querySelectorAll('button')].find((b) => b.textContent.trim() === text).click();
          const poll = () => {
            if (grid.getAttribute('aria-rowcount') === String(want)) requestAnimationFrame(() => requestAnimationFrame(() => done(Math.round(performance.now() - start))));
            else if (performance.now() - start > 20000) done(-1);
            else requestAnimationFrame(poll);
          };
          poll();
        }),
      [text, want, search ?? null],
    );
  const frameMs = await screenFrame(page);
  /** Scrolls down for 2 s, 160 px a frame, from the top: the frames and the missed ones. */
  const scrollRun = () =>
    large.locator('.mx-data-grid__viewport').evaluate(
      (el, longMs) =>
        new Promise((done) => {
          el.scrollTop = 0;
          const times = [];
          let last = 0;
          let start = 0;
          const step = (now) => {
            if (!start) start = now;
            else times.push(now - last);
            last = now;
            el.scrollTop += 160;
            if (now - start < 2000) requestAnimationFrame(step);
            else {
              el.scrollTop = 0;
              done({ frames: times.length, long: times.filter((t) => t > longMs).length, avg: times.reduce((a, b) => a + b, 0) / times.length });
            }
          };
          requestAnimationFrame(step);
        }),
      missedAfter(frameMs),
    );
  const smallScroll = await scrollRun();
  const built = await timed('111,000 rows', 111_001);
  const bigElements = await elements();
  const closed = await timed('Collapse all', 1_001);
  const opened = await timed('Expand all', 111_001);
  const found = await timed(null, 4, 'Person 999.10.10');
  const cleared = await timed(null, 111_001, '');
  const scrolled = await scrollRun();
  const measured = `111,000 rows: built ${built} ms, closed ${closed} ms, opened ${opened} ms, found ${found} ms, search cleared ${cleared} ms, scroll ${framesText(scrolled, frameMs)} (11,100 rows: ${framesText(smallScroll, frameMs)}), ${bigElements} elements (${smallElements} with 11,100 rows)`;
  console.log(`MEASURE ${measured}`);
  check('111,000 rows build, open, close and search', [built, closed, opened, found, cleared].every((ms) => ms >= 0), measured);
  speed('…in time', built < 3000 && closed < 1500 && opened < 1500 && found < 3000 && cleared < 3000, measured);
  check('111,000 rows hold no more elements than 11,100', bigElements <= smallElements + 20, measured);
  // The frames this page misses depend on the machine and on every grid of the page: the tree's size must not add to them.
  speed('111,000 rows scroll as 11,100 do', scrolled.long / scrolled.frames <= smallScroll.long / smallScroll.frames + 0.1, `${framesText(scrolled, frameMs)} against ${framesText(smallScroll, frameMs)}`);

  const pick = page.locator('.tl-select');
  const checkOf = (name) => rowOf(pick, name).locator('.mx-data-grid__check');
  const checked = async (...names) => Promise.all(names.map((n) => checkOf(n).getAttribute('aria-checked')));
  await pick.scrollIntoViewIfNeeded();
  await checkOf('Zeynep Arslan').click();
  await page.waitForTimeout(150);
  check('selecting a row selects the rows below it', (await checked('Zeynep Arslan', 'Burak Çelik', 'Elif Koç')).every((c) => c === 'true'));
  check('the rows above show mixed', (await checked('Can Demir', 'Selin Aydın')).every((c) => c === 'mixed') && (await checkOf('Emre Öztürk').getAttribute('aria-checked')) === 'false');
  check('the keys in tree order, the leaves, the tops', (await page.locator('.tl-select-all').textContent()) === 'All: 6, 7, 8' && (await page.locator('.tl-select-leaves').textContent()) === 'Leaves only: 7, 8' && (await page.locator('.tl-select-tops').textContent()) === 'Tops of the branches: 6');
  await checkOf('Burak Çelik').click();
  await page.waitForTimeout(150);
  check('a row below taken out leaves the row above mixed', (await checked('Zeynep Arslan', 'Burak Çelik', 'Elif Koç')).join() === 'mixed,false,true');
  await checkOf('Burak Çelik').click();
  await page.waitForTimeout(150);
  check('every row below selected selects the row above', (await checkOf('Zeynep Arslan').getAttribute('aria-checked')) === 'true');

  const edit = page.locator('.tl-edit');
  const levels = () =>
    edit.locator('.mx-data-grid__body > .mx-data-grid__row:not([hidden])').evaluateAll((rows) => rows.sort((a, b) => a.getAttribute('aria-rowindex') - b.getAttribute('aria-rowindex')).map((r) => `${r.getAttribute('aria-level')}:${r.querySelector('[data-field="name"]')?.textContent}`));
  await edit.scrollIntoViewIfNeeded();
  await rowOf(edit, 'Ece Yıldız').getByRole('button', { name: 'Add a row below' }).click();
  await page.waitForTimeout(200);
  await page.keyboard.type('Ada Kılıç');
  await page.keyboard.press('Enter');
  await rowOf(edit, 'Selin Aydın').locator('[data-field="title"]').click();
  await page.waitForTimeout(400);
  const added = await levels();
  check('a row added below a row shows there once saved', added.indexOf('4:Ada Kılıç') === added.indexOf('3:Ece Yıldız') + 1 && (await rowOf(edit, 'Ece Yıldız').getAttribute('aria-expanded')) === 'true', added.join(' | '));
  await rowOf(edit, 'Ayşe Polat').locator('[data-field="managerId"]').dblclick();
  await page.waitForTimeout(150);
  await page.keyboard.press('Control+A');
  await page.keyboard.type('2');
  await page.keyboard.press('Enter');
  await rowOf(edit, 'Selin Aydın').locator('[data-field="title"]').click();
  await page.waitForTimeout(400);
  const moved = await levels();
  check('a new parent key moves the row', moved.indexOf('3:Ayşe Polat') === moved.indexOf('4:Ada Kılıç') + 1, moved.join(' | '));
  const remove = (name) => rowOf(edit, name).getByRole('button', { name: 'Delete' });
  await page.getByRole('button', { name: 'Restrict' }).click();
  await page.waitForTimeout(150);
  check('restrict turns off the delete action of a row with rows below', (await remove('Kerem Aksoy').isDisabled()) && !(await remove('Naz Erdem').isDisabled()));
  await page.getByRole('button', { name: 'Cascade' }).click();
  await page.waitForTimeout(150);
  await remove('Kerem Aksoy').click();
  await page.getByRole('dialog').getByRole('button', { name: 'Yes' }).click();
  await page.waitForTimeout(400);
  check('cascade deletes the rows below too', (await rowOf(edit, 'Kerem Aksoy').count()) === 0 && (await rowOf(edit, 'Naz Erdem').count()) === 0);

  const moving = page.locator('.tl-drag');
  const order = () =>
    moving.locator('.mx-data-grid__body > .mx-data-grid__row:not([hidden])').evaluateAll((rows) => rows.sort((a, b) => a.getAttribute('aria-rowindex') - b.getAttribute('aria-rowindex')).map((r) => `${r.getAttribute('aria-level')}:${r.querySelector('[data-field="name"]')?.textContent}`));
  // Drags from and to rows in the middle of the list: near its edges the rows scroll.
  const drag = async (name, to, where) => {
    const h = await box(rowOf(moving, name).locator('.mx-data-grid__drag-handle'));
    await page.mouse.move(h.left + h.width / 2, h.top + h.height / 2);
    await page.mouse.down();
    await page.mouse.move(h.left + h.width / 2, h.top + h.height / 2 + 10, { steps: 3 });
    const t = await box(rowOf(moving, to));
    await page.mouse.move(t.left + 200, where === 'inside' ? t.top + t.height / 2 : t.top + 3, { steps: 8 });
    await page.waitForTimeout(150);
    const marks = await moving.evaluate((el) => ({ line: !!el.querySelector('.mx-data-grid__row-drop:not([hidden])'), target: el.querySelector('[data-drop-target] [data-field="name"]')?.textContent ?? null }));
    await page.mouse.up();
    await page.waitForTimeout(400);
    return marks;
  };
  await moving.scrollIntoViewIfNeeded();
  const onto = await drag('Ece Yıldız', 'Zeynep Arslan', 'inside');
  const afterOnto = await order();
  check('a row dropped onto a row goes last below it', onto.target === 'Zeynep Arslan' && afterOnto.indexOf('4:Ece Yıldız') === afterOnto.indexOf('4:Elif Koç') + 1, afterOnto.join(' | '));
  check('onRowReordered tells where it went', (await page.locator('.tl-drag-note').textContent()) === 'Ece Yıldız moved below Zeynep Arslan, place 3.');
  const between = await drag('Burak Çelik', 'Can Demir', 'above');
  const afterBetween = await order();
  check('a row dropped on the line goes beside the row below it', between.line && afterBetween.indexOf('2:Burak Çelik') === afterBetween.indexOf('2:Can Demir') - 1, afterBetween.join(' | '));
  const own = await drag('Can Demir', 'Zeynep Arslan', 'inside');
  check('a row does not go into its own branch', !own.line && own.target === null && (await order()).join() === afterBetween.join());
  await drag('Selin Aydın', 'Can Demir', 'inside');
  check('onRowReordering keeps a row where it is', (await order()).join() === afterBetween.join());
  await rowOf(moving, 'Elif Koç').locator('[data-field="title"]').click();
  await page.keyboard.press('Control+Shift+ArrowUp');
  await page.waitForTimeout(300);
  const up = await order();
  check('Ctrl+Shift+Up moves a row up beside its rows', up.indexOf('4:Elif Koç') === up.indexOf('3:Zeynep Arslan') + 1);
  await page.keyboard.press('Alt+Shift+ArrowLeft');
  await page.waitForTimeout(300);
  const out = await order();
  check('Alt+Shift+Left moves a row out beside its parent', out.indexOf('3:Elif Koç') === out.indexOf('4:Ece Yıldız') + 1 && (await moving.locator('.mx-data-grid__live[aria-live]').textContent()) === 'Row moved to level 3, position 2 of 3', out.join(' | '));
  await page.keyboard.press('Alt+Shift+ArrowRight');
  await page.waitForTimeout(300);
  check('Alt+Shift+Right moves it below the row before it', (await order()).includes('4:Elif Koç') && (await page.evaluate(() => document.activeElement?.closest('.mx-data-grid__row')?.querySelector('[data-field="name"]')?.textContent)) === 'Elif Koç');

  await page.addScriptTag({ content: axeSource });
  for (const theme of ['light', 'dark']) {
    await useTheme(page, theme);
    const violations = await page.evaluate(async () => (await window.axe.run(document.querySelector('main') ?? document)).violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`));
    check(`axe clean (${theme})`, violations.length === 0, violations.join(', '));
  }
  await useTheme(page, 'light');

  await page.evaluate(() => document.documentElement.setAttribute('dir', 'rtl'));
  await rowOf(org, 'Mert Kaya').locator('[data-field="name"]').click();
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(100);
  check('right to left, Left opens', (await rowOf(org, 'Mert Kaya').getAttribute('aria-expanded')) === 'true');
  await page.evaluate(() => document.documentElement.removeAttribute('dir'));

  // The saved layout of the export example starts empty.
  const KEPT = 'motifx-ui:data-grid:docs-treelist-budget';
  await page.evaluate((key) => localStorage.removeItem(key), KEPT);
  await page.reload({ waitUntil: 'load' });
  const budget = page.locator('.tl-budget');
  await budget.scrollIntoViewIfNeeded();
  await rowOf(budget, 'Website relaunch').waitFor();
  const cellOf = (list, name, field) => rowOf(list, name).locator(`[data-field="${field}"]`);
  check(
    'a branch shows the sum of the rows below it',
    (await cellOf(budget, 'Website relaunch', 'cost').textContent()) === '€20,320' && (await cellOf(budget, 'Design', 'hours').textContent()) === '120' && (await cellOf(budget, 'Website relaunch', 'cost').getAttribute('data-node-summary')) === '',
    await cellOf(budget, 'Website relaunch', 'cost').textContent(),
  );
  check('leavesOnly counts the tasks at the bottom', (await cellOf(budget, 'Website relaunch', 'owner').textContent()) === '7 tasks' && (await cellOf(budget, 'Support desk', 'owner').textContent()) === '3 tasks');
  // "Launch" alone: "Website relaunch" has it too.
  await cellOf(budget, /^Launch$/, 'cost').dblclick();
  await page.waitForTimeout(150);
  await page.keyboard.press('Control+A');
  await page.keyboard.type('1960');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  check('an edit reaches the sums above it', (await cellOf(budget, 'Website relaunch', 'cost').textContent()) === '€21,320', await cellOf(budget, 'Website relaunch', 'cost').textContent());
  await cellOf(budget, 'Design', 'cost').dblclick();
  await page.waitForTimeout(150);
  check('a sum is read only', (await budget.locator('.mx-data-grid__editor, [data-editing] input').count()) === 0);

  const exporting = page.locator('.tl-export');
  await exporting.scrollIntoViewIfNeeded();
  const { default: ExcelJS } = await import('exceljs');
  const xlsx = async () => {
    await exporting.locator('.mx-data-grid__export').click();
    const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('menuitem', { name: 'Export all data to Excel' }).click()]);
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(await file.path());
    const ws = workbook.worksheets[0];
    const out = [];
    ws.eachRow((r, n) => {
      if (n > 1) out.push(`${r.outlineLevel ?? 0}:${r.getCell(1).value}:${r.getCell(1).alignment?.indent ?? 0}`);
    });
    return { out, cost: ws.getCell(2, 4).value };
  };
  const open = await xlsx();
  check(
    'Excel takes the rows that show, in tree order, with levels and the tree column indented',
    open.out.join() === '0:Website relaunch:0,1:Design:1,2:Research:2,2:Wireframes:2,2:Visual design:2,1:Build:1,1:Launch:1,0:Support desk:0' && open.cost === 20320,
    `${open.out.join(' | ')} · ${open.cost}`,
  );
  await page.locator('.tl-export-closed').click();
  const all = await xlsx();
  check('with the closed rows, every row is written', all.out.length === 15 && all.out.includes('2:Pages:2') && all.out.includes('2:Writing:2'), all.out.join(' | '));
  await exporting.locator('.mx-data-grid__export').click();
  const [pdf] = await Promise.all([page.waitForEvent('download'), page.getByRole('menuitem', { name: 'Export all data to PDF' }).click()]);
  check('PDF saves the tree', pdf.suggestedFilename() === 'Budget.pdf');

  await rowOf(exporting, 'Build').locator('.mx-data-grid__tree-toggle').click();
  await rowOf(exporting, 'Design').locator('.mx-data-grid__tree-toggle').click();
  await rowOf(exporting, 'Support desk').locator('[data-field="hours"]').click();
  await page.waitForTimeout(300);
  await page.reload({ waitUntil: 'load' });
  const again = page.locator('.tl-export');
  await again.scrollIntoViewIfNeeded();
  await rowOf(again, 'Website relaunch').waitFor();
  check(
    'layoutKey brings the open rows back after a reload',
    (await rowOf(again, 'Build').getAttribute('aria-expanded')) === 'true' && (await rowOf(again, 'Design').getAttribute('aria-expanded')) === 'false' && (await rowOf(again, 'Pages').count()) === 1,
  );
  await page.evaluate((key) => localStorage.removeItem(key), KEPT);

  // Where a dragged row lands shows in every design language: the line between rows, and the frame of a row to drop
  // onto drawn over its cells (the cells cover the row's own outline).
  const dragging = page.locator('.tl-drag');
  const dragRow = (name) => dragging.locator('.mx-data-grid__body > .mx-data-grid__row:not([hidden])').filter({ has: page.locator('[data-field="name"]', { hasText: name }) }).first();
  for (const language of designLanguages) {
    await page.evaluate((l) => document.documentElement.setAttribute('data-design-language', l), language);
    await dragging.scrollIntoViewIfNeeded();
    const marks = [];
    for (const inside of [true, false]) {
      const h = await box(dragRow('Can Demir').locator('.mx-data-grid__drag-handle'));
      await page.mouse.move(h.left + h.width / 2, h.top + h.height / 2);
      await page.mouse.down();
      await page.mouse.move(h.left + h.width / 2, h.top + h.height / 2 - 10, { steps: 3 });
      const t = await box(dragRow('Mert Kaya'));
      await page.mouse.move(t.left + 200, inside ? t.top + t.height / 2 : t.top + 3, { steps: 8 });
      await page.waitForTimeout(150);
      marks.push(
        await dragging.evaluate((el, inside) => {
          if (inside) {
            const target = el.querySelector('[data-drop-target]');
            const after = target && getComputedStyle(target, '::after');
            return after ? parseFloat(after.outlineWidth) * (after.outlineStyle === 'none' ? 0 : 1) : 0;
          }
          const line = el.querySelector('.mx-data-grid__row-drop:not([hidden])');
          return line ? line.getBoundingClientRect().height : 0;
        }, inside),
      );
      await page.keyboard.press('Escape');
      await page.mouse.up();
      await page.waitForTimeout(200);
    }
    check(`${language}: the frame of the row to drop onto and the line between rows show`, marks[0] >= 2 && marks[1] >= 2, marks.join(' '));
  }
  await page.evaluate(() => document.documentElement.removeAttribute('data-design-language'));

  await page.goto(base + 'treelist/keyboard', { waitUntil: 'load' });
  const rtl = page.locator('.tl-rtl');
  await rowOf(rtl, 'Mert Kaya').waitFor();
  const rtlArrow = (name) => box(rowOf(rtl, name).locator('.mx-data-grid__tree-toggle'));
  const rootArrow = await rtlArrow('Selin Aydın');
  const belowArrow = await rtlArrow('Mert Kaya');
  check('right to left: a row below is indented toward the left', rootArrow.left - belowArrow.left > 10, `${rootArrow.left - belowArrow.left}px`);
  await rowOf(rtl, 'Mert Kaya').locator('[data-field="name"]').click();
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(100);
  check('right to left: Left opens the row', (await rowOf(rtl, 'Mert Kaya').getAttribute('aria-expanded')) === 'true' && (await rtl.getByText('Deniz Şahin').count()) === 1);
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(100);
  check('right to left: Right closes it', (await rowOf(rtl, 'Mert Kaya').getAttribute('aria-expanded')) === 'false');
  await rowOf(rtl, 'Can Demir').locator('[data-field="name"]').click();
  await page.keyboard.press('Alt+Shift+ArrowLeft');
  await page.waitForTimeout(300);
  check('right to left: Alt+Shift+Left moves a row in', (await rowOf(rtl, 'Can Demir').getAttribute('aria-level')) === '3');

  for (const path of ['treelist/keyboard', 'treelist/api']) {
    await page.goto(base + path, { waitUntil: 'load' });
    await page.waitForFunction(() => document.querySelector('.docs-article')?.childElementCount > 1);
    await page.addScriptTag({ content: axeSource });
    const violations = await page.evaluate(async () => (await window.axe.run(document.querySelector('main') ?? document)).violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`));
    check(`axe clean (${path})`, violations.length === 0, violations.join(', '));
  }
}
