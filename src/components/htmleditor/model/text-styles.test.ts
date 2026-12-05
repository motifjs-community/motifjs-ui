import { describe, expect, it } from 'vitest';
import { readHtml } from '../../../core/editing';
import { canRun, runCommand, valueOf } from './commands';
import { blockAt, caret, paragraph, text, type Block, type BlockPath, type Doc, type Marks, type TableBlock, type TextBlock } from './doc';
import { clearFormat, insertText, marksOfSelection, setStyle, splitBlock, styleOfSelection, toggleMark, type EditorState } from './edit';
import { readDoc } from './read-html';
import { writeHtml } from './write-html';

// The color, the background, the font and the size of text: read from HTML, kept in the document, written back,
// and given or taken away by the commands. What goes in is what people paste and what mail carries.

const read = (html: string): readonly Block[] => readDoc(readHtml(html)).blocks;
const write = (...blocks: Block[]): string => writeHtml({ blocks });
const through = (html: string): string => writeHtml(readDoc(readHtml(html)));
const doc = (...blocks: Block[]): Doc => ({ blocks });
const at = (d: Doc, path: BlockPath, offset: number): EditorState => ({ doc: d, selection: caret(path, offset), storedMarks: null });
const range = (d: Doc, from: [BlockPath, number], to: [BlockPath, number]): EditorState => ({
  doc: d,
  selection: { anchor: { path: from[0], offset: from[1] }, head: { path: to[0], offset: to[1] } },
  storedMarks: null,
});
const runs = (block: Block | null | undefined): [string, Marks][] =>
  block && block.kind === 'text' ? block.content.map((inline) => [inline.kind === 'text' ? inline.text : inline.kind, inline.marks]) : [];

const RED: Marks = { color: '#ff0000' };

describe('reading the styles of text', () => {
  it('keeps the color of the issue’s own example', () => {
    expect(read('<p><span style="color:red">x</span></p>')).toEqual([paragraph([text('x', RED)])]);
    expect(through('<p><span style="color:red">x</span></p>')).toBe('<p><span style="color: #ff0000">x</span></p>');
  });

  it('reads a color in any form CSS writes one', () => {
    for (const value of ['red', '#f00', '#FF0000', 'rgb(255, 0, 0)', 'rgb(255 0 0)', 'hsl(0, 100%, 50%)', 'RED !important'])
      expect(read(`<p><span style="color: ${value}">x</span></p>`), value).toEqual([paragraph([text('x', RED)])]);
  });

  it('reads the background of an element that stands in a line, in its three spellings', () => {
    const yellow: Marks = { background: '#ffff00' };
    expect(read('<p><span style="background-color: yellow">x</span></p>')).toEqual([paragraph([text('x', yellow)])]);
    expect(read('<p><span style="background: #ffff00 none repeat scroll 0% 0%">x</span></p>')).toEqual([paragraph([text('x', yellow)])]);
    expect(read('<p><span style="mso-highlight: yellow">x</span></p>')).toEqual([paragraph([text('x', yellow)])]);
    expect(read('<p><mark>x</mark> y</p>')).toEqual([paragraph([text('x', yellow), text(' y')])]);
    expect(read('<p><mark style="background-color: #00ff00">x</mark></p>')).toEqual([paragraph([text('x', { background: '#00ff00' })])]);
  });

  it('does not take the background of a box for the text’s: a paragraph, a cell, a container, the page', () => {
    expect(read('<p style="background-color: yellow">x</p>')).toEqual([paragraph([text('x')])]);
    expect(read('<div style="background: #eee">x</div>')).toEqual([paragraph([text('x')])]);
    expect(read('<body style="background-color: #f4f4f4"><p>x</p></body>')).toEqual([paragraph([text('x')])]);
    const table = read('<table><tr><td style="background: #cccccc">x</td></tr></table>')[0] as TableBlock;
    expect(table.rows[0].cells[0].blocks).toEqual([paragraph([text('x')])]);
    expect(read('<ul><li style="background-color: yellow">x</li></ul>')).toEqual([paragraph([text('x')], { list: 'bullet' })]);
  });

  it('reads the font family and the font size', () => {
    expect(read('<p><span style="font-family: &quot;Times New Roman&quot;, serif; font-size: 12pt">x</span></p>')).toEqual([
      paragraph([text('x', { font: "'Times New Roman', serif", size: '12pt' })]),
    ]);
    expect(read("<p><span style='font-size:12.0pt;font-family:\"Calibri\",sans-serif'>x</span></p>")).toEqual([paragraph([text('x', { font: 'Calibri, sans-serif', size: '12pt' })])]);
    expect(read('<p><span style="font: italic bold 13px/1.4 Verdana, sans-serif">x</span></p>')).toEqual([
      paragraph([text('x', { bold: true, italic: true, font: 'Verdana, sans-serif', size: '13px' })]),
    ]);
    expect(read('<p><span style="font: 13px Verdana; font-family: Georgia; font-size: 20px">x</span></p>')).toEqual([paragraph([text('x', { font: 'Georgia', size: '20px' })])]);
  });

  it('reads the color, the face and the size of a font tag, and its style over them', () => {
    expect(read('<p><font color="#0000ff" face="Arial, Helvetica" size="2">x</font></p>')).toEqual([paragraph([text('x', { color: '#0000ff', font: 'Arial, Helvetica', size: '10pt' })])]);
    expect(read('<p><font color="ff0000" size="+2">x</font></p>')).toEqual([paragraph([text('x', { color: '#ff0000', size: '18pt' })])]);
    expect(read('<p><font color="red" style="color: green; font-size: 9px">x</font></p>')).toEqual([paragraph([text('x', { color: '#008000', size: '9px' })])]);
    expect(read('<p><font color="nothing" face="<x>" size="big">x</font></p>')).toEqual([paragraph([text('x')])]);
  });

  it('gives the text what the elements around it set, as a page does', () => {
    const styled: Marks = { color: '#333333', font: 'Arial, sans-serif', size: '14px' };
    expect(read('<div style="color:#333;font-family:Arial,sans-serif;font-size:14px"><p>a</p><p>b</p></div>')).toEqual([paragraph([text('a', styled)]), paragraph([text('b', styled)])]);
    expect(read('<p style="color:#333;font-family:Arial,sans-serif;font-size:14px">a <b>b</b></p>')).toEqual([paragraph([text('a ', styled), text('b', { ...styled, bold: true })])]);
    expect(read('<h2 style="color:#333;font-family:Arial,sans-serif;font-size:14px">a</h2>')).toEqual([{ kind: 'text', type: 'heading', level: 2, content: [text('a', styled)] }]);
    expect(read('<ul style="color:#333;font-family:Arial,sans-serif;font-size:14px"><li>a</li></ul>')).toEqual([paragraph([text('a', styled)], { list: 'bullet' })]);
    expect(read('<blockquote style="color:#333;font-family:Arial,sans-serif;font-size:14px">a</blockquote>')).toEqual([paragraph([text('a', styled)], { quote: true })]);
  });

  it('gives the cells of a table what the table, its parts and its rows set', () => {
    const table = read(
      '<table style="font-family: Arial; color: #111111"><thead style="font-size: 10pt"><tr><th>h</th></tr></thead><tbody><tr style="color: #222222"><td>a</td><td style="color: #333333; font-size: 9pt">b</td></tr></tbody></table>',
    )[0] as TableBlock;
    expect(runs(table.rows[0].cells[0].blocks[0])).toEqual([['h', { font: 'Arial', color: '#111111', size: '10pt' }]]);
    expect(runs(table.rows[1].cells[0].blocks[0])).toEqual([['a', { font: 'Arial', color: '#222222' }]]);
    expect(runs(table.rows[1].cells[1].blocks[0])).toEqual([['b', { font: 'Arial', color: '#333333', size: '9pt' }]]);
  });

  it('lets the innermost value win, and a value it cannot keep change nothing', () => {
    expect(read('<p style="color: red"><span style="color: blue">a</span><span style="color: inherit">b</span><span style="color: wrong">c</span></p>')).toEqual([
      paragraph([text('a', { color: '#0000ff' }), text('bc', RED)]),
    ]);
    expect(read('<p style="font-size: 12pt"><span style="font-size: 0">a</span><span style="font-size: 9999px">b</span></p>')).toEqual([paragraph([text('ab', { size: '12pt' })])]);
    expect(read('<p style="font-family: Arial"><span style="font-family: url(x)">a</span></p>')).toEqual([paragraph([text('a', { font: 'Arial' })])]);
  });

  it('ends a color at a value that means the text’s own color', () => {
    for (const value of ['windowtext', 'initial', 'revert', 'CanvasText'])
      expect(read(`<p style="color: red">a<span style="color: ${value}">b</span></p>`), value).toEqual([paragraph([text('a', RED), text('b')])]);
  });

  it('leaves a link its own color unless one is given on it or inside it', () => {
    const link = { href: 'https://example.com/' };
    expect(read('<p style="color: #333333">a <a href="https://example.com/">b</a></p>')).toEqual([paragraph([text('a ', { color: '#333333' }), text('b', { link })])]);
    expect(read('<p><a href="https://example.com/" style="color: #1155cc">b</a></p>')).toEqual([paragraph([text('b', { link, color: '#1155cc' })])]);
    expect(read('<p><a href="https://example.com/"><span style="color: #1155cc">b</span></a></p>')).toEqual([paragraph([text('b', { link, color: '#1155cc' })])]);
    // An `a` with no address the editor keeps is no link: the color around it stays.
    expect(read('<p style="color: red"><a href="javascript:alert(1)">b</a></p>')).toEqual([paragraph([text('b', RED)])]);
    // The font and the size are not a link's own: they reach its text.
    expect(read('<p style="font-family: Arial; font-size: 10pt"><a href="https://example.com/">b</a></p>')).toEqual([paragraph([text('b', { link, font: 'Arial', size: '10pt' })])]);
  });

  it('keeps no style in a code block, which holds plain text', () => {
    expect(read('<pre><span style="color: red">x</span></pre>')).toEqual([{ kind: 'text', type: 'code', content: [text('x')] }]);
  });

  it('joins neighbours that carry the same styles into one run', () => {
    expect(read('<p><span style="color:red">a</span><span style="color:#ff0000">b</span><font color="red">c</font></p>')).toEqual([paragraph([text('abc', RED)])]);
  });

  it('reads the weight and the slant of a font shorthand, and none where it names none', () => {
    expect(read('<p><b><i><span style="font: 12px Arial">x</span></i></b></p>')).toEqual([paragraph([text('x', { font: 'Arial', size: '12px' })])]);
    expect(read('<p><span style="font: 12px Arial; font-weight: bold">x</span></p>')).toEqual([paragraph([text('x', { bold: true, font: 'Arial', size: '12px' })])]);
    // A shorthand with no size is none: it changes nothing.
    expect(read('<p><b><span style="font: caption">x</span></b></p>')).toEqual([paragraph([text('x', { bold: true })])]);
  });

  it('drops the four styles when the editor keeps none, and keeps the marks', () => {
    const plain = (html: string): readonly Block[] => readDoc(readHtml(html), { textStyles: false }).blocks;
    expect(plain('<p style="color: red"><span style="background: yellow; font: italic bold 12px Arial"><font color="blue" face="Arial" size="5">x</font></span> <mark>y</mark></p>')).toEqual([
      paragraph([text('x', { bold: true, italic: true }), text(' y')]),
    ]);
    const table = plain('<table style="color: red"><tr style="font-size: 9pt"><td style="font-family: Arial">a</td></tr></table>')[0] as TableBlock;
    expect(runs(table.rows[0].cells[0].blocks[0])).toEqual([['a', {}]]);
  });

  it('carries the styles on a line break and on an image', () => {
    const block = read('<p><span style="color: red">a<br>b<img src="https://example.com/a.png" alt=""></span></p>')[0];
    expect(runs(block)).toEqual([['a', RED], ['break', RED], ['b', RED], ['image', RED]]);
  });
});

describe('what cannot get in', () => {
  const attacks = [
    '<p><span style="color: red; background: url(javascript:alert(1))">x</span></p>',
    '<p><span style="color: expression(alert(1))">x</span></p>',
    '<p><span style="font-family: Arial\'; } body { display: none } .x { font-family: \'a">x</span></p>',
    '<p><span style="font-family: &quot;&gt;&lt;script&gt;alert(1)&lt;/script&gt;">x</span></p>',
    '<p><span style="color: red&quot; onmouseover=&quot;alert(1)">x</span></p>',
    '<p><span style="font-size: 12px; position: fixed; top: 0; left: 0; width: 100%; height: 100%">x</span></p>',
    '<p><span style="background-color: red; background-image: url(https://tracker.example/p.gif)">x</span></p>',
    '<p><span style="color: var(--secret); font-size: calc(100vw); font-family: var(--f)">x</span></p>',
    '<p><font color="red&quot; onclick=&quot;alert(1)" face="a&quot; onclick=&quot;alert(1)" size="7&quot; onclick=&quot;alert(1)">x</font></p>',
    '<p><span style="color:red;;;:;color">x</span><span style="">y</span><span style=";">z</span></p>',
    '<p><span style="behavior: url(x.htc); -moz-binding: url(x.xml#x); color: blue">x</span></p>',
    '<p><span style="color: #ff0000\\3b background:url(x)">x</span></p>',
  ];

  it('writes nothing but the four properties, with values it made itself', () => {
    for (const html of attacks) {
      const out = through(html);
      expect(out, html).not.toMatch(/url\(|expression|javascript|script|onmouseover|onclick|position|binding|behavior|var\(|calc\(|display|tracker|\}|\{|\\/i);
      for (const [, style] of out.matchAll(/style="([^"]*)"/g)) {
        for (const declaration of style.split('; ')) expect(declaration, html).toMatch(/^(color|background-color|font-family|font-size): [#\w(),.%' -]+$/);
      }
      // Reading what was written gives the same again: nothing new opens on the way.
      expect(through(out), html).toBe(out);
    }
  });

  it('keeps what was sound beside what was not', () => {
    expect(through(attacks[0])).toBe('<p><span style="color: #ff0000">x</span></p>');
    expect(through(attacks[5])).toBe('<p><span style="font-size: 12px">x</span></p>');
    expect(through(attacks[6])).toBe('<p><span style="background-color: #ff0000">x</span></p>');
    expect(through(attacks[10])).toBe('<p><span style="color: #0000ff">x</span></p>');
    expect(through(attacks[8])).toBe('<p>x</p>');
  });
});

describe('writing the styles of text', () => {
  it('writes one span with the properties in a fixed order', () => {
    expect(write(paragraph([text('x', { size: '12pt', font: "'Times New Roman', serif", background: '#ffff00', color: '#ff0000' })]))).toBe(
      `<p><span style="color: #ff0000; background-color: #ffff00; font-family: 'Times New Roman', serif; font-size: 12pt">x</span></p>`,
    );
  });

  it('writes a color with an alpha as rgba(), which every reader of HTML takes', () => {
    expect(write(paragraph([text('x', { background: '#ffff0080' })]))).toBe('<p><span style="background-color: rgba(255, 255, 0, 0.5)">x</span></p>');
  });

  it('puts the span inside a link and outside the marks, and shares it between neighbours', () => {
    const link = { href: 'https://example.com/' };
    expect(write(paragraph([text('a', RED), text('b', { ...RED, bold: true }), text('c', { ...RED, bold: true, italic: true }), text('d')]))).toBe(
      '<p><span style="color: #ff0000">a<strong>b<em>c</em></strong></span>d</p>',
    );
    expect(write(paragraph([text('a', { link, ...RED }), text('b', { link })]))).toBe('<p><a href="https://example.com/"><span style="color: #ff0000">a</span>b</a></p>');
    expect(write(paragraph([text('a', RED), text('b', { color: '#0000ff' })]))).toBe('<p><span style="color: #ff0000">a</span><span style="color: #0000ff">b</span></p>');
  });

  it('writes the styles in headings, list items and table cells', () => {
    expect(write({ kind: 'text', type: 'heading', level: 1, content: [text('a', RED)] })).toBe('<h1><span style="color: #ff0000">a</span></h1>');
    expect(write(paragraph([text('a', RED)], { list: 'bullet' }))).toBe('<ul><li><span style="color: #ff0000">a</span></li></ul>');
    expect(write({ kind: 'table', rows: [{ cells: [{ blocks: [paragraph([text('a', RED)])] }] }] })).toBe('<table><tbody><tr><td><span style="color: #ff0000">a</span></td></tr></tbody></table>');
  });

  it('gives back the document it wrote', () => {
    const blocks: Block[] = [
      paragraph([text('a', { color: '#123456', background: '#ffff0080', font: "'Segoe UI', Arial, sans-serif", size: '13.5pt' }), text(' b', { bold: true, size: 'x-large' }), text('c')]),
      paragraph([text('l', { link: { href: 'https://example.com/' }, color: '#1155cc' }), text(' m', { color: '#1155cc' })], { align: 'center' }),
      paragraph([text('i', { font: 'monospace', code: true })], { list: 'number' }),
    ];
    expect(read(write(...blocks))).toEqual(blocks);
  });
});

describe('HTML as mail and pasted text carry it', () => {
  // Each: what comes in, and what the editor gives back. Reading its own output again must change nothing.
  const cases: [string, string, string][] = [
    [
      'a reply written in a desktop mail program',
      `<div class="WordSection1"><p class="MsoNormal"><span style='font-size:11.0pt;font-family:"Calibri",sans-serif;color:#1F497D'>Thanks, see below.<o:p></o:p></span></p><p class="MsoNormal"><b><span style='font-size:11.0pt;font-family:"Calibri",sans-serif;color:red'>Urgent:</span></b><span style='font-size:11.0pt;font-family:"Calibri",sans-serif;color:windowtext'> call back <span style='background:yellow;mso-highlight:yellow'>today</span>.</span></p></div>`,
      `<p><span style="color: #1f497d; font-family: Calibri, sans-serif; font-size: 11pt">Thanks, see below.</span></p>\n<p><span style="color: #ff0000; font-family: Calibri, sans-serif; font-size: 11pt"><strong>Urgent:</strong></span><span style="font-family: Calibri, sans-serif; font-size: 11pt"> call back </span><span style="background-color: #ffff00; font-family: Calibri, sans-serif; font-size: 11pt">today</span><span style="font-family: Calibri, sans-serif; font-size: 11pt">.</span></p>`,
    ],
    [
      'a message written in a web mail page',
      `<div dir="ltr"><div style="font-family:arial,helvetica,sans-serif;font-size:small;color:rgb(34,34,34)">Hello <span style="color:rgb(255,0,0)">team</span>,</div><div><font face="georgia, serif" size="4" color="#0b5394">A heading of sorts</font></div><div><span style="background-color:rgb(255,242,204)">noted</span> and <a href="https://example.com/x" style="color:rgb(17,85,204)">linked</a></div></div>`,
      `<p><span style="color: #222222; font-family: arial, helvetica, sans-serif; font-size: small">Hello </span><span style="color: #ff0000; font-family: arial, helvetica, sans-serif; font-size: small">team</span><span style="color: #222222; font-family: arial, helvetica, sans-serif; font-size: small">,</span></p>\n<p><span style="color: #0b5394; font-family: georgia, serif; font-size: 13.5pt">A heading of sorts</span></p>\n<p><span style="background-color: #fff2cc">noted</span> and <a href="https://example.com/x"><span style="color: #1155cc">linked</span></a></p>`,
    ],
    [
      'text copied from a word processor',
      `<p class=MsoNormal style='margin-bottom:0cm;line-height:normal'><span lang=EN-US style='font-size:14.0pt;font-family:"Times New Roman",serif;mso-fareast-font-family:"Times New Roman";color:#C00000;mso-ansi-language:EN-US'>Red serif</span><span lang=EN-US style='font-size:9.0pt;font-family:"Courier New";color:black;background:lime;mso-highlight:lime'> small mono</span></p>`,
      `<p><span style="color: #c00000; font-family: 'Times New Roman', serif; font-size: 14pt">Red serif</span><span style="color: #000000; background-color: #00ff00; font-family: 'Courier New'; font-size: 9pt"> small mono</span></p>`,
    ],
    [
      'a page of an older site, with font tags',
      `<center><font face="Verdana" size="5" color="navy"><b>Welcome</b></font></center><p><font size="-1" color="#666666">Updated <i>yesterday</i></font></p>`,
      `<p style="text-align: center"><span style="color: #000080; font-family: Verdana; font-size: 18pt"><strong>Welcome</strong></span></p>\n<p><span style="color: #666666; font-size: 10pt">Updated <em>yesterday</em></span></p>`,
    ],
    [
      'a newsletter that sets its text on table cells',
      `<table width="600" style="font-family: Helvetica, Arial, sans-serif; color: #444444"><tr><td style="font-size: 22px; color: #111111; background-color: #f0f0f0">Monthly news</td></tr><tr><td style="font-size: 14px">Read <a href="https://example.com/news" style="color: #d93025; text-decoration: none">the full story</a> online.</td></tr></table>`,
      `<table width="600" style="width: 600px"><tbody><tr><td bgcolor="#f0f0f0" style="background-color: #f0f0f0"><span style="color: #111111; font-family: Helvetica, Arial, sans-serif; font-size: 22px">Monthly news</span></td></tr><tr><td><span style="color: #444444; font-family: Helvetica, Arial, sans-serif; font-size: 14px">Read </span><a href="https://example.com/news"><span style="color: #d93025; font-family: Helvetica, Arial, sans-serif; font-size: 14px">the full story</span></a><span style="color: #444444; font-family: Helvetica, Arial, sans-serif; font-size: 14px"> online.</span></td></tr></tbody></table>`,
    ],
  ];

  for (const [name, html, expected] of cases) {
    it(`keeps the text styles of ${name}`, () => {
      const out = through(html);
      expect(out).toBe(expected);
      expect(through(out)).toBe(out);
    });
  }
});

describe('giving and taking the styles', () => {
  const two = doc(paragraph([text('hello world')]), paragraph([text('second', { bold: true })]));

  it('gives a style to the selection, across blocks, and keeps the other marks', () => {
    const next = setStyle(range(two, [[0], 6], [[1], 3]), 'color', '#ff0000')!;
    expect(runs(blockAt(next.doc, [0]))).toEqual([['hello ', {}], ['world', RED]]);
    expect(runs(blockAt(next.doc, [1]))).toEqual([['sec', { bold: true, color: '#ff0000' }], ['ond', { bold: true }]]);
    expect(writeHtml(next.doc)).toBe('<p>hello <span style="color: #ff0000">world</span></p>\n<p><span style="color: #ff0000"><strong>sec</strong></span><strong>ond</strong></p>');
  });

  it('replaces a value with another, and takes it off with null', () => {
    const red = setStyle(range(two, [[0], 0], [[0], 5]), 'color', '#ff0000')!;
    const blue = setStyle({ ...red, selection: range(two, [[0], 2], [[0], 8]).selection }, 'color', '#0000ff')!;
    expect(runs(blockAt(blue.doc, [0]))).toEqual([['he', RED], ['llo wo', { color: '#0000ff' }], ['rld', {}]]);
    const none = setStyle({ ...blue, selection: range(two, [[0], 0], [[0], 11]).selection }, 'color', null)!;
    expect(none.doc.blocks[0]).toEqual(two.blocks[0]);
  });

  it('does nothing where the text already has the value, or has none to take off', () => {
    const red = setStyle(range(two, [[0], 0], [[0], 5]), 'color', '#ff0000')!;
    expect(setStyle(red, 'color', '#ff0000')).toBeNull();
    expect(setStyle(range(two, [[0], 0], [[0], 5]), 'color', null)).toBeNull();
    expect(setStyle(at(two, [0], 3), 'size', null)).toBeNull();
  });

  it('keeps the four styles apart: each is given and taken on its own', () => {
    let s: EditorState = range(two, [[0], 0], [[0], 5]);
    s = setStyle(s, 'color', '#ff0000')!;
    s = setStyle(s, 'background', '#ffff00')!;
    s = setStyle(s, 'font', 'Georgia, serif')!;
    s = setStyle(s, 'size', '18pt')!;
    expect(runs(blockAt(s.doc, [0]))[0]).toEqual(['hello', { color: '#ff0000', background: '#ffff00', font: 'Georgia, serif', size: '18pt' }]);
    s = setStyle(s, 'background', null)!;
    expect(runs(blockAt(s.doc, [0]))[0]).toEqual(['hello', { color: '#ff0000', font: 'Georgia, serif', size: '18pt' }]);
  });

  it('at a caret, gives the style to what is typed next, and to nothing before it', () => {
    const typed = insertText(setStyle(at(two, [0], 5), 'color', '#ff0000')!, '!');
    expect(runs(blockAt(typed.doc, [0]))).toEqual([['hello', {}], ['!', RED], [' world', {}]]);
    // Typing on goes on in the color.
    expect(runs(blockAt(insertText(typed, '?').doc, [0]))).toEqual([['hello', {}], ['!?', RED], [' world', {}]]);
    // Taken off at a caret inside colored text, the next typed text has none.
    const inside = at(doc(paragraph([text('red', RED)])), [0], 3);
    expect(runs(blockAt(insertText(setStyle(inside, 'color', null)!, 'x').doc, [0]))).toEqual([['red', RED], ['x', {}]]);
  });

  it('carries the styles into the next paragraph at the end of a line', () => {
    const state = at(doc(paragraph([text('red', { ...RED, size: '14pt' })])), [0], 3);
    const next = insertText(splitBlock(state), 'x');
    expect(runs(blockAt(next.doc, [1]))).toEqual([['x', { ...RED, size: '14pt' }]]);
  });

  it('goes with the other marks: bold on colored text keeps the color', () => {
    const bold = toggleMark(range(doc(paragraph([text('red', RED)])), [[0], 0], [[0], 2]), 'bold')!;
    expect(runs(blockAt(bold.doc, [0]))).toEqual([['re', { ...RED, bold: true }], ['d', RED]]);
  });

  it('reaches the text of table cells', () => {
    const table: TableBlock = { kind: 'table', rows: [{ cells: [{ blocks: [paragraph([text('a')])] }, { blocks: [paragraph([text('b')])] }] }] };
    const next = setStyle(range(doc(table), [[0, 0, 0, 0], 0], [[0, 0, 1, 0], 1]), 'background', '#ffff00')!;
    expect(runs(blockAt(next.doc, [0, 0, 0, 0]))).toEqual([['a', { background: '#ffff00' }]]);
    expect(runs(blockAt(next.doc, [0, 0, 1, 0]))).toEqual([['b', { background: '#ffff00' }]]);
  });

  it('leaves a code block alone', () => {
    const code: TextBlock = { kind: 'text', type: 'code', content: [text('let x')] };
    expect(setStyle(range(doc(code), [[0], 0], [[0], 3]), 'color', '#ff0000')).toBeNull();
    expect(setStyle(at(doc(code), [0], 1), 'color', '#ff0000')).toBeNull();
    const mixed = setStyle(range(doc(paragraph([text('a')]), code), [[0], 0], [[1], 3]), 'color', '#ff0000')!;
    expect(runs(blockAt(mixed.doc, [0]))).toEqual([['a', RED]]);
    expect(mixed.doc.blocks[1]).toBe(code);
  });

  it('is taken off by clearing the formatting, with the other marks', () => {
    const styled = doc(paragraph([text('x', { bold: true, color: '#ff0000', background: '#ffff00', font: 'Arial', size: '20px', link: { href: 'https://example.com/' } })]));
    expect(runs(blockAt(clearFormat(range(styled, [[0], 0], [[0], 1])).doc, [0]))).toEqual([['x', { link: { href: 'https://example.com/' } }]]);
  });

  it('tells the value over the selection: the one all of it has, none, or several', () => {
    const mixed = doc(paragraph([text('aa', RED), text('bb', { color: '#0000ff' }), text('cc')]));
    expect(styleOfSelection(range(mixed, [[0], 0], [[0], 2]), 'color')).toBe('#ff0000');
    expect(styleOfSelection(range(mixed, [[0], 1], [[0], 3]), 'color')).toBeUndefined();
    expect(styleOfSelection(range(mixed, [[0], 4], [[0], 6]), 'color')).toBeNull();
    expect(styleOfSelection(range(mixed, [[0], 3], [[0], 5]), 'color')).toBeUndefined();
    expect(styleOfSelection(at(mixed, [0], 1), 'color')).toBe('#ff0000');
    expect(styleOfSelection(at(mixed, [0], 6), 'color')).toBeNull();
    expect(marksOfSelection(range(mixed, [[0], 0], [[0], 4]))).toEqual({});
    expect(marksOfSelection(range(mixed, [[0], 0], [[0], 2]))).toEqual(RED);
  });
});

describe('the style commands', () => {
  const one = doc(paragraph([text('hello')]));
  const all = range(one, [[0], 0], [[0], 5]);

  it('take a value as it would be written in HTML, and keep it as the document does', () => {
    expect(runs(blockAt(runCommand(all, 'textColor', 'RED')!.doc, [0]))).toEqual([['hello', RED]]);
    expect(runs(blockAt(runCommand(all, 'backColor', 'rgb(255, 255, 0)')!.doc, [0]))).toEqual([['hello', { background: '#ffff00' }]]);
    expect(runs(blockAt(runCommand(all, 'fontFamily', '"Times New Roman", serif')!.doc, [0]))).toEqual([['hello', { font: "'Times New Roman', serif" }]]);
    expect(runs(blockAt(runCommand(all, 'fontSize', '14PT')!.doc, [0]))).toEqual([['hello', { size: '14pt' }]]);
  });

  it('do nothing with a value that is none', () => {
    expect(runCommand(all, 'textColor', 'url(x)')).toBeNull();
    expect(runCommand(all, 'fontFamily', '<script>')).toBeNull();
    expect(runCommand(all, 'fontSize', '0')).toBeNull();
  });

  it('take the style off with no value, null or an empty text', () => {
    const red = runCommand(all, 'textColor', 'red')!;
    for (const value of [undefined, null, ''] as const) expect(runs(blockAt(runCommand(red, 'textColor', value)!.doc, [0]))).toEqual([['hello', {}]]);
  });

  it('tell their value and whether they can run', () => {
    const red = runCommand(all, 'textColor', 'red')!;
    expect(valueOf(red, 'textColor')).toBe('#ff0000');
    expect(valueOf(red, 'backColor')).toBeNull();
    expect(valueOf(red, 'bold')).toBeNull();
    expect(canRun(red, 'textColor')).toBe(true);
    const code = doc({ kind: 'text', type: 'code', content: [text('x')] });
    expect(canRun(at(code, [0], 0), 'fontSize')).toBe(false);
  });
});
