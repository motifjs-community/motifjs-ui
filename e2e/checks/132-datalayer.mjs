/** Real-browser checks of the data layer pages: their head names the data package, and their examples work. */
import { framesDrawn } from '../frames.mjs';

export default async function ({ page, base, check }) {
  // The overview: a data source over an ArrayAdapter feeding a grid, searched, with a row added through the adapter.
  await page.goto(base + 'data-layer', { waitUntil: 'load' });
  const overview = page.locator('section[aria-labelledby="memory"] .docs-example');
  await overview.locator('input').first().waitFor();
  check('the head names the data package', (await page.locator('.docs-pagehead__version').textContent()).startsWith('@motifx-community/data '));
  const changelog = await page.locator('.docs-pagehead__status a').evaluateAll((links) => links.filter((a) => a.offsetParent).map((a) => a.href));
  check('…and links its changelog', changelog.length === 1 && changelog[0].includes('/motifjs-data/'), changelog.join(' '));
  const total = () => overview.locator('output').textContent();
  const until = async (text) => {
    for (let i = 0; i < 40 && (await total()) !== text; i++) await page.waitForTimeout(50);
    return total();
  };
  check('1,000 orders in memory', (await until('1,000 orders')) === '1,000 orders', await total());
  await overview.locator('input').first().fill('konya');
  check('a search keeps the orders of Konya', (await until('166 orders')) === '166 orders', await total());
  await overview.getByRole('button', { name: 'Add an order' }).click();
  await page.waitForTimeout(300);
  check('an order of Ankara does not join that search', (await total()) === '166 orders', await total());
  await overview.locator('input').first().fill('');
  check('without the search, the new order is counted', (await until('1,001 orders')) === '1,001 orders', await total());
  const log = await overview.locator('ol li').allTextContents();
  check('the adapter told its events', log.some((t) => t === 'onInserted: order 1001') && log.some((t) => t.startsWith('onLoaded: ')), log.join(' | '));
  check('the new order heads the grid', (await overview.locator('[role="row"][aria-rowindex="2"]').innerText()).includes('New customer'));
  await page.goto(base + 'datagrid', { waitUntil: 'load' });
  await page.locator('.docs-pagehead__version').waitFor();
  check('a kit page names the kit again', (await page.locator('.docs-pagehead__version').textContent()).startsWith('@motifx-community/ui '));

  // A bounded wait on a state in the page; the check after it reads whatever state was reached.
  const settle = (fn, arg) => page.waitForFunction(fn, arg, { timeout: 10000 }).catch(() => {});

  // Queries: a changed condition rewrites the filter and the total, a page turn sends skip.
  await page.goto(base + 'data-layer/queries', { waitUntil: 'load' });
  await settle(() => document.querySelector('.dlq-total')?.textContent === '29 matching orders');
  const dlqTotal = () => page.locator('.dlq-total').innerText();
  const dlqCode = () => page.locator('.dlq-code').innerText();
  check('queries: 29 orders match at first', (await dlqTotal()) === '29 matching orders', await dlqTotal());
  await page.locator('.dlq-playground input[type="text"]').nth(1).fill('800');
  await settle(() => document.querySelector('.dlq-total')?.textContent === '5 matching orders');
  check('queries: amount >= 800 rewrites the filter and leaves 5', (await dlqTotal()) === '5 matching orders' && (await dlqCode()).includes("data.where('amount', '>=', 800)"), `${await dlqTotal()} · ${await dlqCode()}`);
  await page.locator('.dlq-playground input[type="text"]').nth(1).fill('250');
  await settle(() => document.querySelector('.dlq-total')?.textContent === '29 matching orders');
  await page.locator('.dlq-playground nav .mx-pagination__page').nth(1).click();
  await settle(() => document.querySelector('.dlq-code')?.textContent.includes('skip: 8, take: 8'));
  check('queries: page 2 asks with skip', (await dlqCode()).includes('skip: 8, take: 8'), await dlqCode());
  // The groups example: product groups nest inside the cities, the null-key group sits on the last page.
  const groupLines = () => page.locator('.dlq-groups-list li').allInnerTexts();
  await settle(() => [...document.querySelectorAll('.dlq-groups-list li')].some((li) => li.textContent.startsWith('product:')));
  check('queries: product groups nest inside the cities', (await groupLines()).some((t) => t.startsWith('city:')) && (await groupLines()).some((t) => t.startsWith('product:')), (await groupLines()).join(' | '));
  await page.locator('.dlq-groups nav .mx-pagination__page').last().click();
  await settle(() => [...document.querySelectorAll('.dlq-groups-list li')].some((li) => li.textContent.startsWith('city: null')));
  check('queries: the null-key group is on the last page', (await groupLines()).some((t) => t.startsWith('city: null')), (await groupLines()).join(' | '));

  // Data source: paging with its status, the blocks of a jump, a failing load and its retry.
  await page.goto(base + 'data-layer/data-source', { waitUntil: 'load' });
  const dlsStatus = () => page.locator('.dls-paging-status').innerText();
  await settle(() => /ready · page 1 requested, page 1 shown · 123 customers/.test(document.querySelector('.dls-paging-status')?.textContent ?? ''));
  check('data-source: the first page arrives', /ready · page 1 requested, page 1 shown · 123 customers/.test(await dlsStatus()), await dlsStatus());
  await page.locator('.docs-example').first().locator('.mx-pagination__page', { hasText: /^2$/ }).click();
  await settle(() => /page 2 requested, page 2 shown/.test(document.querySelector('.dls-paging-status')?.textContent ?? ''));
  check('data-source: a page turn shows page 2', /ready · page 2 requested, page 2 shown/.test(await dlsStatus()), await dlsStatus());
  await page.locator('.docs-example').first().getByLabel('Search').fill('oslo');
  await settle(() => /ready · page 1 requested, page 1 shown/.test(document.querySelector('.dls-paging-status')?.textContent ?? ''));
  const searched = await dlsStatus();
  check('data-source: a search narrows and returns to page 1', /ready · page 1 requested, page 1 shown/.test(searched) && !searched.includes('123 customers'), searched);
  // Blocks: a jump to the end of 100,000 rows asks only for the blocks it lands on.
  const blockCounts = async () => {
    const m = /(\d+) requested · (\d+) in memory/.exec(await page.locator('.dls-blocks-counts').innerText());
    return m ? { requested: Number(m[1]), kept: Number(m[2]) } : null;
  };
  await settle(() => /100,000 rows in 1,000 blocks/.test(document.querySelector('.dls-blocks-counts')?.textContent ?? ''));
  const atFirst = await blockCounts();
  check('data-source: 100,000 rows in 1,000 blocks', atFirst !== null && atFirst.requested >= 1, await page.locator('.dls-blocks-counts').innerText());
  await page.evaluate(() => {
    const list = [...document.querySelectorAll('.mx-list-box *')].find((el) => el.scrollHeight > el.clientHeight + 100);
    list.scrollTop = list.scrollHeight;
  });
  await settle((n) => Number(/(\d+) requested/.exec(document.querySelector('.dls-blocks-counts')?.textContent ?? '')?.[1]) > n, atFirst.requested);
  let blocks = await blockCounts();
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(250);
    const now = await blockCounts();
    if (now.requested === blocks.requested) break;
    blocks = now;
  }
  check('data-source: the jump asks only a few blocks', blocks.requested > atFirst.requested && blocks.requested - atFirst.requested <= 6, `${atFirst.requested} → ${blocks.requested} requested`);
  // Errors: the failed load leaves a DataError, Retry loads again.
  await page.getByRole('button', { name: 'Fail the next load' }).click();
  await settle(() => (document.querySelector('.dls-errors-status')?.textContent ?? '').includes('MJD201'));
  const errText = await page.locator('.dls-errors-status').innerText();
  const retry = page.getByRole('button', { name: 'Retry' });
  check('data-source: the failed load leaves MJD201 and Retry on', errText.includes('MJD201') && errText.includes('The service did not answer') && (await retry.isEnabled()), errText);
  await retry.click();
  await settle(() => (document.querySelector('.dls-errors-status')?.textContent ?? '').includes('ready · 5 tasks'));
  check('data-source: Retry recovers', (await page.locator('.dls-errors-status').innerText()).includes('ready · 5 tasks'), await page.locator('.dls-errors-status').innerText());

  // Changes: validation keeps a bad row back, the batch save saves the good ones.
  await page.goto(base + 'data-layer/changes', { waitUntil: 'load' });
  await settle(() => document.querySelectorAll('.docs-example input').length >= 10);
  const changes1 = page.locator('.docs-example').nth(0);
  const changesNote = () => changes1.locator('.dl-changes-note').innerText();
  const price0 = changes1.getByLabel('Price').nth(0);
  await price0.fill('-5');
  await price0.press('Tab');
  await settle(() => (document.querySelectorAll('.docs-example')[0]?.textContent ?? '').includes('The price cannot be below zero.'));
  check('changes: a negative price gets a message and the invalid badge', (await changes1.getByText('The price cannot be below zero.').count()) > 0 && (await changes1.getByText('invalid', { exact: true }).count()) > 0);
  await changes1.getByRole('button', { name: 'Save changes' }).click();
  await settle(() => (document.querySelector('.dl-changes-note')?.textContent ?? '').includes('0 saved, 1 failed'));
  check('changes: the invalid row is kept back', (await changesNote()).includes('0 saved, 1 failed'), await changesNote());
  await price0.fill('450');
  await price0.press('Tab');
  await settle(() => (document.querySelectorAll('.docs-example')[0]?.textContent ?? '').includes('changed'));
  check('changes: the fixed row is marked changed', (await changes1.getByText('changed', { exact: true }).count()) > 0);
  await changes1.getByRole('button', { name: 'Save changes' }).click();
  await settle(() => (document.querySelector('.dl-changes-note')?.textContent ?? '').includes('1 saved, 0 failed'));
  check('changes: Save changes saves the valid row', (await changesNote()).startsWith('0 unsaved') && (await changesNote()).includes('1 saved, 0 failed'), await changesNote());
  // The rejected save: the log shows the request, the server's field message lands at the field.
  const changes2 = page.locator('.docs-example').nth(1);
  const name1 = changes2.getByLabel('Product').nth(1);
  await name1.fill('Walnut desk');
  await name1.press('Tab');
  await changes2.getByRole('button', { name: 'Save' }).nth(1).click();
  await settle(() => [...document.querySelectorAll('.dl-changes-log li')].some((li) => li.textContent.includes('answer: failed')));
  const rejected = await changes2.locator('.dl-changes-log').innerText();
  check('changes: the rejected save logs only the changed field', rejected.includes('update key 2 {"name":"Walnut desk"}') && rejected.includes('answer: failed'), rejected);
  check('changes: the server\'s field message shows at the field', (await changes2.getByText('Another product already has this name.').count()) > 0);

  // REST: every request of the protocol lands in the log, the invalid save becomes MJD202 with fields.
  await page.goto(base + 'data-layer/rest', { waitUntil: 'load' });
  await settle(() => (document.querySelectorAll('[role="log"]')[0]?.textContent ?? '').includes('GET /api/orders'));
  const rest1 = page.locator('.docs-example').first();
  const restLog = () => rest1.locator('[role="log"]').innerText();
  await rest1.getByRole('button', { name: 'Filter: İzmir', exact: true }).click();
  await settle(() => (document.querySelectorAll('[role="log"]')[0]?.textContent ?? '').includes('İzmir'));
  check('rest: the filter rides the GET', (await restLog()).includes('GET /api/orders?skip=0&take=5&count=true&filter={"field":"city","op":"=","value":"İzmir"}'), await restLog());
  await rest1.getByRole('button', { name: 'Add', exact: true }).click();
  await settle(() => (document.querySelectorAll('[role="log"]')[0]?.textContent ?? '').includes('POST /api/orders'));
  check('rest: the insert POSTs and gets 201', (await restLog()).includes('POST /api/orders') && (await restLog()).includes('→ 201'), await restLog());
  await rest1.getByRole('button', { name: 'Change the first row', exact: true }).click();
  await settle(() => (document.querySelectorAll('[role="log"]')[0]?.textContent ?? '').includes('PATCH /api/orders/'));
  check('rest: the update PATCHes the row', (await restLog()).includes('PATCH /api/orders/'), await restLog());
  await rest1.getByRole('button', { name: 'Delete the first row', exact: true }).click();
  await settle(() => (document.querySelectorAll('[role="log"]')[0]?.textContent ?? '').includes('DELETE /api/orders/'));
  check('rest: the remove DELETEs and gets 204', (await restLog()).includes('DELETE /api/orders/') && (await restLog()).includes('→ 204'), await restLog());
  const rest2 = page.locator('.docs-example').nth(1);
  const restLog2 = () => rest2.locator('[role="log"]').innerText();
  await rest2.getByRole('button', { name: 'Load', exact: true }).click();
  await settle(() => (document.querySelectorAll('[role="log"]')[1]?.textContent ?? '').includes('rows, total'));
  check('rest: the token header rides the load', (await restLog2()).includes('authorization: Bearer token-1') && (await restLog2()).includes('3 rows, total 3'), await restLog2());
  await rest2.getByRole('button', { name: 'Save an invalid order', exact: true }).click();
  await settle(() => (document.querySelectorAll('[role="log"]')[1]?.textContent ?? '').includes('MJD202'));
  check('rest: the invalid save becomes MJD202 with fields', (await restLog2()).includes('MJD202 (validation): The order is not valid.') && (await restLog2()).includes('{"amount":"Must be more than zero."}'), await restLog2());

  // OData: the inspector's URL follows the query, the writes carry If-Match and fail with stable codes.
  await page.goto(base + 'data-layer/odata', { waitUntil: 'load' });
  await settle(() => (document.querySelector('.od-url')?.textContent ?? '').includes('$top=4'));
  const odUrl = () => page.locator('.od-url').innerText();
  check('odata: the query speaks OData', (await odUrl()).includes("$filter=contains(tolower(city),'ber')") && /\$orderby=orderedOn&\$top=4&\$count=true/.test(await odUrl()), await odUrl());
  await page.getByLabel('City contains').fill('');
  await page.getByLabel('City contains').press('Tab');
  await settle(() => !(document.querySelector('.od-url')?.textContent ?? '').includes('$filter'));
  check('odata: cleared conditions drop $filter', !(await odUrl()).includes('$filter'), await odUrl());
  const odOutcome = () => page.locator('.od-outcome').innerText();
  const odRequest = () => page.locator('.od-request').innerText();
  await page.getByRole('button', { name: 'Save the change' }).click();
  await settle(() => (document.querySelector('.od-outcome')?.textContent ?? '').includes('W/"2"'));
  check('odata: the save sends If-Match and the etag moves on', (await odRequest()).includes('If-Match: W/"1"') && (await odOutcome()).includes('W/"2"'), `${await odOutcome()} · ${await odRequest()}`);
  await page.getByRole('button', { name: 'Change it elsewhere' }).click();
  await page.getByRole('button', { name: 'Save the change' }).click();
  await settle(() => (document.querySelector('.od-outcome')?.textContent ?? '').includes('MJD205'));
  check('odata: a stale save becomes MJD205', (await odOutcome()).includes('MJD205'), await odOutcome());
  await page.getByRole('button', { name: 'Save without original' }).click();
  await settle(() => (document.querySelector('.od-outcome')?.textContent ?? '').includes('MJD305'));
  check('odata: a save without original becomes MJD305', (await odOutcome()).includes('MJD305'), await odOutcome());
  await page.getByRole('button', { name: 'Save both in one $batch' }).click();
  await settle(() => (document.querySelector('.od-outcome')?.textContent ?? '').includes('order 2'));
  check('odata: the $batch body is shown whole', /multipart\/mixed; boundary=changeset_/.test(await odRequest()) && (await odRequest()).includes('PATCH https://host/odata/Orders(1) HTTP/1.1'), await odRequest());

  // SOAP: the envelopes of a load, an insert in the service's field order, a fault with its code.
  await page.goto(base + 'data-layer/soap', { waitUntil: 'load' });
  await settle(() => (document.querySelector('.soap-note')?.textContent ?? '').includes('Loaded'));
  const soapNote = () => page.locator('.soap-note').innerText();
  const soapRequest = () => page.locator('pre[aria-label="The request"]').innerText();
  const soapAnswer = () => page.locator('pre[aria-label="The answer"]').innerText();
  const soapRows = () => page.locator('.soap-rows tbody tr').count();
  check('soap: the load shows both envelopes and 3 rows', (await soapRows()) === 3 && (await soapRequest()).includes('SOAPAction: "http://tempuri.org/IOrderService/GetAllOrders"') && (await soapRequest()).includes('<s:Envelope') && (await soapAnswer()).includes('<GetAllOrdersResponse'), await soapNote());
  await page.getByRole('button', { name: 'Add an order' }).click();
  await settle(() => (document.querySelector('.soap-note')?.textContent ?? '').includes('Added'));
  const sent = (await soapRequest()).replace(/\n\s*/g, '');
  check('soap: the insert writes Id and Version first', /<d:Id>0<\/d:Id><d:Version>0<\/d:Version><d:Amount>/.test(sent) && (await soapAnswer()).includes('<AddOrderResponse'), sent.slice(0, 300));
  check('soap: the new order joins the rows', (await soapRows()) === 4 && (await soapNote()).includes('Added order 4.'), await soapNote());
  await page.getByRole('button', { name: 'Send an empty customer' }).click();
  await settle(() => (document.querySelector('.soap-note')?.textContent ?? '').includes('MJD202'));
  check('soap: the empty customer comes back MJD202', (await soapNote()).includes('MJD202: Customer must not be empty.'), await soapNote());
  check('soap: …from a fault envelope', (await soapAnswer()).includes('<s:Fault>') && (await soapAnswer()).includes('HTTP 500') && (await soapAnswer()).includes('<Kind>Invalid</Kind>'), await soapAnswer());

  // Pivot: Open adds the cities of a region, the endpoint log names each body, a scroll asks for more.
  await page.goto(base + 'data-layer/pivot', { waitUntil: 'load' });
  const pivot1 = page.locator('.docs-example').first();
  await settle(() => (document.querySelectorAll('.docs-example')[0]?.querySelectorAll('tbody tr').length ?? 0) >= 4);
  const pivotLines = () => pivot1.locator('tbody tr th').allInnerTexts();
  const closed = await pivotLines();
  check('pivot: 405 sales under all regions, 135 a region', closed.length === 4 && closed[0].includes('All regions · 405 sales') && closed.slice(1).every((t) => t.includes('· 135 sales')), closed.join(' | '));
  await pivot1.getByRole('button', { name: 'Open' }).first().click();
  await settle(() => (document.querySelectorAll('.docs-example')[0]?.querySelectorAll('tbody tr').length ?? 0) === 7);
  const opened = await pivotLines();
  check('pivot: Open adds the three cities of the region, 45 sales each', opened.length === 7 && opened.slice(2, 5).every((t) => t.includes('· 45 sales')), opened.join(' | '));
  // The endpoint example: the log names each request body by its kind.
  const pivot2 = page.locator('.docs-example').nth(1);
  await pivot2.scrollIntoViewIfNeeded();
  await settle(() => /answered [1-9]\d* request/.test(document.querySelector('.dl-pivot-asked')?.textContent ?? '') && document.querySelectorAll('.docs-example')[1]?.querySelectorAll('.mx-pivot-grid__cell').length > 0);
  const askedCount = async () => Number(/answered (\d+) request/.exec(await pivot2.locator('.dl-pivot-asked').innerText())?.[1] ?? NaN);
  const pivotLog = () => pivot2.locator('.dl-pivot-log li').allInnerTexts();
  const askedFirst = await askedCount();
  const logFirst = await pivotLog();
  check('pivot: the endpoint log names each body by its kind', logFirst.length > 0 && logFirst.every((t) => /^(members|counts|cells|blocks): /.test(t)), logFirst.join(' | '));
  const viewport = pivot2.locator('.mx-pivot-grid__viewport');
  for (let i = 0; i < 6; i++) {
    await viewport.evaluate((v) => (v.scrollTop += 1500));
    await page.waitForTimeout(150);
    await framesDrawn(page);
  }
  await settle((n) => Number(/answered (\d+) request/.exec(document.querySelector('.dl-pivot-asked')?.textContent ?? '')?.[1]) > n, askedFirst);
  const askedAfter = await askedCount();
  const logAfter = await pivotLog();
  check('pivot: scrolling asks for more members and cells', askedAfter > askedFirst && logAfter.some((t) => /^(members|cells): /.test(t)), `${askedFirst} → ${askedAfter} · ${logAfter.join(' | ')}`);

  // API: a custom adapter over localStorage; its rows outlive a reload. The key is removed afterwards.
  await page.goto(base + 'data-layer/api', { waitUntil: 'load' });
  await page.evaluate(() => localStorage.removeItem('docs-datalayer-tasks'));
  await page.reload({ waitUntil: 'load' });
  const apiOpen = () => page.locator('.api-tasks-open').innerText();
  const apiExample = () => page.locator('.docs-example').first();
  await settle(() => document.querySelector('.api-tasks-open')?.textContent === '3 open in the list');
  check('api: the store seeds five tasks, three open', (await apiOpen()) === '3 open in the list', await apiOpen());
  await apiExample().getByLabel('New task').fill('Order the projector');
  await apiExample().getByRole('button', { name: 'Add', exact: true }).click();
  await settle(() => document.querySelector('.api-tasks-open')?.textContent === '4 open in the list');
  check('api: the added task appears', (await apiExample().getByRole('option', { name: 'Order the projector' }).count()) === 1 && (await apiOpen()) === '4 open in the list', await apiOpen());
  await page.reload({ waitUntil: 'load' });
  await settle(() => document.querySelector('.api-tasks-open')?.textContent === '4 open in the list');
  check('api: the task survives a reload', (await apiExample().getByRole('option', { name: 'Order the projector' }).count()) === 1 && (await apiOpen()) === '4 open in the list', await apiOpen());
  await apiExample().getByRole('option', { name: 'Order the projector' }).click();
  await apiExample().getByRole('button', { name: 'Delete' }).click();
  await settle(() => document.querySelector('.api-tasks-open')?.textContent === '3 open in the list');
  check('api: Delete removes it', (await apiExample().getByRole('option', { name: 'Order the projector' }).count()) === 0 && (await apiOpen()) === '3 open in the list', await apiOpen());
  await page.evaluate(() => localStorage.removeItem('docs-datalayer-tasks'));
}
