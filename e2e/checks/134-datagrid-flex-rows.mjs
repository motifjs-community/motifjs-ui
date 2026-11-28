/**
 * Real-browser check of a grid whose flexing column gets less room than its filter cell's editor would take (#7): every
 * row stays as wide as the columns, each filter cell as wide as its header, and the view does not scroll sideways.
 */
export default async function ({ page, base, check }) {
  await page.goto(base + 'datagrid/lookups', { waitUntil: 'load' });
  // The second example: a branch column that flexes from 160 px, with the filter row on.
  const example = page.locator('section[aria-labelledby="lookups"] .docs-example').nth(1);
  const grid = example.locator('.mx-data-grid');
  await grid.locator('.mx-data-grid__row--filter .mx-field').first().waitFor({ timeout: 10000 }).catch(() => {});
  // The grid is made as narrow as the columns' smallest widths and 20 px more: the flexing column gets about 180 px.
  await grid.evaluate((el) => {
    const template = getComputedStyle(el.querySelector('.mx-data-grid__viewport')).getPropertyValue('--_columns');
    const least = [...template.matchAll(/(?:minmax\()?(\d+(?:\.\d+)?)px/g)].reduce((sum, m) => sum + Number(m[1]), 0);
    el.style.width = `${least + 20}px`;
  });
  await page.waitForTimeout(400);
  const measured = await grid.evaluate((el) => {
    const view = el.querySelector('.mx-data-grid__viewport');
    const width = (row) => Math.round(row.getBoundingClientRect().width);
    const header = el.querySelector('.mx-data-grid__row--header');
    const filter = el.querySelector('.mx-data-grid__row--filter');
    const rows = [...el.querySelectorAll('.mx-data-grid__body .mx-data-grid__row')];
    const cellOf = (row, field) => row.querySelector(`:scope > [data-field="${field}"]`);
    const fields = [...header.querySelectorAll(':scope > [data-field]')].map((c) => c.dataset.field).filter((f) => cellOf(filter, f));
    const apart = fields.filter((f) => Math.abs(cellOf(filter, f).getBoundingClientRect().width - cellOf(header, f).getBoundingClientRect().width) > 1);
    return { header: width(header), filter: width(filter), rows: rows.map(width), view: [view.clientWidth, view.scrollWidth], apart, name: Math.round(cellOf(header, 'name').getBoundingClientRect().width) };
  });
  check('the flexing column has less room than an editor of the filter row would take', measured.name < 190, String(measured.name));
  check('the filter row is as wide as the header', measured.filter === measured.header, JSON.stringify(measured));
  check('every row is as wide as the header', measured.rows.length > 0 && measured.rows.every((w) => w === measured.header), JSON.stringify(measured));
  check('each filter cell is as wide as its header', measured.apart.length === 0, measured.apart.join(', '));
  check('the view does not scroll sideways', measured.view[1] <= measured.view[0] + 1, measured.view.join('/'));
}
