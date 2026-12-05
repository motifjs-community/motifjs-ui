import { describe, expect, it } from 'vitest';
import { readHtml } from '../../../core/editing';
import type { Block, Doc, HeadingLevel, Inline, InlineImage, Marks, RuleBlock, TableBlock, TableCell, TableRow, TextBlock } from './doc';
import { emptyDoc, paragraph, text } from './doc';
import { readDoc } from './read-html';
import { writeHtml } from './write-html';

const write = (...blocks: Block[]): string => writeHtml({ blocks });

type BlockAttrs = Partial<Omit<TextBlock, 'kind' | 'content'>>;

/** A heading block. */
const heading = (level: HeadingLevel, content: readonly Inline[] = [], attrs: BlockAttrs = {}): TextBlock =>
  ({ kind: 'text', type: 'heading', level, ...attrs, content });

/** A code block of `value`. */
const code = (value: string, attrs: BlockAttrs = {}): TextBlock =>
  ({ kind: 'text', type: 'code', ...attrs, content: value ? [text(value)] : [] });

/** A bullet list item unless `attrs` says otherwise. */
const item = (content: readonly Inline[], attrs: BlockAttrs = {}): TextBlock => paragraph(content, { list: 'bullet', ...attrs });

const image = (src: string, extra: Partial<InlineImage> = {}): InlineImage => ({ kind: 'image', src, alt: '', marks: {}, ...extra });
const br: Inline = { kind: 'break', marks: {} };
const cell = (blocks: readonly TextBlock[], extra: Partial<TableCell> = {}): TableCell => ({ ...extra, blocks });
const row = (...cells: TableCell[]): TableRow => ({ cells });
const table = (rows: TableRow[], extra: Partial<TableBlock> = {}): TableBlock => ({ kind: 'table', ...extra, rows });
const rule: RuleBlock = { kind: 'rule' };

const bold: Marks = { bold: true };

describe('writeHtml: text and marks', () => {
  it('escapes text and keeps no-break spaces as entities', () => {
    expect(write(paragraph([text('a <b> & c')]))).toBe('<p>a &lt;b&gt; &amp; c</p>');
    expect(write(paragraph([text('a b')]))).toBe('<p>a&nbsp;b</p>');
  });

  it('escapes attribute values', () => {
    expect(write(paragraph([text('x', { link: { href: '/x?a=1&b="2"' } })]))).toBe('<p><a href="/x?a=1&amp;b=&quot;2&quot;">x</a></p>');
  });

  it('nests marks in the fixed order, the link outermost', () => {
    expect(write(paragraph([text('x', { bold: true, italic: true, underline: true, strike: true, code: true, sub: true, link: { href: '/l' } })])))
      .toBe('<p><a href="/l"><strong><em><u><s><code><sub>x</sub></code></s></u></em></strong></a></p>');
  });

  it('shares open elements between neighbours', () => {
    expect(write(paragraph([text('a ', bold), text('b', { bold: true, italic: true }), text(' c', bold)])))
      .toBe('<p><strong>a <em>b</em> c</strong></p>');
  });

  it('writes title, target and rel on a link only when given', () => {
    expect(write(paragraph([text('x', { link: { href: '/l', title: 'T', newTab: true } })])))
      .toBe('<p><a href="/l" title="T" target="_blank" rel="noopener noreferrer">x</a></p>');
    expect(write(paragraph([text('x', { link: { href: '/l' } })]))).toBe('<p><a href="/l">x</a></p>');
  });

  it('closes and reopens when the link changes, and shares one when it does not', () => {
    expect(write(paragraph([text('a', { link: { href: '/1' } }), text('b', { link: { href: '/2' } })])))
      .toBe('<p><a href="/1">a</a><a href="/2">b</a></p>');
    expect(write(paragraph([text('a', { link: { href: '/l' } }), text('b', { bold: true, link: { href: '/l' } })])))
      .toBe('<p><a href="/l">a<strong>b</strong></a></p>');
  });

  it('writes breaks, marked ones inside their marks', () => {
    expect(write(paragraph([text('a'), br, text('b')]))).toBe('<p>a<br>b</p>');
    expect(write(paragraph([text('a', bold), { kind: 'break', marks: bold }, text('b', bold)]))).toBe('<p><strong>a<br>b</strong></p>');
  });

  it('writes images with their sizes, linked ones inside the a', () => {
    expect(write(paragraph([image('/i.png', { alt: 'pic', width: 10, height: 20 })])))
      .toBe('<p><img src="/i.png" alt="pic" width="10" height="20"></p>');
    expect(write(paragraph([image('/i.png', { marks: { link: { href: '/d' } } })])))
      .toBe('<p><a href="/d"><img src="/i.png" alt=""></a></p>');
  });
});

describe('writeHtml: blocks', () => {
  it('writes paragraphs and headings, empty ones too', () => {
    expect(write(paragraph([text('a')]))).toBe('<p>a</p>');
    expect(write(paragraph())).toBe('<p></p>');
    expect(write(heading(2, [text('t')]))).toBe('<h2>t</h2>');
    expect(write(heading(3))).toBe('<h3></h3>');
  });

  it('writes alignment as a style', () => {
    expect(write(paragraph([text('a')], { align: 'center' }))).toBe('<p style="text-align: center">a</p>');
    expect(write(heading(1, [text('t')], { align: 'right' }))).toBe('<h1 style="text-align: right">t</h1>');
    expect(write(code('x', { align: 'left' }))).toBe('<pre style="text-align: left"><code>x</code></pre>');
  });

  it('writes a code block escaped, its lines kept', () => {
    expect(write(code('a\nb<c>&'))).toBe('<pre><code>a\nb&lt;c&gt;&amp;</code></pre>');
    expect(write(code(''))).toBe('<pre><code></code></pre>');
  });

  it('writes rules and joins top-level blocks with one newline', () => {
    expect(write(paragraph([text('a')]), rule, paragraph([text('b')]))).toBe('<p>a</p>\n<hr>\n<p>b</p>');
  });
});

describe('writeHtml: lists', () => {
  it('groups consecutive items into one list', () => {
    expect(write(item([text('a')]), item([text('b')]), paragraph([text('c')]))).toBe('<ul><li>a</li><li>b</li></ul>\n<p>c</p>');
    expect(write(item([text('a')], { list: 'number' }))).toBe('<ol><li>a</li></ol>');
  });

  it('opens a nested list inside the previous li', () => {
    expect(write(item([text('a')]), item([text('b')], { indent: 1 }), item([text('c')])))
      .toBe('<ul><li>a<ul><li>b</li></ul></li><li>c</li></ul>');
  });

  it('clamps an indent jump to one level deeper', () => {
    expect(write(item([text('a')]), item([text('b')], { indent: 5 })))
      .toBe('<ul><li>a<ul><li>b</li></ul></li></ul>');
    expect(write(item([text('a')], { indent: 3 }))).toBe('<ul><li>a</li></ul>');
  });

  it('closes and reopens on a kind change at the same depth', () => {
    expect(write(item([text('a')]), item([text('b')], { list: 'number' }))).toBe('<ul><li>a</li></ul><ol><li>b</li></ol>');
    expect(write(item([text('a')]), item([text('n')], { list: 'number', indent: 1 }), item([text('m')], { list: 'number', indent: 1 })))
      .toBe('<ul><li>a<ol><li>n</li><li>m</li></ol></li></ul>');
  });

  it('closes several levels at once', () => {
    expect(write(item([text('a')]), item([text('b')], { indent: 1 }), item([text('c')], { indent: 2 }), item([text('d')])))
      .toBe('<ul><li>a<ul><li>b<ul><li>c</li></ul></li></ul></li><li>d</li></ul>');
  });

  it('writes item alignment on the li', () => {
    expect(write(item([text('a')], { align: 'right' }))).toBe('<ul><li style="text-align: right">a</li></ul>');
    expect(write(heading(2, [text('t')], { list: 'bullet', align: 'center' })))
      .toBe('<ul><li style="text-align: center"><h2>t</h2></li></ul>');
  });

  it('writes heading, code and empty items', () => {
    expect(write(heading(2, [text('t')], { list: 'bullet' }))).toBe('<ul><li><h2>t</h2></li></ul>');
    expect(write(code('x', { list: 'number' }))).toBe('<ol><li><pre><code>x</code></pre></li></ol>');
    expect(write(item([]))).toBe('<ul><li></li></ul>');
  });
});

describe('writeHtml: quotes', () => {
  it('puts consecutive quoted blocks into one blockquote', () => {
    expect(write(paragraph([text('a')], { quote: true }), paragraph([text('b')], { quote: true })))
      .toBe('<blockquote><p>a</p><p>b</p></blockquote>');
  });

  it('holds lists, rules and tables inside the quote', () => {
    expect(write(
      paragraph([text('a')], { quote: true }),
      item([text('b')], { quote: true }),
      { kind: 'rule', quote: true },
      table([row(cell([paragraph([text('c')])]))], { quote: true })
    )).toBe('<blockquote><p>a</p><ul><li>b</li></ul><hr><table><tbody><tr><td>c</td></tr></tbody></table></blockquote>');
  });

  it('ends the quote where the quoted run ends', () => {
    expect(write(paragraph([text('a')], { quote: true }), paragraph([text('b')])))
      .toBe('<blockquote><p>a</p></blockquote>\n<p>b</p>');
  });
});

describe('writeHtml: tables', () => {
  it('writes a thead only when the first row is all header cells', () => {
    expect(write(table([
      row(cell([paragraph([text('h1')])], { header: true }), cell([paragraph([text('h2')])], { header: true })),
      row(cell([paragraph([text('a')])]), cell([paragraph([text('b')])]))
    ]))).toBe('<table><thead><tr><th>h1</th><th>h2</th></tr></thead><tbody><tr><td>a</td><td>b</td></tr></tbody></table>');
    expect(write(table([row(cell([paragraph([text('h')])], { header: true }), cell([paragraph([text('a')])]))])))
      .toBe('<table><tbody><tr><th>h</th><td>a</td></tr></tbody></table>');
    expect(write(table([row(cell([paragraph([text('h')])], { header: true }))])))
      .toBe('<table><thead><tr><th>h</th></tr></thead></table>');
  });

  it('writes spans only past one', () => {
    expect(write(table([row(cell([paragraph([text('a')])], { colspan: 2, rowspan: 3 }), cell([paragraph([text('b')])], { colspan: 1 }))])))
      .toBe('<table><tbody><tr><td colspan="2" rowspan="3">a</td><td>b</td></tr></tbody></table>');
  });

  it('writes a plain one-paragraph cell inline and anything else in full', () => {
    expect(write(table([row(cell([paragraph([text('a', bold)])]))])))
      .toBe('<table><tbody><tr><td><strong>a</strong></td></tr></tbody></table>');
    expect(write(table([row(cell([paragraph([text('a')], { align: 'right' })]))])))
      .toBe('<table><tbody><tr><td><p style="text-align: right">a</p></td></tr></tbody></table>');
    expect(write(table([row(cell([heading(2, [text('t')]), paragraph([text('p')])]))])))
      .toBe('<table><tbody><tr><td><h2>t</h2><p>p</p></td></tr></tbody></table>');
    expect(write(table([row(cell([item([text('a')]), item([text('b')])]))])))
      .toBe('<table><tbody><tr><td><ul><li>a</li><li>b</li></ul></td></tr></tbody></table>');
    expect(write(table([row(cell([paragraph()]))]))).toBe('<table><tbody><tr><td></td></tr></tbody></table>');
  });
});

describe('writeHtml: round trips', () => {
  /** Reading what was written gives the document back. */
  const trip = (doc: Doc): void => {
    expect(readDoc(readHtml(writeHtml(doc)), { dataImages: true })).toEqual(doc);
  };

  it('round-trips the empty document', () => {
    trip(emptyDoc());
  });

  it('round-trips marked and linked text', () => {
    trip({ blocks: [
      paragraph([text('plain '), text('bold', bold), text(' tail')]),
      paragraph([text('a', { link: { href: 'https://e.com/x', title: 'T', newTab: true } }), text(' b')]),
      paragraph([text('x', { sub: true }), text('y', { sup: true }), text('z', { code: true, strike: true, underline: true })]),
      paragraph([text('a'), br, text('b', bold)]),
      paragraph([text('a b'), text(' ', bold), text('c')]),
      paragraph()
    ] });
  });

  it('round-trips headings and code blocks', () => {
    trip({ blocks: [
      heading(1, [text('one')]),
      heading(4, [text('four')], { align: 'left' }),
      heading(6, [text('six')], { align: 'center' }),
      code('line one\n  <two> & three'),
      code('x', { align: 'right' }),
      code('')
    ] });
  });

  it('round-trips nested lists', () => {
    trip({ blocks: [
      item([text('a')]),
      item([text('b')], { indent: 1 }),
      item([text('c')], { list: 'number', indent: 1 }),
      item([text('d')], { list: 'number', indent: 2 }),
      item([text('e')]),
      heading(2, [text('t')], { list: 'bullet' }),
      code('k', { list: 'bullet' }),
      item([]),
      item([text('f')], { align: 'justify' })
    ] });
  });

  it('round-trips quotes holding lists, rules and tables', () => {
    trip({ blocks: [
      paragraph([text('q')], { quote: true }),
      item([text('qi')], { quote: true }),
      item([text('qn')], { quote: true, list: 'number', indent: 1 }),
      { kind: 'rule', quote: true },
      table([row(cell([paragraph([text('qc')])]))], { quote: true }),
      paragraph([text('after')])
    ] });
  });

  it('round-trips tables with headers, spans and block cells', () => {
    trip({ blocks: [
      table([
        row(cell([paragraph([text('h1')])], { header: true }), cell([paragraph([text('h2')])], { header: true, colspan: 2 })),
        row(cell([paragraph([text('a', bold)])], { rowspan: 3 }), cell([heading(3, [text('t')]), item([text('x')]), item([text('y')], { indent: 1 })]), cell([paragraph()])),
        row(cell([paragraph([text('b')], { align: 'center' })]), cell([paragraph([text('q')], { quote: true })], { header: true }))
      ])
    ] });
  });

  it('round-trips images, data images included', () => {
    trip({ blocks: [
      paragraph([image('/i.png', { alt: 'a"b', width: 10, height: 20 }), text(' x')]),
      paragraph([image('data:image/png;base64,iVBORw0KGgo=')]),
      paragraph([image('/l.png', { marks: { link: { href: '/d' } } })])
    ] });
  });

  it('round-trips a document holding everything', () => {
    trip({ blocks: [
      heading(1, [text('Title')]),
      paragraph([text('Intro with '), text('bold', bold), text(' and '), text('code', { code: true }), text('.')]),
      item([text('first')]),
      item([text('deep', { italic: true })], { indent: 1 }),
      rule,
      paragraph([text('quoted')], { quote: true, align: 'right' }),
      table([row(cell([paragraph([text('h')])], { header: true })), row(cell([paragraph([text('d')])]))]),
      code('const a = 1;\nif (a < 2) { run(); }'),
      paragraph([text('end '), text('line', { underline: true })])
    ] });
  });
});

describe('writeHtml: stability over read and write', () => {
  /** Writing what was read, then reading and writing again, gives the same string. */
  const stable = (html: string): string => {
    const once = writeHtml(readDoc(readHtml(html), { dataImages: true }));
    expect(writeHtml(readDoc(readHtml(once), { dataImages: true }))).toBe(once);
    return once;
  };

  it('is stable over simple content', () => {
    expect(stable('<div>a<p>b</p>c</div>')).toBe('<p>a</p>\n<p>b</p>\n<p>c</p>');
    expect(stable('<p>  a   b </p><p align=center>c</p>')).toBe('<p>a b</p>\n<p style="text-align: center">c</p>');
    expect(stable('a<br>b')).toBe('<p>a<br>b</p>');
    expect(stable('<h1 align=center>t</h1>')).toBe('<h1 style="text-align: center">t</h1>');
    expect(stable('<li>stray</li>')).toBe('<ul><li>stray</li></ul>');
    expect(stable('<pre>  code\n  lines</pre>')).toBe('<pre><code>  code\n  lines</code></pre>');
  });

  it('is stable over lists, quotes and tables', () => {
    expect(stable('<ul><li>a<ul><li>b</li></ul>c</li></ul>')).toBe('<ul><li>a<ul><li>b</li></ul></li><li>c</li></ul>');
    expect(stable('<blockquote><blockquote><p>a</p></blockquote><ul><li>x</li></ul></blockquote>'))
      .toBe('<blockquote><p>a</p><ul><li>x</li></ul></blockquote>');
    expect(stable('<table><caption>c</caption><tfoot><tr><td>f</td></tr></tfoot><tbody><tr><th>h</th><td colspan="3">d</td></tr></tbody></table>'))
      .toBe('<p>c</p>\n<table><tbody><tr><td>f</td></tr><tr><th>h</th><td colspan="3">d</td></tr></tbody></table>');
  });

  it('is stable over styled fragments and images', () => {
    expect(stable('<p><b style="font-weight:normal">x</b> <font color=red>y</font></p>')).toBe('<p>x <span style="color: #ff0000">y</span></p>');
    expect(stable('<img src="/i.png" style="width:24px">')).toBe('<p><img src="/i.png" alt="" width="24"></p>');
  });

  it('is stable over a Google Docs fragment', () => {
    const html =
      '<b style="font-weight:normal;" id="docs-internal-guid-abc123">' +
      '<p dir="ltr"><span style="font-weight:700;">Bold</span><span style="font-weight:400;"> and plain</span></p>' +
      '<ul><li dir="ltr" aria-level="1"><p role="presentation"><span>one</span></p></li>' +
      '<ul><li dir="ltr" aria-level="2"><p role="presentation"><span>deep</span></p></li></ul></ul></b>';
    expect(stable(html)).toBe('<p><strong>Bold</strong> and plain</p>\n<ul><li>one<ul><li>deep</li></ul></li></ul>');
  });

  it('is stable over a Word fragment', () => {
    const html =
      "<p class=MsoNormal align=center style='text-align:center'><b>Title<o:p></o:p></b></p>" +
      "<p class=MsoNormal><span style='mso-bidi-font-weight:bold'>Plain </span><i>ital</i></p>" +
      "<table class=MsoTableGrid border=1><tr><td width=301 valign=top><p class=MsoNormal>Cell</p></td></tr></table>";
    expect(stable(html)).toBe(
      '<p style="text-align: center"><strong>Title</strong></p>\n<p>Plain <em>ital</em></p>\n' +
        '<table style="border: 1px solid"><tbody><tr><td width="301" valign="top" style="width: 301px; border: 1px solid; vertical-align: top">Cell</td></tr></tbody></table>'
    );
  });

  it('writes the spaces HTML would collapse as no-break spaces, so typed spaces show', () => {
    expect(write(paragraph([text(' a  b ')]))).toBe('<p>&nbsp;a &nbsp;b&nbsp;</p>');
    expect(write(paragraph([text('a '), { kind: 'break', marks: {} }, text(' b')]))).toBe('<p>a&nbsp;<br>&nbsp;b</p>');
    expect(write(paragraph([text('a ', { bold: true }), text(' b')]))).toBe('<p><strong>a </strong>&nbsp;b</p>');
    expect(write(paragraph([text('a b')]))).toBe('<p>a b</p>');
    expect(writeHtml(readDoc(readHtml(write(paragraph([text('a   b')])))))).toBe('<p>a &nbsp;&nbsp;b</p>');
  });
});
