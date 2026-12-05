import { describe, expect, it } from 'vitest';
import { readHtml } from '../../../core/editing';
import type { Block, HeadingLevel, Inline, InlineImage, Marks, TableBlock, TableCell, TableRow, TextBlock } from './doc';
import { paragraph, text } from './doc';
import type { HtmlNode } from './html-tree';
import type { ReadOptions } from './read-html';
import { readDoc } from './read-html';

const read = (html: string, options?: ReadOptions): readonly Block[] => readDoc(readHtml(html), options).blocks;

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
const cell = (blocks: readonly Block[], extra: Partial<TableCell> = {}): TableCell => ({ ...extra, blocks });
const row = (...cells: TableCell[]): TableRow => ({ cells });

const bold: Marks = { bold: true };
const italic: Marks = { italic: true };

describe('readDoc: blocks', () => {
  it('maps paragraphs and block containers to paragraphs', () => {
    expect(read('<p>a</p><div>b</div><section>c</section><article>d</article><address>e</address>')).toEqual([
      paragraph([text('a')]), paragraph([text('b')]), paragraph([text('c')]), paragraph([text('d')]), paragraph([text('e')])
    ]);
  });

  it('flattens nested block containers', () => {
    expect(read('<div><header>a</header><main><p>b</p></main></div>')).toEqual([paragraph([text('a')]), paragraph([text('b')])]);
  });

  it('gives a paragraph per run of inline content inside a mixed container', () => {
    expect(read('<div>a<p>b</p>c</div>')).toEqual([paragraph([text('a')]), paragraph([text('b')]), paragraph([text('c')])]);
  });

  it('forms paragraphs from inline content at the top level', () => {
    expect(read('one <b>two</b><p>three</p>four')).toEqual([
      paragraph([text('one '), text('two', bold)]),
      paragraph([text('three')]),
      paragraph([text('four')])
    ]);
  });

  it('keeps an explicit empty paragraph', () => {
    expect(read('<p></p>')).toEqual([paragraph()]);
    expect(read('<p> \n </p>')).toEqual([paragraph()]);
  });

  it('drops an empty container', () => {
    expect(read('<div> </div><p>a</p>')).toEqual([paragraph([text('a')])]);
  });

  it('reads headings with their level', () => {
    expect(read('<h1>a</h1><h3>b</h3><h6>c</h6>')).toEqual([heading(1, [text('a')]), heading(3, [text('b')]), heading(6, [text('c')])]);
    expect(read('<h2></h2>')).toEqual([heading(2)]);
  });

  it('reads dt and dd as paragraphs', () => {
    expect(read('<dl><dt>term</dt><dd>definition</dd></dl>')).toEqual([paragraph([text('term')]), paragraph([text('definition')])]);
  });

  it('unwraps a figure and makes its caption a paragraph', () => {
    expect(read('<figure><img src="/a.png"><figcaption>cap</figcaption></figure>')).toEqual([
      paragraph([image('/a.png')]),
      paragraph([text('cap')])
    ]);
  });

  it('wraps a block-level image in a paragraph', () => {
    expect(read('<img src="/i.png">')).toEqual([paragraph([image('/i.png')])]);
  });

  it('gives at least one block', () => {
    expect(read('')).toEqual([paragraph()]);
    expect(read('  \n  ')).toEqual([paragraph()]);
    expect(readDoc([]).blocks).toEqual([paragraph()]);
  });
});

describe('readDoc: alignment', () => {
  it('reads text-align from style, keeping an explicit left', () => {
    expect(read('<p style="text-align: center">a</p>')).toEqual([paragraph([text('a')], { align: 'center' })]);
    expect(read('<p style="text-align:justify">a</p>')).toEqual([paragraph([text('a')], { align: 'justify' })]);
    expect(read('<p style="text-align:left">a</p>')).toEqual([paragraph([text('a')], { align: 'left' })]);
  });

  it('maps start and end to the physical sides', () => {
    expect(read('<p style="text-align:start">a</p>')).toEqual([paragraph([text('a')], { align: 'left' })]);
    expect(read('<p style="text-align:end">a</p>')).toEqual([paragraph([text('a')], { align: 'right' })]);
  });

  it('reads the align attribute on the elements HTML gave it to', () => {
    expect(read('<h2 align="RIGHT">a</h2>')).toEqual([heading(2, [text('a')], { align: 'right' })]);
    expect(read('<p align="center">a</p>')).toEqual([paragraph([text('a')], { align: 'center' })]);
    expect(read('<span align="center">a</span>')).toEqual([paragraph([text('a')])]);
    expect(read('<p align="top">a</p>')).toEqual([paragraph([text('a')])]);
  });

  it('applies a container alignment to the blocks inside unless they set their own', () => {
    expect(read('<div style="text-align:right"><p>a</p><p style="text-align:left">b</p>c</div>')).toEqual([
      paragraph([text('a')], { align: 'right' }),
      paragraph([text('b')], { align: 'left' }),
      paragraph([text('c')], { align: 'right' })
    ]);
  });

  it('centers the content of a center element', () => {
    expect(read('<center>a</center>')).toEqual([paragraph([text('a')], { align: 'center' })]);
    expect(read('<center style="text-align:right">a</center>')).toEqual([paragraph([text('a')], { align: 'right' })]);
  });

  it('reads alignment on a table cell', () => {
    expect(read('<table><tr><td align="center">a</td></tr></table>')).toEqual([
      { kind: 'table', rows: [row(cell([paragraph([text('a')], { align: 'center' })]))] }
    ]);
  });
});

describe('readDoc: marks', () => {
  it('maps every mark element', () => {
    const tags: readonly (readonly [string, Marks])[] = [
      ['strong', { bold: true }], ['b', { bold: true }],
      ['em', { italic: true }], ['i', { italic: true }], ['cite', { italic: true }], ['dfn', { italic: true }], ['var', { italic: true }],
      ['u', { underline: true }], ['ins', { underline: true }],
      ['s', { strike: true }], ['strike', { strike: true }], ['del', { strike: true }],
      ['code', { code: true }], ['kbd', { code: true }], ['samp', { code: true }], ['tt', { code: true }],
      ['sub', { sub: true }], ['sup', { sup: true }]
    ];
    for (const [tag, marks] of tags) expect(read(`<p><${tag}>x</${tag}></p>`), tag).toEqual([paragraph([text('x', marks)])]);
  });

  it('combines nested marks', () => {
    expect(read('<p><b><i>x</i></b></p>')).toEqual([paragraph([text('x', { bold: true, italic: true })])]);
  });

  it('lets sub and sup exclude each other, innermost winning', () => {
    expect(read('<p><sub><sup>x</sup></sub></p>')).toEqual([paragraph([text('x', { sup: true })])]);
    expect(read('<p><sup><span style="vertical-align:sub">x</span></sup></p>')).toEqual([paragraph([text('x', { sub: true })])]);
  });

  it('reads font-weight from style, numbers included', () => {
    expect(read('<p><span style="font-weight:700">x</span></p>')).toEqual([paragraph([text('x', bold)])]);
    expect(read('<p><span style="font-weight:600">x</span></p>')).toEqual([paragraph([text('x', bold)])]);
    expect(read('<p><span style="font-weight:bolder">x</span></p>')).toEqual([paragraph([text('x', bold)])]);
    expect(read('<p><span style="font-weight:500">x</span></p>')).toEqual([paragraph([text('x')])]);
  });

  it('lets font-weight normal defeat a b element, the Google Docs wrapper', () => {
    expect(read('<p><b style="font-weight:normal">x<span style="font-weight:bold">y</span></b></p>')).toEqual([
      paragraph([text('x'), text('y', bold)])
    ]);
  });

  it('reads font-style', () => {
    expect(read('<p><span style="font-style:italic">x</span></p>')).toEqual([paragraph([text('x', italic)])]);
    expect(read('<p><span style="font-style:oblique">x</span></p>')).toEqual([paragraph([text('x', italic)])]);
    expect(read('<p><i style="font-style:normal">x</i></p>')).toEqual([paragraph([text('x')])]);
  });

  it('reads text-decoration and text-decoration-line', () => {
    expect(read('<p><span style="text-decoration: underline line-through">x</span></p>')).toEqual([
      paragraph([text('x', { underline: true, strike: true })])
    ]);
    expect(read('<p><span style="text-decoration-line:underline">x</span></p>')).toEqual([paragraph([text('x', { underline: true })])]);
  });

  it('reads vertical-align sub and super', () => {
    expect(read('<p><span style="vertical-align:sub">x</span></p>')).toEqual([paragraph([text('x', { sub: true })])]);
    expect(read('<p><span style="vertical-align:super">x</span></p>')).toEqual([paragraph([text('x', { sup: true })])]);
  });

  it('parses style values case-insensitively and past !important', () => {
    expect(read('<p><span style="FONT-WEIGHT: BOLD">x</span></p>')).toEqual([paragraph([text('x', bold)])]);
    expect(read('<p><span style="font-weight:bold !important">x</span></p>')).toEqual([paragraph([text('x', bold)])]);
  });

  it('keeps the color, the background, the font and the size of the text, and no other style property', () => {
    expect(read('<p><span style="color:red;font-size:30px;font-family:serif;background:yellow">x</span></p>')).toEqual([
      paragraph([text('x', { color: '#ff0000', background: '#ffff00', font: 'serif', size: '30px' })])
    ]);
    expect(read('<p><span style="letter-spacing:2px;margin:4px;position:absolute;display:none;line-height:3;text-transform:uppercase">x</span></p>')).toEqual([
      paragraph([text('x')])
    ]);
  });

  it('reads through transparent elements without a mark', () => {
    for (const tag of ['span', 'font', 'small', 'big', 'abbr', 'time', 'label', 'q', 'bdi', 'bdo', 'data']) {
      expect(read(`<p><${tag}>x</${tag}></p>`), tag).toEqual([paragraph([text('x')])]);
    }
  });

  it('keeps the text of unknown and namespaced elements', () => {
    expect(read('<p><foo><bar>x</bar></foo></p>')).toEqual([paragraph([text('x')])]);
    expect(read('<p>a<o:p>b</o:p></p>')).toEqual([paragraph([text('ab')])]);
  });

  it('gives nothing for wbr', () => {
    expect(read('<p>a<wbr>b</p>')).toEqual([paragraph([text('ab')])]);
  });

  it('drops form controls whole, their text included', () => {
    expect(read('<p>a<input value="v"><button>Go</button><select><option>o</option></select><textarea>t</textarea>b</p>')).toEqual([
      paragraph([text('ab')])
    ]);
  });
});

describe('readDoc: links', () => {
  it('reads href, title and target through to the link', () => {
    expect(read('<p><a href="https://e.com/" title="T" target="_blank">x</a></p>')).toEqual([
      paragraph([text('x', { link: { href: 'https://e.com/', title: 'T', newTab: true } })])
    ]);
  });

  it('allows relative, fragment, mailto and tel addresses', () => {
    for (const href of ['/docs/a', '#top', 'mailto:a@e.com', 'tel:+1234']) {
      expect(read(`<p><a href="${href}">x</a></p>`), href).toEqual([paragraph([text('x', { link: { href } })])]);
    }
  });

  it('keeps the text but not the link of a disallowed address', () => {
    expect(read('<p><a href="javascript:alert(1)">x</a></p>')).toEqual([paragraph([text('x')])]);
    expect(read('<p><a href="JAVAscript:alert(1)">x</a></p>')).toEqual([paragraph([text('x')])]);
    expect(read('<p><a href="java\tscript:alert(1)">x</a></p>')).toEqual([paragraph([text('x')])]);
    expect(read('<p><a href="vbscript:x">x</a></p>')).toEqual([paragraph([text('x')])]);
    expect(read('<p><a href="data:text/html;base64,PHA+">x</a></p>')).toEqual([paragraph([text('x')])]);
    expect(read('<p><a>x</a></p>')).toEqual([paragraph([text('x')])]);
  });

  it('carries the link over the marks inside it', () => {
    expect(read('<p><a href="/d"><b>y</b></a></p>')).toEqual([paragraph([text('y', { bold: true, link: { href: '/d' } })])]);
  });

  it('lets the innermost of nested links win', () => {
    const nodes: HtmlNode[] = [
      { tag: 'a', attrs: { href: '/outer' }, children: ['x', { tag: 'a', attrs: { href: '/inner' }, children: ['y'] }] }
    ];
    expect(readDoc(nodes).blocks).toEqual([
      paragraph([text('x', { link: { href: '/outer' } }), text('y', { link: { href: '/inner' } })])
    ]);
  });
});

describe('readDoc: images', () => {
  it('reads src, alt and integer sizes', () => {
    expect(read('<p><img src="/i.png" alt="pic" width="120" height="80"></p>')).toEqual([
      paragraph([image('/i.png', { alt: 'pic', width: 120, height: 80 })])
    ]);
  });

  it('reads pixel sizes from style', () => {
    expect(read('<p><img src="/i.png" style="width: 24px; height:12px"></p>')).toEqual([
      paragraph([image('/i.png', { width: 24, height: 12 })])
    ]);
  });

  it('drops sizes that are not positive integers', () => {
    expect(read('<p><img src="/i.png" width="0" height="abc"></p>')).toEqual([paragraph([image('/i.png')])]);
    expect(read('<p><img src="/i.png" width="50%" style="height:1.5em"></p>')).toEqual([paragraph([image('/i.png')])]);
  });

  it('drops an image with a disallowed address', () => {
    expect(read('<p>a<img src="javascript:alert(1)">b</p>')).toEqual([paragraph([text('ab')])]);
    expect(read('<p>a<img>b</p>')).toEqual([paragraph([text('ab')])]);
  });

  it('keeps a data image only when asked to', () => {
    const data = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==';
    expect(read(`<img src="${data}">`)).toEqual([paragraph()]);
    expect(read(`<img src="${data}">`, { dataImages: true })).toEqual([paragraph([image(data)])]);
    expect(read('<img src="data:image/jpeg;base64,/9j/4AAQ+Sk=">', { dataImages: true })).toEqual([
      paragraph([image('data:image/jpeg;base64,/9j/4AAQ+Sk=')])
    ]);
  });

  it('never keeps a data URL of another kind', () => {
    expect(read('<img src="data:text/html;base64,PHNjcmlwdD4=">', { dataImages: true })).toEqual([paragraph()]);
    expect(read('<img src="data:image/svg+xml;base64,PHN2Zz4=">', { dataImages: true })).toEqual([paragraph()]);
  });

  it('keeps only what the model holds of an image', () => {
    expect(read('<p><img src="x" onerror="alert(1)" class="c" id="i"></p>')).toEqual([paragraph([image('x')])]);
  });

  it('carries the marks around an image, a link included', () => {
    expect(read('<p><a href="/d"><img src="/i.png"></a></p>')).toEqual([
      paragraph([image('/i.png', { marks: { link: { href: '/d' } } })])
    ]);
    expect(read('<p><b><img src="/i.png"></b></p>')).toEqual([paragraph([image('/i.png', { marks: bold })])]);
  });
});

describe('readDoc: whitespace', () => {
  it('collapses runs of whitespace to one space', () => {
    expect(read('<p>a \t\n b</p>')).toEqual([paragraph([text('a b')])]);
  });

  it('removes whitespace at the edges of a block', () => {
    expect(read('<p>  a  </p>')).toEqual([paragraph([text('a')])]);
  });

  it('removes whitespace around a br', () => {
    expect(read('<p>a <br> b</p>')).toEqual([paragraph([text('a'), br, text('b')])]);
  });

  it('keeps a no-break space as content', () => {
    expect(read('<p>&nbsp; a&nbsp;b</p>')).toEqual([paragraph([text('  a b')])]);
  });

  it('gives a collapsed space the marks it was written under', () => {
    expect(read('<p><b>a </b>b</p>')).toEqual([paragraph([text('a ', bold), text('b')])]);
    expect(read('<p><b>a</b> b</p>')).toEqual([paragraph([text('a', bold), text(' b')])]);
  });

  it('counts a space before an image', () => {
    expect(read('<p>a <img src="/i.png"></p>')).toEqual([paragraph([text('a '), image('/i.png')])]);
  });
});

describe('readDoc: code blocks', () => {
  it('keeps the text of a pre exactly', () => {
    expect(read('<pre>  one\n   two  </pre>')).toEqual([code('  one\n   two  ')]);
  });

  it('drops every mark and unwraps code inside pre', () => {
    expect(read('<pre><code>x<b>y</b>\nz</code></pre>')).toEqual([code('xy\nz')]);
  });

  it('turns a br inside pre into a line', () => {
    expect(read('<pre>a<br>b</pre>')).toEqual([code('a\nb')]);
  });

  it('keeps an empty pre as an empty code block', () => {
    expect(read('<pre></pre>')).toEqual([code('')]);
  });

  it('drops images and form controls inside pre', () => {
    expect(read('<pre>a<img src="/x.png"><input value="v">b</pre>')).toEqual([code('ab')]);
  });
});

describe('readDoc: lists', () => {
  it('reads bullet, numbered and menu lists', () => {
    expect(read('<ul><li>a</li><li>b</li></ul>')).toEqual([item([text('a')]), item([text('b')])]);
    expect(read('<ol><li>a</li></ol>')).toEqual([item([text('a')], { list: 'number' })]);
    expect(read('<menu><li>a</li></menu>')).toEqual([item([text('a')])]);
  });

  it('gives nested lists their depth as indent', () => {
    expect(read('<ul><li>a<ul><li>b<ul><li>c</li></ul></li></ul></li></ul>')).toEqual([
      item([text('a')]),
      item([text('b')], { indent: 1 }),
      item([text('c')], { indent: 2 })
    ]);
  });

  it('makes trailing content after a nested list a further item', () => {
    expect(read('<ul><li>a<ul><li>b</li></ul>c</li></ul>')).toEqual([
      item([text('a')]),
      item([text('b')], { indent: 1 }),
      item([text('c')])
    ]);
  });

  it('makes extra blocks inside one li further items of the same kind', () => {
    expect(read('<ol><li><p>a</p><p>b</p></li></ol>')).toEqual([
      item([text('a')], { list: 'number' }),
      item([text('b')], { list: 'number' })
    ]);
  });

  it('keeps a heading or code block as a list item', () => {
    expect(read('<ul><li><h3>t</h3></li></ul>')).toEqual([heading(3, [text('t')], { list: 'bullet' })]);
    expect(read('<ol><li><pre>x</pre></li></ol>')).toEqual([code('x', { list: 'number' })]);
  });

  it('reads an li outside a list as a bullet item', () => {
    expect(read('<li>a</li>')).toEqual([item([text('a')])]);
  });

  it('reads a list nested directly in a list one level deeper', () => {
    expect(read('<ul><li>a</li><ul><li>b</li></ul></ul>')).toEqual([item([text('a')]), item([text('b')], { indent: 1 })]);
  });

  it('keeps an empty li as an empty item', () => {
    expect(read('<ul><li></li><li>a</li></ul>')).toEqual([item([]), item([text('a')])]);
  });

  it('reads alignment on an li', () => {
    expect(read('<ul><li align="right">a</li></ul>')).toEqual([item([text('a')], { align: 'right' })]);
  });

  it('keeps the kind of a nested list of the other kind', () => {
    expect(read('<ul><li>a<ol><li>n</li></ol></li></ul>')).toEqual([
      item([text('a')]),
      item([text('n')], { list: 'number', indent: 1 })
    ]);
  });
});

describe('readDoc: quotes', () => {
  it('marks the blocks inside a blockquote', () => {
    expect(read('<blockquote><p>a</p><h2>t</h2></blockquote>')).toEqual([
      paragraph([text('a')], { quote: true }),
      heading(2, [text('t')], { quote: true })
    ]);
  });

  it('reads inline content directly in a blockquote as a quoted paragraph', () => {
    expect(read('<blockquote>a</blockquote>')).toEqual([paragraph([text('a')], { quote: true })]);
  });

  it('keeps nested quotes one level deep', () => {
    expect(read('<blockquote><blockquote><p>a</p></blockquote></blockquote>')).toEqual([paragraph([text('a')], { quote: true })]);
  });

  it('quotes rules and list items too', () => {
    expect(read('<blockquote><hr><ul><li>a</li></ul></blockquote>')).toEqual([
      { kind: 'rule', quote: true },
      item([text('a')], { quote: true })
    ]);
  });

  it('quotes a table but not the blocks inside its cells', () => {
    expect(read('<blockquote><table><tr><td>a</td></tr></table></blockquote>')).toEqual([
      { kind: 'table', quote: true, rows: [row(cell([paragraph([text('a')])]))] }
    ]);
  });
});

describe('readDoc: tables', () => {
  it('reads rows and header cells', () => {
    expect(read('<table><tr><th>h</th><td>d</td></tr></table>')).toEqual([
      { kind: 'table', rows: [row(cell([paragraph([text('h')])], { header: true }), cell([paragraph([text('d')])]))] }
    ]);
  });

  it('keeps thead, tbody, tfoot and stray rows in document order', () => {
    expect(read('<table><tfoot><tr><td>f</td></tr></tfoot><tbody><tr><td>b</td></tr></tbody></table>')).toEqual([
      { kind: 'table', rows: [row(cell([paragraph([text('f')])])), row(cell([paragraph([text('b')])]))] }
    ]);
  });

  it('keeps spans between 2 and 1000 only', () => {
    expect(read('<table><tr><td colspan="2" rowspan="1000">a</td></tr></table>')).toEqual([
      { kind: 'table', rows: [row(cell([paragraph([text('a')])], { colspan: 2, rowspan: 1000 }))] }
    ]);
    expect(read('<table><tr><td colspan="1" rowspan="0">a</td></tr></table>')).toEqual([
      { kind: 'table', rows: [row(cell([paragraph([text('a')])]))] }
    ]);
    expect(read('<table><tr><td colspan="abc" rowspan="1001">a</td></tr></table>')).toEqual([
      { kind: 'table', rows: [row(cell([paragraph([text('a')])]))] }
    ]);
  });

  it('turns a caption into a paragraph before the table', () => {
    expect(read('<table><caption>cap</caption><tr><td>a</td></tr></table>')).toEqual([
      paragraph([text('cap')]),
      { kind: 'table', rows: [row(cell([paragraph([text('a')])]))] }
    ]);
  });

  it('gives an empty cell one empty paragraph', () => {
    expect(read('<table><tr><td></td></tr></table>')).toEqual([{ kind: 'table', rows: [row(cell([paragraph()]))] }]);
  });

  it('drops a table with no rows', () => {
    expect(read('<p>a</p><table></table>')).toEqual([paragraph([text('a')])]);
    expect(read('<table></table>')).toEqual([paragraph()]);
  });

  it('keeps a table inside a cell as a table of its own', () => {
    expect(read('<table><tr><td>a<table><tr><td>b</td><td>c</td></tr></table></td></tr></table>')).toEqual([
      { kind: 'table', rows: [row(cell([paragraph([text('a')]), { kind: 'table', rows: [row(cell([paragraph([text('b')])]), cell([paragraph([text('c')])]))] }]))] }
    ]);
  });

  it('reads tables sixteen deep, and the cells of one deeper as their content', () => {
    let html = 'x';
    for (let i = 0; i < 17; i++) html = `<table><tr><td>${html}</td></tr></table>`;
    let depth = 0;
    let block: Block = read(html)[0];
    while (block.kind === 'table') {
      depth++;
      block = block.rows[0].cells[0].blocks[0];
    }
    expect([depth, block]).toEqual([16, paragraph([text('x')])]);
  });

  it('reads blocks inside a cell, lists and lines included', () => {
    expect(read('<table><tr><td><h2>t</h2><ul><li>x</li></ul></td></tr></table>')).toEqual([
      { kind: 'table', rows: [row(cell([heading(2, [text('t')]), item([text('x')])]))] }
    ]);
    expect(read('<table><tr><td><hr></td></tr></table>')).toEqual([{ kind: 'table', rows: [row(cell([{ kind: 'rule' }]))] }]);
  });
});

describe('readDoc: sanitizing', () => {
  it('drops scripts, styles and foreign content whole', () => {
    expect(read('<script>alert(1)</script><style>p{}</style><p>a</p>')).toEqual([paragraph([text('a')])]);
    expect(read('<iframe src="javascript:x">t</iframe><object>o</object><embed><p>a</p>')).toEqual([paragraph([text('a')])]);
    expect(read('<svg onload="alert(1)"><circle></circle></svg><math><mi>m</mi></math><p>a</p>')).toEqual([paragraph([text('a')])]);
    expect(read('<template><p>x</p></template><p>a</p>')).toEqual([paragraph([text('a')])]);
  });

  it('keeps an image but never its handlers', () => {
    expect(read('<img src="x" onerror="alert(1)">')).toEqual([paragraph([image('x')])]);
  });

  it('never keeps a style the model has no place for', () => {
    expect(read('<p style="background:url(javascript:alert(1))">a</p>')).toEqual([paragraph([text('a')])]);
    expect(read('<p onclick="x" onmouseover="y" data-z="1">a</p>')).toEqual([paragraph([text('a')])]);
  });
});

describe('readDoc: pasted fragments', () => {
  it('reads a Google Docs fragment', () => {
    const html =
      '<meta charset="utf-8"><b style="font-weight:normal;" id="docs-internal-guid-abc123">' +
      '<p dir="ltr" style="line-height:1.38;margin-top:0pt;margin-bottom:0pt;">' +
      '<span style="font-size:11pt;font-family:Arial,sans-serif;color:#000000;background-color:transparent;' +
      'font-weight:700;font-style:normal;font-variant:normal;text-decoration:none;vertical-align:baseline;white-space:pre-wrap;">Bold</span>' +
      '<span style="font-size:11pt;font-family:Arial,sans-serif;font-weight:400;white-space:pre-wrap;"> and plain</span></p>' +
      '<ul style="margin-top:0;margin-bottom:0;">' +
      '<li dir="ltr" style="list-style-type:disc;font-size:11pt;font-weight:400;" aria-level="1">' +
      '<p dir="ltr" style="line-height:1.38;" role="presentation"><span style="font-size:11pt;white-space:pre-wrap;">one</span></p></li>' +
      '<ul style="margin-top:0;margin-bottom:0;"><li dir="ltr" style="list-style-type:circle;" aria-level="2">' +
      '<p dir="ltr" role="presentation"><span style="white-space:pre-wrap;">deep</span></p></li></ul></ul></b>';
    const font = { font: 'Arial, sans-serif', size: '11pt' };
    expect(read(html)).toEqual([
      paragraph([text('Bold', { bold: true, color: '#000000', ...font }), text(' and plain', font)]),
      item([text('one', { size: '11pt' })]),
      item([text('deep')], { indent: 1 })
    ]);
    // An editor that keeps no text styles reads the same fragment as plain marks.
    expect(read(html, { textStyles: false })).toEqual([
      paragraph([text('Bold', bold), text(' and plain')]),
      item([text('one')]),
      item([text('deep')], { indent: 1 })
    ]);
  });

  it('reads a Word fragment', () => {
    const html =
      "<p class=MsoNormal align=center style='text-align:center;margin-bottom:.0001pt'>" +
      "<b style='mso-bidi-font-weight:normal'>Title<o:p></o:p></b></p>" +
      "<p class=MsoNormal><span style='mso-bidi-font-weight:bold'>Plain </span><i>ital</i><o:p></o:p></p>" +
      "<table class=MsoTableGrid border=1 cellspacing=0 cellpadding=0 style='border-collapse:collapse'>" +
      "<tr style='mso-yfti-irow:0'><td width=301 valign=top style='width:225.4pt;border:solid windowtext 1.0pt'>" +
      '<p class=MsoNormal>Cell<o:p></o:p></p></td></tr></table>';
    // The table's `border` gives it and its cells a border, its `cellpadding` the cells' padding; a cell's style wins.
    const frame = { borderTop: '1px solid', borderRight: '1px solid', borderBottom: '1px solid', borderLeft: '1px solid' };
    const cellBorder = { borderTop: '1pt solid', borderRight: '1pt solid', borderBottom: '1pt solid', borderLeft: '1pt solid' };
    expect(read(html)).toEqual([
      paragraph([text('Title', bold)], { align: 'center' }),
      paragraph([text('Plain '), text('ital', italic)]),
      {
        kind: 'table',
        rows: [row(cell([paragraph([text('Cell')])], { style: { width: '225.4pt', ...cellBorder, padding: '0 0 0 0' }, valign: 'top' }))],
        style: frame,
        spacing: '0',
        collapse: true
      }
    ]);
  });

  it("marks the text of a block by the block's own style, as an inline element's", () => {
    const doc = readDoc(readHtml('<p style="font-weight: 700">a <span style="font-weight: normal">b</span></p><li style="font-style: italic">c</li><table><tr><td style="text-decoration: underline">d</td></tr></table>'));
    expect(doc.blocks[0]).toEqual(paragraph([text('a ', { bold: true }), text('b')]));
    expect(doc.blocks[1]).toEqual(paragraph([text('c', { italic: true })], { list: 'bullet' }));
    expect((doc.blocks[2] as TableBlock).rows[0].cells[0].blocks[0]).toEqual(paragraph([text('d', { underline: true })]));
  });
});
