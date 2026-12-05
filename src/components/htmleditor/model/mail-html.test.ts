import { describe, expect, it } from 'vitest';
import { boxes, keptReport, textOf } from '../../../../tests/html-boxes';
import { readHtml } from '../../../core/editing';
import { readDoc } from './read-html';
import { writeHtml, type WriteOptions } from './write-html';

// Mail the editor is given, to quote in a reply: each sample follows how a kind of sender writes its HTML. Tables and
// cells are compared by what a browser draws them with (`tests/html-boxes.ts`). Tables pasted from other programs:
// `pasted-tables.test.ts`.

const NEWSLETTER = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f4f4f4">
  <tr>
    <td align="center" style="padding: 20px 0;">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="background-color:#ffffff; border:1px solid #dddddd;">
        <tr>
          <td bgcolor="#1a73e8" align="center" style="padding:24px; color:#ffffff; font-family:Arial, sans-serif; font-size:24px;">Weekly digest</td>
        </tr>
        <tr>
          <td style="padding:20px 30px 10px 30px; font-family:Arial, sans-serif; font-size:16px; color:#333333;">
            <p>Hello Ayşe,</p><p>Here is what happened this week.</p>
          </td>
        </tr>
        <tr>
          <td style="padding:0 30px 20px 30px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td width="50%" valign="top" style="padding-right:10px;"><img src="https://example.com/a.png" width="260" alt="Release"><p style="font-family:Arial;font-size:14px;">New release</p></td>
                <td width="50%" valign="top" style="padding-left:10px;"><img src="https://example.com/b.png" width="260" alt="Event"><p style="font-family:Arial;font-size:14px;">Meetup</p></td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td bgcolor="#eeeeee" align="center" style="padding:12px; font-size:12px; color:#777777; border-top:1px solid #dddddd;">You get this mail because you signed up. <a href="https://example.com/unsubscribe">Unsubscribe</a></td>
        </tr>
      </table>
    </td>
  </tr>
</table>`;

const RECEIPT = `<p>Thanks for your order.</p>
<table style="width:100%; border-collapse:collapse; font-family:Helvetica, Arial, sans-serif;">
  <thead><tr style="background-color:#f0f0f0;"><th style="text-align:left; padding:8px; border-bottom:2px solid #333;">Item</th><th style="text-align:right; padding:8px; border-bottom:2px solid #333;">Qty</th><th style="text-align:right; padding:8px; border-bottom:2px solid #333;">Price</th></tr></thead>
  <tbody>
    <tr><td style="padding:8px; border-bottom:1px solid #ddd;">Notebook</td><td style="padding:8px; text-align:right; border-bottom:1px solid #ddd;">2</td><td style="padding:8px; text-align:right; border-bottom:1px solid #ddd;">€12.00</td></tr>
    <tr><td style="padding:8px; border-bottom:1px solid #ddd;">Pen</td><td style="padding:8px; text-align:right; border-bottom:1px solid #ddd;">5</td><td style="padding:8px; text-align:right; border-bottom:1px solid #ddd;">€4.50</td></tr>
    <tr><td colspan="2" style="padding:8px; text-align:right; font-weight:bold;">Total</td><td style="padding:8px; text-align:right; font-weight:bold; background-color:#fffbe6;">€16.50</td></tr>
  </tbody>
</table>`;

const WORD_REPLY = `<div class="WordSection1">
<p class="MsoNormal"><span style="font-size:11.0pt;font-family:&quot;Calibri&quot;,sans-serif">Hi team,</span></p>
<table class="MsoTableGrid" border="1" cellspacing="0" cellpadding="0" style="border-collapse:collapse;border:none;mso-border-alt:solid windowtext .5pt;mso-yfti-tbllook:1184">
 <tr>
  <td width="208" valign="top" style="width:155.8pt;border:solid windowtext 1.0pt;padding:0cm 5.4pt 0cm 5.4pt"><p class="MsoNormal">Task</p></td>
  <td width="208" valign="top" style="width:155.8pt;border:solid windowtext 1.0pt;border-left:none;padding:0cm 5.4pt 0cm 5.4pt"><p class="MsoNormal">Owner</p></td>
 </tr>
 <tr>
  <td width="208" valign="top" style="width:155.8pt;border:solid windowtext 1.0pt;border-top:none;padding:0cm 5.4pt 0cm 5.4pt"><p class="MsoNormal">Budget</p></td>
  <td width="208" valign="top" style="width:155.8pt;border-top:none;border-left:none;border-bottom:solid windowtext 1.0pt;border-right:solid windowtext 1.0pt;padding:0cm 5.4pt 0cm 5.4pt"><p class="MsoNormal">Mehmet</p></td>
 </tr>
</table>
<p class="MsoNormal">Regards</p>
</div>`;

const QUOTED_REPLY = `<div dir="ltr">Thanks, see below.</div><br>
<div class="gmail_quote"><div dir="ltr" class="gmail_attr">On Mon, Dec 1, 2026 at 10:00 AM Shop &lt;news@example.com&gt; wrote:<br></div>
<blockquote class="gmail_quote" style="margin:0px 0px 0px 0.8ex;border-left:1px solid rgb(204,204,204);padding-left:1ex">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#fafafa"><tr><td align="center">
<table width="560" cellpadding="12" cellspacing="0" style="border:1px solid #e0e0e0"><tr><td style="background-color:#ffffff">Your order has shipped.</td></tr><tr><td align="right" style="font-size:12px;color:#999999">Order #4821</td></tr></table>
</td></tr></table>
</blockquote></div>`;

const HYBRID = `<center style="width:100%; background-color:#222222;">
<div style="max-width:600px; margin:0 auto;">
<table align="center" role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin:auto;">
  <tr><td style="padding:20px 0; text-align:center"><img src="https://example.com/logo.png" width="200" height="50" alt="logo"></td></tr>
  <tr><td style="background-color:#ffffff;">
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
      <tr><td style="padding:20px; font-family:sans-serif; font-size:15px; line-height:20px; color:#555555;"><h1 style="margin:0 0 10px; font-size:25px; line-height:30px; color:#333333; font-weight:normal;">Praesent laoreet</h1><p style="margin:0;">Maecenas sed ante pellentesque.</p></td></tr>
      <tr><td style="padding:0 20px 20px;">
        <table align="center" role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:auto;"><tr><td style="border-radius:4px; background:#222222;"><a href="https://example.com" style="font-family:sans-serif; font-size:15px; text-decoration:none; color:#ffffff;">Primary Button</a></td></tr></table>
      </td></tr>
    </table>
  </td></tr>
</table>
</div>
</center>`;

const SIGNATURE = `<p>Best,</p>
<table cellpadding="0" cellspacing="0" style="font-family:Arial;font-size:13px"><tr>
<td valign="middle" style="padding-right:12px;border-right:2px solid #1a73e8"><img src="https://example.com/me.jpg" width="64" height="64" alt="Photo"></td>
<td valign="middle" style="padding-left:12px"><strong>Can Yılmaz</strong><br>Product lead<br><a href="tel:+905551112233">+90 555 111 22 33</a></td>
</tr></table>`;

const SAMPLES: Record<string, string> = { newsletter: NEWSLETTER, receipt: RECEIPT, 'word reply': WORD_REPLY, 'quoted reply': QUOTED_REPLY, hybrid: HYBRID, signature: SIGNATURE };

const roundTrip = (html: string, options: WriteOptions = {}): string => writeHtml(readDoc(readHtml(html)), options);

describe('HtmlEditor: mail quoted in a reply', () => {
  it('reports what each sample keeps (MAIL_REPORT=1 prints it)', () => {
    const { lines, given } = keptReport(SAMPLES, (html) => roundTrip(html));
    if (process.env.MAIL_REPORT) console.log(lines.join('\n'));
    expect(given).toBeGreaterThan(0);
  });

  for (const [name, html] of Object.entries(SAMPLES)) {
    it(`keeps every table and cell of the ${name} as a browser draws it, and all of its text, with the old attributes or without`, () => {
      for (const options of [{}, { tableAttributes: true }]) {
        const written = roundTrip(html, options);
        expect(boxes(written)).toEqual(boxes(html));
        expect(textOf(written)).toBe(textOf(html));
        // Written again, it stays as it is.
        expect(roundTrip(written, options)).toBe(written);
      }
    });
  }
});
