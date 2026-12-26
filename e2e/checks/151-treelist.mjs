/** Real-browser checks of the tree list page. */
import { useTheme } from '../theme.mjs';

export default async function ({ page, base, check, axeSource, box }) {
  await page.goto(base + 'treelist', { waitUntil: 'load' });
  await page.evaluate(() => document.documentElement.removeAttribute('data-density'));
  const rowOf = (list, name) => list.locator('.mx-data-grid__body > .mx-data-grid__row:not([hidden])').filter({ has: page.locator('[data-field="name"]', { hasText: name }) }).first();
  const shown = (list) => list.locator('.mx-data-grid__body > .mx-data-grid__row:not([hidden])').count();

  const org = page.locator('.tl-org');
  await org.locator('.mx-data-grid__row').first().waitFor();
  check('a treegrid named by its label', (await page.getByRole('treegrid', { name: 'Staff' }).count()) === 1);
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
  await page.getByRole('button', { name: 'Collapse all' }).click();
  await page.waitForTimeout(100);
  check('collapseAll closes every row', (await shown(folders)) === 3);
  await page.getByRole('button', { name: 'Open docs only' }).click();
  await page.waitForTimeout(100);
  check('expandedKeys opens the rows it names', (await rowOf(folders, 'docs').getAttribute('aria-expanded')) === 'true' && (await shown(folders)) === 4);
  await rowOf(folders, 'src').locator('.mx-data-grid__tree-toggle').click();
  await page.waitForTimeout(100);
  check('a row the user opens stays open', (await rowOf(folders, 'src').getAttribute('aria-expanded')) === 'true' && (await rowOf(folders, 'docs').getAttribute('aria-expanded')) === 'true');

  const large = page.locator('.tl-large');
  const drawn = await shown(large);
  check('a large tree draws only the rows on screen', drawn > 5 && drawn < 80, `${drawn} rows`);
  await large.locator('.mx-data-grid__viewport').evaluate((el) => (el.scrollTop = el.scrollHeight));
  await page.waitForTimeout(200);
  check('the last row shows at the bottom', (await rowOf(large, 'Person 100.10.10').count()) === 1);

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
}
