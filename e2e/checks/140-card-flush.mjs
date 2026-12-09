/**
 * Real-browser check of `flush` in a Card: a list under the header sits on the sides and the bottom of the card, a
 * table with nothing above it on the top and the sides, and neither draws a frame of its own; the text under the
 * table keeps the card's padding.
 */
export default async function ({ page, base, check }) {
  await page.goto(base + 'card', { waitUntil: 'load' });
  const section = page.locator('section[aria-labelledby="flush"]');
  await section.locator('.card-flush .mx-data-grid').first().waitFor({ timeout: 10000 }).catch(() => {});
  await section.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);

  const [list, grid] = await section.evaluate((s) => {
    // A length as the page resolves it there (a token may be in rem).
    const resolved = (host, value) => {
      const probe = document.createElement('div');
      probe.style.paddingLeft = value;
      host.append(probe);
      const px = getComputedStyle(probe).paddingLeft;
      probe.remove();
      return px;
    };
    return Array.from(s.querySelectorAll('.card-flush > .mx-card'), (card) => {
      // Inside the card's own border: the edges a flush part reaches.
      const r = card.getBoundingClientRect();
      const left = r.left + card.clientLeft;
      const top = r.top + card.clientTop;
      const c = { left, top, right: left + card.clientWidth, bottom: top + card.clientHeight };
      const part = card.querySelector('[data-flush]');
      const p = part.getBoundingClientRect();
      const box = part.querySelector(':scope > .mx-field__body > .mx-field__box');
      const frame = box?.querySelector(':scope > .mx-field__frame');
      const text = card.querySelector('.mx-card__content > p');
      const style = getComputedStyle(part);
      return {
        start: Math.round(p.left - c.left),
        end: Math.round(c.right - p.right),
        top: Math.round(p.top - c.top),
        bottom: Math.round(c.bottom - p.bottom),
        border: style.borderTopWidth,
        fill: box ? getComputedStyle(box).backgroundColor : null,
        shadow: box ? getComputedStyle(box).boxShadow : null,
        frame: frame ? getComputedStyle(frame).display : null,
        // The room a frame would take in the box's border, and the list box's own padding (its token) it keeps here. A
        // component token is not declared on the page: its value is the list box's slot.
        boxBorder: box ? getComputedStyle(box).borderLeftWidth : null,
        boxPadding: box ? getComputedStyle(box).paddingLeft : null,
        listPadding: box ? resolved(part, 'var(--mx-listbox-box-padding-inline, var(--_listbox-box-padding))') : null,
        textStart: text ? Math.round(text.getBoundingClientRect().left - c.left) : null,
        padding: parseFloat(getComputedStyle(card.querySelector('.mx-card__body')).paddingInlineStart),
      };
    });
  });

  check('the list sits on the sides and the bottom, under the header', list.start === 0 && list.end === 0 && list.bottom === 0 && list.top > 0, JSON.stringify(list));
  check('the list draws no frame, fill or shadow of its own', list.frame === 'none' && list.fill === 'rgba(0, 0, 0, 0)' && (list.shadow === 'none' || /^rgba\(0, 0, 0, 0\) 0px 0px 0px 0px$/.test(list.shadow)), JSON.stringify(list));
  check('…keeps no room for one in its border, and its own padding from the card\'s edge', list.boxBorder === '0px' && list.boxPadding === list.listPadding, JSON.stringify(list));
  check('the table sits on the top and the sides, with no border of its own', grid.start === 0 && grid.end === 0 && grid.top === 0 && grid.border === '0px', JSON.stringify(grid));
  check('the text under the table keeps the padding', grid.bottom > 0 && Math.abs(grid.textStart - grid.padding) <= 1, JSON.stringify(grid));
}
