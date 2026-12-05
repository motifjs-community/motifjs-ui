import { describe, expect, it } from 'vitest';
import { boxes, keptReport, textOf } from '../../../../tests/html-boxes';
import { readHtml } from '../../../core/editing';
import { readDoc } from './read-html';
import { writeHtml, type WriteOptions } from './write-html';

// Tables pasted from other programs: each sample follows how one writes the HTML it puts on the clipboard. Tables and
// cells are compared by what a browser draws them with (`tests/html-boxes.ts`). Mail: `mail-html.test.ts`.

const WEB_PAGE = `<h2>Opening hours</h2>
<table style="width:100%;border:1px solid #c8ccd1;border-collapse:collapse;background-color:#f8f9fa">
<caption>Branches</caption>
<tr><th style="border:1px solid #a2a9b1;padding:0.2em 0.4em;background-color:#eaecf0;text-align:center">Branch</th><th style="border:1px solid #a2a9b1;padding:0.2em 0.4em;background-color:#eaecf0">Hours</th></tr>
<tr><td style="border:1px solid #a2a9b1;padding:0.2em 0.4em">Kadıköy</td><td style="border:1px solid #a2a9b1;padding:0.2em 0.4em;vertical-align:middle">09:00–18:00</td></tr>
<tr><td style="border:1px solid #a2a9b1;padding:0.2em 0.4em">Bornova</td><td style="border:1px solid #a2a9b1;padding:0.2em 0.4em;vertical-align:middle">10:00–19:00</td></tr>
</table>`;

const DOCS = `<meta charset="utf-8"><b style="font-weight:normal;" id="docs-internal-guid-1a2b3c"><div dir="ltr" style="margin-left:0pt;" align="left"><table style="border:none;border-collapse:collapse;"><colgroup><col width="200" /><col width="200" /></colgroup><tbody>
<tr style="height:21pt"><td style="border-left:solid #000000 1pt;border-right:solid #000000 1pt;border-bottom:solid #000000 1pt;border-top:solid #000000 1pt;vertical-align:top;background-color:#cfe2f3;padding:5pt 5pt 5pt 5pt;overflow:hidden;overflow-wrap:break-word;"><p dir="ltr" style="line-height:1.2;margin-top:0pt;margin-bottom:0pt;"><span style="font-size:11pt;font-family:Arial,sans-serif;color:#000000;background-color:transparent;font-weight:700;font-style:normal;vertical-align:baseline;white-space:pre-wrap;">Name</span></p></td><td style="border-left:solid #000000 1pt;border-right:solid #000000 1pt;border-bottom:solid #000000 1pt;border-top:solid #000000 1pt;vertical-align:top;background-color:#cfe2f3;padding:5pt 5pt 5pt 5pt;overflow:hidden;overflow-wrap:break-word;"><p dir="ltr" style="line-height:1.2;margin-top:0pt;margin-bottom:0pt;"><span style="font-size:11pt;font-family:Arial,sans-serif;color:#000000;background-color:transparent;font-weight:700;vertical-align:baseline;white-space:pre-wrap;">Role</span></p></td></tr>
<tr style="height:21pt"><td style="border-left:solid #000000 1pt;border-right:solid #000000 1pt;border-bottom:solid #000000 1pt;border-top:solid #000000 1pt;vertical-align:top;padding:5pt 5pt 5pt 5pt;overflow:hidden;overflow-wrap:break-word;"><p dir="ltr" style="line-height:1.2;margin-top:0pt;margin-bottom:0pt;"><span style="font-size:11pt;font-family:Arial,sans-serif;color:#000000;background-color:transparent;vertical-align:baseline;white-space:pre-wrap;">Elif</span></p></td><td style="border-left:solid #000000 1pt;border-right:solid #000000 1pt;border-bottom:solid #000000 1pt;border-top:solid #000000 1pt;vertical-align:top;padding:5pt 5pt 5pt 5pt;overflow:hidden;overflow-wrap:break-word;"><p dir="ltr" style="line-height:1.2;margin-top:0pt;margin-bottom:0pt;"><span style="font-size:11pt;font-family:Arial,sans-serif;color:#000000;background-color:transparent;vertical-align:baseline;white-space:pre-wrap;">Design</span></p></td></tr>
</tbody></table></div></b>`;

const SPREADSHEET = `<table border=0 cellpadding=0 cellspacing=0 width=256 style='border-collapse:collapse;width:192pt'>
 <col width=128 style='width:96pt' span=2>
 <tr height=20 style='height:15.0pt'>
  <td height=20 class=xl65 width=128 style='height:15.0pt;width:96pt;background:#D9E1F2;border:.5pt solid windowtext'>Region</td>
  <td class=xl65 width=128 style='width:96pt;background:#D9E1F2;border:.5pt solid windowtext;border-left:none'>Sales</td>
 </tr>
 <tr height=20 style='height:15.0pt'>
  <td height=20 style='height:15.0pt;border:.5pt solid windowtext;border-top:none'>North</td>
  <td align=right style='border-top:none;border-left:none;border-right:.5pt solid windowtext;border-bottom:.5pt solid windowtext'>1250</td>
 </tr>
</table>`;

const OLD_SITE = `<table width="100%" cellpadding="10" style="background:#ffffff"><tr>
<td width="30%" valign="top" bgcolor="#eef6ff"><p><b>Categories</b></p><p>Lamps<br>Chairs</p></td>
<td valign="top"><table width="100%" border="1" cellspacing="0" cellpadding="4"><tr><th>Item</th><th>Price</th></tr><tr><td>Desk lamp</td><td align="right">40</td></tr></table></td>
</tr></table>`;

const PLAIN = `<table><thead><tr><th>Step</th><th>Owner</th></tr></thead><tbody><tr><td>Draft</td><td>Ayşe</td></tr><tr><td>Review</td><td>Can</td></tr></tbody></table>`;

const SAMPLES: Record<string, string> = { 'web page': WEB_PAGE, 'document editor': DOCS, spreadsheet: SPREADSHEET, 'old web layout': OLD_SITE, 'plain table': PLAIN };

const roundTrip = (options: WriteOptions = {}) => (html: string): string => writeHtml(readDoc(readHtml(html)), options);

describe('HtmlEditor: tables pasted from other programs', () => {
  it('reports what each sample keeps (MAIL_REPORT=1 prints it)', () => {
    const { lines, given } = keptReport(SAMPLES, roundTrip());
    if (process.env.MAIL_REPORT) console.log(lines.join('\n'));
    expect(given).toBeGreaterThan(0);
  });

  for (const [name, html] of Object.entries(SAMPLES)) {
    it(`keeps every table and cell of a ${name} as a browser draws it, and all of its text, with the old attributes or without`, () => {
      for (const options of [{}, { tableAttributes: true }]) {
        const written = roundTrip(options)(html);
        expect(boxes(written)).toEqual(boxes(html));
        expect(textOf(written)).toBe(textOf(html));
        expect(roundTrip(options)(written)).toBe(written);
      }
    });
  }

  it('adds nothing to a table that says nothing of how it is drawn', () => {
    expect(roundTrip()(PLAIN)).toBe(PLAIN);
  });
});
