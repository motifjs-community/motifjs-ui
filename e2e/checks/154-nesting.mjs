/**
 * Real-browser checks of what a component writes on itself for its CSS (its size, its span, its padding): one that
 * stands in another with such a value does not take it over. The values are put on the page's body here, where every
 * component would inherit them from.
 */
export default async function ({ page, base, check }) {
  const parts = [
    ['window', 'Rename… (class, modal)', 'dialog.mx-form:modal', ['--_mx-w', '--_mx-h']],
    ['drawer', 'Menu', '.mx-drawer__panel', ['--_size']],
    ['skeleton', null, '.mx-skeleton:not([style])', ['--_width', '--_height']],
    ['chat', null, '.mx-chat', ['--_keyboard']],
    ['formlayout', null, '.mx-form-layout__item:not([style])', ['--_form-span']],
    ['tabs', null, '.mx-tabs__panel:not([style])', ['--_panel-block-start', '--_panel-inline-end', '--_panel-inline-start']],
    ['tabdocs', null, '.mx-tabdocs__group', ['--_tab-max']],
    ['lookup', null, '.mx-lookup:not([style*=_wanted])', ['--_wanted-width']],
    ['gridlookup', null, '.mx-grid-lookup:not([style*=_wanted])', ['--_wanted-width', '--_wanted-height']],
  ];
  for (const [path, button, selector, names] of parts) {
    await page.goto(base + path, { waitUntil: 'load' });
    if (button) await page.getByRole('button', { name: button, exact: true }).first().click();
    await page.locator(selector).first().waitFor({ state: 'attached' });
    const taken = await page.evaluate(
      ([selector, names]) => {
        for (const name of names) document.body.style.setProperty(name, '7px');
        const style = getComputedStyle(document.querySelector(selector));
        return names.filter((name) => style.getPropertyValue(name) === '7px');
      },
      [selector, names],
    );
    check(`${path}: takes over nothing of the component it stands in`, taken.length === 0, taken.join(', '));
  }

  // A sheet has its panel once it is shown.
  await page.goto(base + 'bottomsheet', { waitUntil: 'load' });
  const panel = await page.evaluate(() => {
    const sheet = document.body.appendChild(document.createElement('div'));
    sheet.className = 'mx-bottom-sheet__panel';
    document.body.style.setProperty('--_size', '7px');
    const size = getComputedStyle(sheet).getPropertyValue('--_size');
    sheet.remove();
    return size;
  });
  check('bottomsheet: takes over nothing of the component it stands in', panel !== '7px');
}
