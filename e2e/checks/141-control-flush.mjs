/**
 * Real-browser check of `flush` outside a container that knows its edges: the list of a picker in a popover draws no
 * frame, fill or shadow of its own and keeps no room for one, so its search box and rows line up with the buttons
 * under it; the search box keeps its own frame.
 */
export default async function ({ page, base, check }) {
  await page.goto(base + 'control', { waitUntil: 'load' });
  const section = page.locator('section[aria-labelledby="flush"]');
  await section.scrollIntoViewIfNeeded();
  await section.getByRole('button', { name: /^Field: / }).click();
  const list = page.locator('.mx-popover .ctl-flush-picker > .mx-list-box');
  await list.waitFor({ timeout: 10000 });
  await page.waitForTimeout(300);

  const m = await list.evaluate((part) => {
    const box = part.querySelector(':scope > .mx-field__body > .mx-field__box');
    const frame = box.querySelector(':scope > .mx-field__frame');
    const search = part.querySelector('.mx-list-box__search > .mx-field__body > .mx-field__box');
    const searchFrame = search.querySelector(':scope > .mx-field__frame');
    const row = box.querySelector('.mx-list__item');
    const buttons = part.parentElement.querySelector(':scope > .mx-stack');
    const b = box.getBoundingClientRect();
    const c = getComputedStyle(box);
    const left = (el) => Math.round(el.getBoundingClientRect().left * 10) / 10;
    const right = (el) => Math.round(el.getBoundingClientRect().right * 10) / 10;
    return {
      frame: getComputedStyle(frame).display,
      fill: c.backgroundColor,
      shadow: c.boxShadow,
      border: c.borderLeftWidth,
      padding: c.paddingLeft,
      boxEdges: [Math.round(b.left * 10) / 10, Math.round(b.right * 10) / 10],
      searchEdges: [left(search), right(search)],
      rowEdges: [left(row), right(row)],
      buttonEdges: [left(buttons), right(buttons)],
      searchFrame: getComputedStyle(searchFrame).display,
    };
  });

  check('a flush list in a popover draws no frame, fill or shadow of its own', m.frame === 'none' && m.fill === 'rgba(0, 0, 0, 0)' && (m.shadow === 'none' || /^rgba\(0, 0, 0, 0\) 0px 0px 0px 0px$/.test(m.shadow)), JSON.stringify(m));
  check('…and keeps no room for one, in its border or its padding', m.border === '0px' && m.padding === '0px', JSON.stringify(m));
  check('…so its search box and rows line up with the buttons under it', [m.searchEdges, m.rowEdges].every(([l, r]) => Math.abs(l - m.buttonEdges[0]) <= 0.5 && Math.abs(r - m.buttonEdges[1]) <= 0.5), JSON.stringify(m));
  check('…and its search box keeps its own frame', m.searchFrame !== 'none', JSON.stringify(m));
  await page.keyboard.press('Escape');
}
