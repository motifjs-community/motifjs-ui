import { describe, expect, it } from 'vitest';
import { readHtml } from '../../../core/editing';
import { paragraph, text, type Block, type TableBlock, type TableCell } from './doc';
import { readDoc } from './read-html';
import { writeHtml } from './write-html';

// How a table and its cells are drawn, read from HTML (attributes and `style`, the style winning) into the document and
// written back as `style`.

const read = (html: string): readonly Block[] => readDoc(readHtml(html)).blocks;
const tableOf = (html: string): TableBlock => read(html)[0] as TableBlock;
const cellsOf = (html: string): TableCell[] => tableOf(html).rows.flatMap((row) => row.cells);
const all = (border: string) => ({ borderTop: border, borderRight: border, borderBottom: border, borderLeft: border });

describe('reading how a table is drawn', () => {
  it('reads its size and fill, the style winning over the attributes', () => {
    const table = tableOf('<table width="600" height="40" bgcolor="#eee" style="width: 80%; background: url(a.png) #fafafa no-repeat"><tr><td>a</td></tr></table>');
    expect(table.style).toEqual({ width: '80%', height: '40px', background: '#fafafa' });
  });

  it('reads the space between cells, borders drawn as one, and where it stands', () => {
    expect(tableOf('<table cellspacing="4"><tr><td>a</td></tr></table>').spacing).toBe('4px');
    expect(tableOf('<table cellspacing="4" style="border-spacing: 0 2px"><tr><td>a</td></tr></table>').spacing).toBe('0');
    expect(tableOf('<table style="border-collapse: collapse"><tr><td>a</td></tr></table>').collapse).toBe(true);
    expect(tableOf('<table align="center"><tr><td>a</td></tr></table>').align).toBe('center');
    expect(tableOf('<table style="margin: 0 auto"><tr><td>a</td></tr></table>').align).toBe('center');
    expect(tableOf('<table style="margin-left: auto"><tr><td>a</td></tr></table>').align).toBe('right');
    expect(tableOf('<table align="left"><tr><td>a</td></tr></table>').align).toBeUndefined();
  });

  it('places a table as an old `align` around it says, a cell\'s, a row\'s or a `center`\'s, but not as a text alignment', () => {
    const innerOf = (html: string) => (tableOf(html).rows[0].cells[0].blocks[0] as TableBlock).align;
    expect(innerOf('<table><tr><td align="center"><table><tr><td>a</td></tr></table></td></tr></table>')).toBe('center');
    expect(innerOf('<table><tr align="right"><td><table><tr><td>a</td></tr></table></td></tr></table>')).toBe('right');
    expect(innerOf('<table><tr><td style="text-align: center"><table><tr><td>a</td></tr></table></td></tr></table>')).toBeUndefined();
    expect((read('<center><table><tr><td>a</td></tr></table></center>')[0] as TableBlock).align).toBe('center');
  });

  it('gives the border of `border` to the table and its cells, and the padding of `cellpadding` to the cells', () => {
    const table = tableOf('<table border="2" cellpadding="6"><tr><td>a</td><td style="padding-left: 0; border: none">b</td></tr></table>');
    expect(table.style).toEqual(all('2px solid'));
    expect(table.rows[0].cells.map((cell) => cell.style)).toEqual([
      { ...all('1px solid'), padding: '6px 6px 6px 6px' },
      { ...all('none'), padding: '6px 6px 6px 0' }
    ]);
  });

  it('reads the declarations of a cell in their order: a side after the shorthand wins, the shorthand over a side before it', () => {
    const [after, before] = cellsOf('<table><tr><td style="border: 1px solid #000; border-left: none; padding: 4px; padding-top: 0">a</td><td style="border-left: none; border: 1px solid #000; padding-top: 0; padding: 4px">b</td></tr></table>');
    expect(after.style).toEqual({ borderTop: '1px solid #000000', borderRight: '1px solid #000000', borderBottom: '1px solid #000000', borderLeft: 'none', padding: '0 4px 4px 4px' });
    expect(before.style).toEqual({ ...all('1px solid #000000'), padding: '4px 4px 4px 4px' });
  });

  it('gives a row\'s fill, height and vertical place to its cells where they say nothing of them', () => {
    const [plain, own] = cellsOf('<table><tr bgcolor="#f0f0f0" height="30" valign="bottom"><td>a</td><td bgcolor="#fff" style="height: 10px" valign="top">b</td></tr></table>');
    expect([plain.style, plain.valign]).toEqual([{ height: '30px', background: '#f0f0f0' }, 'bottom']);
    expect([own.style, own.valign]).toEqual([{ height: '10px', background: '#ffffff' }, 'top']);
  });

  it('keeps a cell\'s text alignment on its blocks, as before', () => {
    expect(tableOf('<table><tr><td align="right">a</td></tr></table>').rows[0].cells[0].blocks).toEqual([paragraph([text('a')], { align: 'right' })]);
  });

  it('keeps nothing of a value it does not understand', () => {
    const [cell] = cellsOf(
      '<table><tr><td style="width: expression(alert(1)); height: 10px;background: url(javascript:alert(1)) red; border: 1px solid url(x); padding: 1px &quot;2px&quot;" bgcolor="javascript:alert(1)" valign="baseline">a</td></tr></table>'
    );
    expect(cell).toEqual({ style: { height: '10px', background: '#ff0000', ...all('1px solid') }, blocks: [paragraph([text('a')])] });
    expect(writeHtml({ blocks: read('<table><tr><td style="background: url(javascript:alert(1))">a</td></tr></table>') })).toBe('<table><tbody><tr><td>a</td></tr></tbody></table>');
  });
});

describe('writing how a table is drawn', () => {
  const table: TableBlock = {
    kind: 'table',
    style: { width: '600px', background: '#ffffff80', ...all('1px solid #dddddd') },
    align: 'center',
    spacing: '0',
    collapse: true,
    rows: [
      {
        cells: [
          { header: true, style: { padding: '8px 8px 8px 8px', borderBottom: '2px solid #333333' }, blocks: [paragraph([text('Item')])] },
          { header: true, style: { padding: '8px 12px 8px 12px' }, valign: 'middle', blocks: [paragraph([text('Price')])] }
        ]
      },
      {
        cells: [
          { blocks: [paragraph([text('a')]), { kind: 'table', rows: [{ cells: [{ style: { width: '50%' }, blocks: [paragraph([text('x')])] }] }] }] },
          { style: { height: '20px' }, blocks: [paragraph([text('1')], { align: 'right' })] }
        ]
      }
    ]
  };

  it('writes its box, its cells\' borders as one or the space between them and its place, then its cells\' boxes', () => {
    expect(writeHtml({ blocks: [table] })).toBe(
      '<table style="width: 600px; background-color: rgba(255, 255, 255, 0.5); border: 1px solid #dddddd; border-collapse: collapse; border-spacing: 0; margin-left: auto; margin-right: auto">' +
        '<thead><tr><th style="border-bottom: 2px solid #333333; padding: 8px">Item</th><th style="padding: 8px 12px; vertical-align: middle">Price</th></tr></thead>' +
        '<tbody><tr><td><p>a</p><table><tbody><tr><td style="width: 50%">x</td></tr></tbody></table></td><td style="height: 20px"><p style="text-align: right">1</p></td></tr></tbody></table>'
    );
  });

  it('writes the old attributes too when told: pixels and percents, a fill with no alpha, a centered place', () => {
    const write = (block: TableBlock) => writeHtml({ blocks: [block] }, { tableAttributes: true });
    const one = (cell: TableCell): TableBlock => ({ kind: 'table', rows: [{ cells: [cell] }] });
    expect(write(table)).toBe(
      '<table width="600" align="center" cellspacing="0" style="width: 600px; background-color: rgba(255, 255, 255, 0.5); border: 1px solid #dddddd; border-collapse: collapse; border-spacing: 0; margin-left: auto; margin-right: auto">' +
        '<thead><tr><th style="border-bottom: 2px solid #333333; padding: 8px">Item</th><th valign="middle" style="padding: 8px 12px; vertical-align: middle">Price</th></tr></thead>' +
        '<tbody><tr><td><p>a</p><table><tbody><tr><td width="50%" style="width: 50%">x</td></tr></tbody></table></td><td height="20" style="height: 20px"><p style="text-align: right">1</p></td></tr></tbody></table>'
    );
    // What it wrote reads back as the same table.
    expect(read(write(table))).toEqual([table]);
    expect(write(one({ style: { width: '155.8pt', height: '0', background: '#f0f0f0' }, valign: 'bottom', blocks: [paragraph([text('a')])] }))).toBe(
      '<table><tbody><tr><td height="0" bgcolor="#f0f0f0" valign="bottom" style="width: 155.8pt; height: 0; background-color: #f0f0f0; vertical-align: bottom">a</td></tr></tbody></table>'
    );
    expect(write({ kind: 'table', align: 'right', spacing: '0.5em', rows: [{ cells: [{ blocks: [paragraph([text('a')])] }] }] })).toBe(
      '<table style="border-spacing: 0.5em; margin-left: auto"><tbody><tr><td>a</td></tr></tbody></table>'
    );
  });

  it('reads back what it wrote, and writes it again the same', () => {
    const html = writeHtml({ blocks: [table] });
    expect(read(html)).toEqual([table]);
    expect(writeHtml({ blocks: read(html) })).toBe(html);
  });
});
