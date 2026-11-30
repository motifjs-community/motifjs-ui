/**
 * Real-browser check of a Toolbar as a Card's action: the title and the toolbar share the header, a short title keeps
 * its width, the items that do not fit go into the toolbar's "more" menu at the end of the header, and come back when
 * there is room again.
 */
export default async function ({ page, base, check }) {
  await page.goto(base + 'card', { waitUntil: 'load' });
  const section = page.locator('section[aria-labelledby="toolbar"]');
  await section.locator('.card-toolbar .mx-card').first().waitFor({ timeout: 10000 }).catch(() => {});
  await section.scrollIntoViewIfNeeded();

  const width = (w) => section.evaluate((s, w) => (s.querySelector('.card-toolbar').style.inlineSize = `${w}px`), w);
  const read = () =>
    section.evaluate((s) =>
      Array.from(s.querySelectorAll('.card-toolbar > .mx-card'), (card) => {
        const box = (selector) => card.querySelector(selector).getBoundingClientRect();
        const more = card.querySelector('.mx-toolbar__more');
        return {
          header: Math.round(box('.mx-card__header').width),
          heading: Math.round(box('.mx-card__heading').width),
          title: Math.round(box('.mx-card__title').height),
          overflowed: card.querySelectorAll('.mx-toolbar > [data-overflowed]').length,
          more: !!more && getComputedStyle(more).display !== 'none',
          end: Math.round(box('.mx-card__header').right - box('.mx-card__action').right),
        };
      }),
    );

  await width(560);
  await page.waitForTimeout(300);
  const [wide, short] = await read();
  check('wide: every item of both toolbars shows', wide.overflowed === 0 && short.overflowed === 0 && !wide.more && !short.more, JSON.stringify([wide, short]));

  await width(300);
  await page.waitForTimeout(300);
  const [long, brief] = await read();
  check('narrow: a long title keeps about half the header, the rest go into the "more" menu', long.overflowed > 0 && long.more && long.heading * 2 >= long.header - 32, JSON.stringify(long));
  check('narrow: a short title keeps its width, on one line', brief.title === short.title && brief.overflowed > 0 && brief.more, JSON.stringify(brief));
  check('narrow: the toolbars stay at the end of the header', long.end === 0 && brief.end === 0, `${long.end} ${brief.end}`);

  await width(560);
  await page.waitForTimeout(300);
  const back = await read();
  check('wide again: the items come back from the menu', back.every((c) => c.overflowed === 0 && !c.more), JSON.stringify(back));
}
