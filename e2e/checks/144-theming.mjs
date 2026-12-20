/** An app's own theme (the guide's example): its gradients at rest and in the states, and how it steps aside in high contrast and under forced colors. */
export default async function ({ page, base, check }) {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(base + 'theming', { waitUntil: 'load' });
  const part = page.locator('.harbor');
  await part.waitFor();
  await part.scrollIntoViewIfNeeded();
  await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important}' });

  const paint = (locator) => locator.evaluate((el) => ({ image: getComputedStyle(el).backgroundImage, color: getComputedStyle(el).backgroundColor, shadow: getComputedStyle(el).boxShadow }));
  const accent = part.getByRole('button', { name: 'Book the berth' });
  const theme = (name) => page.getByRole('radio', { name, exact: true }).or(page.getByRole('button', { name, exact: true })).first();
  const brand = (image) => image.includes('rgb(20, 120, 120)') || image.includes('light-dark(rgb(20, 120, 120)');

  const rest = await paint(accent);
  check('the accent button takes the theme\'s gradient', brand(rest.image), rest.image);
  check('and a shadow of its own', rest.shadow.includes('3px'), rest.shadow);
  check('a standard button and a ghost one do not', !(await paint(part.getByRole('button', { name: 'Details' }))).image.includes('120') && !(await paint(part.getByRole('button', { name: 'Cancel' }))).image.includes('120'));

  await accent.hover();
  const hover = await paint(accent);
  check('under the pointer it has the gradient written for it', hover.image.includes('rgb(18, 112, 112)'), hover.image);
  await page.mouse.down();
  const pressed = await paint(accent);
  check('pressed it shows the plain fill, as no gradient is written for that', pressed.image.endsWith(', none') && pressed.color === 'rgb(11, 84, 84)', `${pressed.image} ${pressed.color}`);
  await page.mouse.up();
  await page.mouse.move(1, 1);

  await page.keyboard.press('Tab');
  await accent.focus();
  const focused = await paint(accent);
  check('focused with the keys it keeps the gradient, and the ring stands over its shadow', brand(focused.image) && focused.shadow.includes('3px'), `${focused.image} ${focused.shadow}`);

  const bar = part.locator('.mx-progress__bar');
  check('the progress bar has its gradient', (await paint(bar)).image.startsWith('linear-gradient(90deg'), (await paint(bar)).image);

  const tabs = part.getByRole('tab');
  check('the selected tab has a gradient, the others none', (await paint(tabs.nth(0))).image.includes('linear-gradient') && (await paint(tabs.nth(1))).image === 'none');

  await theme('Dark').click();
  const dark = await paint(accent);
  check('the dark theme takes the second colors', dark.image.includes('138, 224, 217'), dark.image);

  await theme('High contrast').click();
  const high = await paint(accent);
  check('high contrast has none of the theme', high.image.endsWith(', none') && !high.shadow.includes('3px') && high.color !== dark.color, `${high.image} ${high.color} ${high.shadow}`);

  await theme('Light').click();
  await page.emulateMedia({ forcedColors: 'active' });
  check('nor do forced colors', !(await paint(accent)).image.includes('120') && (await paint(bar)).image === 'none', (await paint(bar)).image);
  await page.emulateMedia({ forcedColors: 'none' });
}
