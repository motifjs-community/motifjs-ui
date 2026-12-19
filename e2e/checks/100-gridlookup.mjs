/** Real-browser checks of GridLookup: typing into the first filter box, Tab between the boxes, popups inside the popup, choosing with the keys and the pointer, the value on no loaded page, a phone's width, and axe. */

export default async function ({ page, base, check, axeSource }) {
  await page.goto(base + 'gridlookup', { waitUntil: 'load' });
  const field = page.locator('.gl-field [role="combobox"]').first();
  const popup = '.mx-grid-lookup__popup:popover-open';
  const box = (name) => `${popup} .mx-data-grid__filter-cell[data-field="${name}"] input`;
  const cells = (name) => page.locator(`${popup} .mx-data-grid__body > .mx-data-grid__row:not([hidden]) > [data-field="${name}"]`).allTextContents();
  const focused = () => page.evaluate(() => document.activeElement?.closest('[data-field]')?.getAttribute('data-field') ?? document.activeElement?.getAttribute('role'));
  const open = () => page.locator(popup).count();
  const rowsWhere = (name, part) =>
    page.waitForFunction(([s, f, t]) => {
      const found = [...document.querySelectorAll(`${s} .mx-data-grid__body > .mx-data-grid__row:not([hidden]) > [data-field="${f}"]`)];
      return found.length > 0 && found.every((c) => c.textContent.includes(t));
    }, [popup, name, part]);

  await page.waitForFunction(() => document.querySelector('.gl-field .mx-drop-down__value')?.textContent.includes('4321'));
  check('gridlookup: shows the row of its value, which is on no loaded page', true);

  await field.focus();
  await page.keyboard.type('Ernst', { delay: 15 });
  await page.waitForFunction((s) => document.activeElement === document.querySelector(s), box('company'));
  const typed = await page.locator(box('company')).inputValue();
  check('gridlookup: what is typed on the field is in the first filter box', typed === 'Ernst', typed);
  await rowsWhere('company', 'Ernst');
  check('…and filters the rows', (await cells('company')).length > 5);
  await page.keyboard.press('Tab');
  check('…Tab goes to the next filter box', (await focused()) === 'city', await focused());
  await page.keyboard.type('Paris');
  await rowsWhere('city', 'Paris');
  check('…and two columns filter together', (await cells('company')).every((c) => c.includes('Ernst')));
  const first = (await cells('company')).length;
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.waitForFunction((s) => !document.querySelector(s), popup);
  check('gridlookup: Enter takes the row, closes the popup and goes back to the field', first > 0 && (await page.locator('.gl-customer').textContent()) !== 'customer: 4321' && (await focused()) === 'combobox', await page.locator('.gl-customer').textContent());

  // Again: the filters are gone; the popups of the grid open over this one and close before it.
  await field.click();
  await page.waitForFunction((s) => document.activeElement === document.querySelector(s), box('company'));
  check('gridlookup: opens again with no filter', (await page.locator(box('company')).inputValue()) === '' && (await page.locator(box('city')).inputValue()) === '');
  await page.locator(`${popup} .mx-data-grid__filter-cell[data-field="since"] .mx-field__button, ${popup} .mx-data-grid__filter-cell[data-field="since"] button[aria-haspopup="dialog"]`).last().click();
  await page.waitForFunction(() => document.querySelectorAll('.mx-popup:popover-open').length === 2);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelectorAll('.mx-popup:popover-open').length === 1);
  check('gridlookup: Escape closes the date picker over the grid, not the popup', (await open()) === 1);
  const header = page.locator(`${popup} [role=columnheader][data-field="city"]`);
  await header.hover();
  await header.locator('.mx-data-grid__filter-button').click();
  await page.waitForFunction(() => document.querySelectorAll('.mx-data-grid__values [role="option"]').length > 3);
  check('gridlookup: a header filter opens over the popup', (await open()) === 1);
  await page.addScriptTag({ content: axeSource });
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelectorAll('.mx-popup:popover-open').length === 1);
  const violations = await page.evaluate(async () => (await window.axe.run(document)).violations.map((v) => `${v.id}: ${v.nodes.length}`));
  check('axe clean while a gridlookup is open', violations.length === 0, violations.join(', '));

  // The grid reaches the popup's edge without a frame of its own.
  const edge = await page.evaluate((s) => {
    const out = document.querySelector(s);
    const grid = out.querySelector('.mx-data-grid');
    return { gap: grid.getBoundingClientRect().left - out.getBoundingClientRect().left - out.clientLeft, frame: getComputedStyle(grid).borderTopWidth, wide: grid.querySelector('.mx-data-grid__viewport').scrollWidth - grid.querySelector('.mx-data-grid__viewport').clientWidth };
  }, popup);
  check('gridlookup: the grid fills the popup, in one frame, and its columns fit', edge.gap === 0 && edge.frame === '0px' && edge.wide <= 0, JSON.stringify(edge));

  await page.mouse.click(5, 5);
  await page.waitForFunction((s) => !document.querySelector(s), popup);
  check('gridlookup: a press outside closes it', true);
  await field.click();
  await page.locator(`${popup} .mx-data-grid__body > .mx-data-grid__row:not([hidden]) > [data-field="company"]`, { hasText: /Bon app Futterkiste 2$/ }).click();
  await page.waitForFunction(() => document.querySelector('.gl-customer').textContent === 'customer: 2');
  check('gridlookup: a click takes the row', (await open()) === 0);

  const size = page.viewportSize();
  await page.setViewportSize({ width: 390, height: 780 });
  await field.click();
  await page.waitForSelector(box('company'));
  const narrow = await page.locator(popup).evaluate((el) => el.getBoundingClientRect().toJSON());
  check('gridlookup: stays inside a narrow page', narrow.left >= 0 && narrow.right <= 390 && narrow.bottom <= 780, JSON.stringify(narrow));
  await page.keyboard.press('Escape');
  await page.setViewportSize(size);
}
