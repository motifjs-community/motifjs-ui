import{ir as e,n as t,or as n,rr as r}from"./next-id-sH4ItmBr.js";import{i,n as a,o,r as s,t as c}from"./docs-CYW29hXN.js";import{t as l}from"./sources-BXVvOiIY.js";import{t as u}from"./Markdown-IDvQXhhA.js";import{t as d}from"./Stack-DFIlUcWi.js";var f=`## Release notes

The grid now **remembers** each user's columns, and the *filter row* keeps its values.

- Faster scrolling on large sources
- New \`selectAll()\` method
  - also from the keyboard: Ctrl+A
- [x] Tested in every design language
- [ ] Documented in the migration guide

> Upgrading needs no code changes.

| Version | Date | Status |
|:--------|:----:|-------:|
| 1.4 | May | released |
| 1.5 | June | beta |

Read more at https://motifjs.com.`;function p(){return r(u,{text:f,runover:{},childs:[]})}var m=/\b(?:const|let|function|return|if|else|import|from|export|new|await|async)\b/g,h={open:e=>[`ts`,`js`,`tsx`].includes(e)?{line(e){let t=[],n=0;for(let r of e.matchAll(m))r.index>n&&t.push({text:e.slice(n,r.index)}),t.push({text:r[0],color:`var(--mx-color-accent-fg)`}),n=r.index+r[0].length;return n<e.length&&t.push({text:e.slice(n)}),t}}:null},g=`\`\`\`ts
import { Markdown } from '@motifx-community/ui';

export function answer(text: string) {
  const view = new Markdown({ text });
  return view;
}
\`\`\``;function _(){return r(u,{text:g,highlighter:h,runover:{},childs:[]})}var v=`Sure. A **debounced** search waits until typing pauses:

\`\`\`ts
let timer: number | undefined;
input.oninput = () => {
  clearTimeout(timer);
  timer = setTimeout(() => search(input.value), 300);
};
\`\`\`

| Delay | Feels |
|------:|:------|
| 100 ms | instant, many requests |
| 300 ms | the usual choice |

1. Keep the delay short.
2. Cancel the request a newer one replaces.

See [MDN on setTimeout](https://developer.mozilla.org/docs/Web/API/setTimeout) for details.`;function y(){let e=n({busy:!1}),i,a,o=0,s=()=>{clearInterval(a),a=void 0,e.busy=!1},c=()=>{s(),i.clear(),o=0,e.busy=!0,a=setInterval(()=>{let e=v.slice(o,o+1+Math.floor(Math.random()*6));o+=e.length,i.append(e),o>=v.length&&(i.end(),s())},40)};return r(d,{gap:`md`,ref:e=>e.motif.setDisposable(s),runover:{},childs:[r(d,{orientation:`horizontal`,gap:`sm`,runover:{},childs:[r(t,{text:()=>e.busy?`Streaming…`:`Stream the answer`,enabled:()=>!e.busy,runover:{initializeComponent:e=>{e.motif.on(`click`,c)}},childs:[]}),r(t,{text:`Stop`,variant:`outline`,enabled:()=>e.busy,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>{s(),i.end()})}},childs:[]})]}),r(u,{ref:e=>i=e,runover:{},childs:[]})]})}var b=l(Object.assign({"./examples/Basic.tsx":`import { Markdown } from '@motifx-community/ui';\r
\r
const TEXT = \`## Release notes\r
\r
The grid now **remembers** each user's columns, and the *filter row* keeps its values.\r
\r
- Faster scrolling on large sources\r
- New \\\`selectAll()\\\` method\r
  - also from the keyboard: Ctrl+A\r
- [x] Tested in every design language\r
- [ ] Documented in the migration guide\r
\r
> Upgrading needs no code changes.\r
\r
| Version | Date | Status |\r
|:--------|:----:|-------:|\r
| 1.4 | May | released |\r
| 1.5 | June | beta |\r
\r
Read more at https://motifjs.com.\`;\r
\r
/** Markdown given at once: headings, lists, tasks, a quote, a table and a bare address. */\r
export default function Basic() {\r
  return <Markdown text={TEXT} />;\r
}\r
`,"./examples/Highlighting.tsx":`import { Markdown, type CodeHighlighter, type CodeRun } from '@motifx-community/ui';\r
\r
const KEYWORDS = /\\b(?:const|let|function|return|if|else|import|from|export|new|await|async)\\b/g;\r
\r
/** A small highlighter through the door: keywords in the accent colour. Any highlighter fits the same way. */\r
const keywords: CodeHighlighter = {\r
  open: (language) =>\r
    ['ts', 'js', 'tsx'].includes(language)\r
      ? {\r
          line(text) {\r
            const runs: CodeRun[] = [];\r
            let at = 0;\r
            for (const m of text.matchAll(KEYWORDS)) {\r
              if (m.index > at) runs.push({ text: text.slice(at, m.index) });\r
              runs.push({ text: m[0], color: 'var(--mx-color-accent-fg)' });\r
              at = m.index + m[0].length;\r
            }\r
            if (at < text.length) runs.push({ text: text.slice(at) });\r
            return runs;\r
          }\r
        }\r
      : null\r
};\r
\r
const TEXT = \`\\\`\\\`\\\`ts\r
import { Markdown } from '@motifx-community/ui';\r
\r
export function answer(text: string) {\r
  const view = new Markdown({ text });\r
  return view;\r
}\r
\\\`\\\`\\\`\`;\r
\r
/** Each line takes its colours when it ends; the copy button copies the code as written. */\r
export default function Highlighting() {\r
  return <Markdown text={TEXT} highlighter={keywords} />;\r
}\r
`,"./examples/Streaming.tsx":`import { reactive, type ComponentBase } from '@motifx/core';\r
import { Button, Markdown, Stack } from '@motifx-community/ui';\r
\r
const ANSWER = \`Sure. A **debounced** search waits until typing pauses:\r
\r
\\\`\\\`\\\`ts\r
let timer: number | undefined;\r
input.oninput = () => {\r
  clearTimeout(timer);\r
  timer = setTimeout(() => search(input.value), 300);\r
};\r
\\\`\\\`\\\`\r
\r
| Delay | Feels |\r
|------:|:------|\r
| 100 ms | instant, many requests |\r
| 300 ms | the usual choice |\r
\r
1. Keep the delay short.\r
2. Cancel the request a newer one replaces.\r
\r
See [MDN on setTimeout](https://developer.mozilla.org/docs/Web/API/setTimeout) for details.\`;\r
\r
/**\r
 * An answer that arrives a few characters at a time, as a model streams it. Every piece shows the moment it comes;\r
 * a mark not understood yet (\\\`**\\\`, \\\`|\\\`, a fence) shows as text until it is, then takes its form.\r
 */\r
export default function Streaming() {\r
  const s = reactive({ busy: false });\r
  let view!: Markdown;\r
  let timer: ReturnType<typeof setInterval> | undefined;\r
  let at = 0;\r
\r
  const stop = () => {\r
    clearInterval(timer);\r
    timer = undefined;\r
    s.busy = false;\r
  };\r
  const start = () => {\r
    stop();\r
    view.clear();\r
    at = 0;\r
    s.busy = true;\r
    timer = setInterval(() => {\r
      const piece = ANSWER.slice(at, at + 1 + Math.floor(Math.random() * 6));\r
      at += piece.length;\r
      view.append(piece);\r
      if (at >= ANSWER.length) {\r
        view.end();\r
        stop();\r
      }\r
    }, 40);\r
  };\r
\r
  return (\r
    <Stack gap="md" ref={(c: ComponentBase) => c.motif.setDisposable(stop)}>\r
      <Stack orientation="horizontal" gap="sm">\r
        <Button text={() => (s.busy ? 'Streaming…' : 'Stream the answer')} enabled={() => !s.busy} onclick={start} />\r
        <Button\r
          text="Stop"\r
          variant="outline"\r
          enabled={() => s.busy}\r
          onclick={() => {\r
            stop();\r
            view.end();\r
          }}\r
        />\r
      </Stack>\r
      <Markdown ref={(m: Markdown) => (view = m)} />\r
    </Stack>\r
  );\r
}\r
`})),x=[[`Headings`,"`#` to `######` and a space. A heading underlined with `===` or `---` is not supported: it would turn a finished paragraph into a heading."],[`Emphasis`,"`*em*`, `**strong**`, `***both***`, `~~deleted~~`, with CommonMark’s rules for where a run can open and close. `snake_case` stays text."],[`Code`,"Inline `` `code` ``, and fenced blocks with ```` ``` ```` or `~~~` and a language."],[`Lists`,"Bullet (`-`, `*`, `+`) and ordered (`1.`, `1)`) lists, nested by indentation, with task items `- [ ]` and `- [x]`."],[`Quotes`,"`>`, with any block inside, nested quotes included."],[`Tables`,"Lines starting with `|`, a delimiter line with `:` for the alignment, and `\\|` for a pipe in a cell."],[`Links`,'`[text](address "title")`, and bare addresses that start with `https://`, `http://` or `www.`.'],[`Images`,"`![alt](address)`: shown only when `images` is on (see Links and images)."],[`Footnotes`,"`[^label]` refers to a note written as `[^label]: text` at a line’s start; lines indented under it go on in it. References are numbered by the order they first appear."],[`Math, diagrams`,"`$…$`, `$$…$$` and ```` ```math ````, and fenced blocks in a diagram language, with a door (see Footnotes, math and diagrams). Without one, `$` is text and a diagram stays code."],[`Other`,"Horizontal rules (`---`, `***`, `___`), hard line breaks (two spaces or `\\` at the end of a line), escapes and entities (`&amp;`, `&#39;`). HTML is shown as text."]],S=[[`text`,"`Bind<string>`","`''`",`The markdown. A new value that goes on from the last one adds only what is new; any other value is a new text.`],[`streaming`,"`Bind<boolean>`","`false`","While `true`, `text` is still arriving. When it turns `false`, the text ends. Without it, a given text ends at once."],[`highlighter`,"`Bind<CodeHighlighter | null>`",`None`,`The door for any highlighter. Code stays plain without one.`],[`mathRenderer`,"`Bind<MathRenderer | null>`",`None`,"The door for math: draws TeX once it is complete. Without one, `$` is text."],[`diagramRenderer`,"`Bind<DiagramRenderer | null>`",`None`,`The door for diagrams: draws a fenced block in a language it draws once its code is complete.`],[`images`,"`Bind<boolean>`","`false`",`Shows images. While off, an image is a link to its address.`],[`allowImage`,"`Bind<((src: string) => boolean) | null>`",`Every safe address`,"With `images`, decides which addresses are shown. The others stay text."],[`linkTarget`,"`Bind<string>`","`'_blank'`","Where links open. `rel=\"noopener noreferrer\"` comes with a target. Use `''` for the same tab."],[`copyButton`,"`Bind<boolean>`","`true`",`Shows a copy button on code blocks.`],[`codeLines`,"`Bind<number>`","`0`","A code block longer than this many lines shows that many, folded, and a button under it shows them all and folds them again. `0` shows every line."],[`onLinkClick`,"`(e: MarkdownLinkClickEventArgs) => void`",``,"A link was clicked. `e.href`, `e.event`. Set `e.cancel` to handle it yourself."],[`visible`,`see Control`,``,`Properties shared by all controls.`]],C=[[`every prop above`,`read/write`,`Accepts a value or a function, the same as the prop. A changed setting reaches what is drawn after it.`],[`isEnded`,`read-only`,"`true` once the text is complete."],[`isDrawing`,`read-only`,"`true` while a very long text given at once is still drawn, a piece a frame."]],w=[[`append(delta)`,"Adds `delta`. What it completes takes its form, and the rest is on screen as text at once."],[`end()`,`The text is complete. What waits at the end is decided as at the end of a line. Nothing drawn is drawn again.`],[`clear()`,`Removes everything, to start a new text.`],[`blockAt(index)`,"The block drawn for the character at `index` of the text: a paragraph, heading, code block, rule, table row or footnote. `null` before the first block, or past what is written. A search uses it to show where it found a text."]],T=[[`MathRenderer.render(tex, display)`,"Draws `tex`, a block of its own when `display` (`$$…$$`, ```` ```math ````), in the line otherwise. Return an element, which is placed as it is, or `null` to keep the TeX as written."],[`DiagramRenderer.draws(language)`,"Whether it draws code fenced as `language` (`mermaid`)."],[`DiagramRenderer.render(code, language)`,"Draws the code once it is complete. Return an element, a promise of one, or `null` to keep the code."]],E=[[`CodeHighlighter.open(language)`,"Called when a code block starts, with the first word of its fence (`''` for none). Return a `CodeColorer`, or `null` to keep the block plain."],[`CodeColorer.line(text)`,"Called once for each line as it ends. Return runs `{ text, className?, color? }`. Their texts joined must be the line exactly, or the line stays plain."],[`CodeColorer.close()`,`Optional. The block ended.`]],D=[[`Structure`,`Real headings, lists, quotes, tables and links, so screen readers navigate them as usual.`],[`Task items`,"The box has the role `img` and a name in the kit language: “Done” or “Not done”."],[`Copy button`,`A button named “Copy”, which says “Copied” for a moment after copying.`],[`Long code`,"The button under a folded block says how many lines it shows (“Show all 40 lines”) and has `aria-expanded`. Folded, every line is still in the block: it is copied, and found by the browser’s find."],[`Footnotes`,`A reference is a link named “Footnote 1”; it moves the focus to its note, and the note’s first link, “Back to reference 1”, moves it back. The page’s address does not change.`],[`Motion`,`Nothing moves. Text appears where it belongs.`]],O=[[`markdownCopy, markdownCopied`,`The copy button and what it says after copying.`],[`markdownTaskDone, markdownTaskOpen`,`The names of the task boxes.`],[`markdownFootnote, markdownFootnoteBack`,`The names of a footnote’s reference and of the link back to it.`],[`markdownShowLines, markdownShowFewer`,`The button under a folded code block, and what it says once the block is open.`]],k=[[`.mx-markdown`,`The component.`],[`.mx-markdown__paragraph, .mx-markdown__h1 … __h6`,`Paragraphs and headings.`],[`.mx-markdown__strong, __em, __del, __code, __link, __break`,`Inline elements.`],[`.mx-markdown__list, __item, __task`,"Lists, their items (`data-task` on task items) and task boxes (`data-done`)."],[`.mx-markdown__quote, __rule`,`Quotes and horizontal rules.`],[`.mx-markdown__block, __code-header, __language, __copy, __pre, __code-text`,"A code block, its header, language, copy button, and code (`data-language`)."],[`.mx-markdown__code-more`,"The button under a long code block; the block has `data-folded` while folded, and `--_code-lines` says how many lines it shows."],[`.mx-markdown__table, __head, __body, __row, __cell`,"Tables. Cells carry `data-align` (`start`, `center`, `end`)."],[`.mx-markdown__image, __img`,`An image and its alternative text.`],[`.mx-markdown__footnote-ref, __footnote-link, __footnotes, __footnote, __footnote-back`,`A footnote’s reference, the list of notes, a note and its link back.`],[`.mx-markdown__math, __math-block, __math-text`,"Math in a line and in a block, and its TeX until it is drawn; `data-drawn` once the door drew it. A code block drawn by a door has `data-drawn` (`math`, `diagram`)."]],A=[[`markdown.flow-gap, markdown.item-gap`,`The space between blocks, and between list items.`],[`markdown.h1 … markdown.h6, markdown.paragraph, markdown.strong, markdown.link`,"Units: the type of headings, paragraphs, strong text and links (`hover`)."],[`markdown.inline-code, markdown.quote, markdown.list, markdown.task, markdown.rule`,"Units: inline code, the quote bar, the list indent, the task box (`done`) and rules."],[`markdown.code-block, markdown.code-header, markdown.code-language, markdown.code-text`,"Units: a code block’s frame, header, language and code. Use `white-space` on `code-text` to decide whether long lines wrap."],[`markdown.table, markdown.cell, markdown.image`,"Units: the table frame, cells (`head`) and images."],[`markdown.footnote-ref, markdown.footnotes, markdown.footnote, markdown.footnote-back`,"Units: a reference’s number, the list of notes, a note (`focus`) and its link back."],[`markdown.math-block, markdown.math-text`,"Units: display math, and TeX not drawn yet. `code-block` has `drawn` for math drawn in its place."],[`markdown.copy, markdown.code-more (places)`,`The variant, tone and size of the copy button and of the button under a long code block.`]];function j(){return e({initializeComponent:e=>{{let t=r(`p`,{initializeComponent:e=>{e.class.add(`lead`);let t=r(s,{text:`Shows markdown, either all at once or as it arrives from a model. Each character appears the moment it is written. A mark whose meaning is not known yet shows as text until it is, then its element is made and the text continues inside it. Nothing that has been drawn is drawn again, while the text grows or when it ends.`,runover:{},childs:[]});e.controls.add(t)}},1);e.controls.add(t);let n=r(i,{anchor:`import`,title:`Import`,runover:{},childs:[r(o,{code:`
import { Markdown } from '@motifx-community/ui';
`,runover:{},childs:[]})]});e.controls.add(n);let l=r(i,{anchor:`usage`,title:`Usage`,runover:{},childs:[r(a,{files:b(`Basic.tsx`),runover:{},childs:[r(p,{runover:{},childs:[]})]}),r(o,{code:`
const view = new Markdown({ text: '# Hello\\n\\nSome **markdown**.' });
`,runover:{},childs:[]})]});e.controls.add(l);let u=r(i,{anchor:`streaming`,title:`Streaming`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"Call `append` with each piece as it comes, and `end` when the answer is complete. In JSX, bind `text` to the growing answer and `streaming` to whether it is still coming. Each new value adds only what is new.",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{files:b(`Streaming.tsx`),runover:{},childs:[r(y,{runover:{},childs:[]})]}),r(o,{code:`
<Markdown text={() => this.answer.text} streaming={() => this.answer.busy} />

const view = new Markdown();
for await (const delta of stream) view.append(delta);
view.end();
`,runover:{},childs:[]}),r(`p`,{initializeComponent:e=>{let t=r(s,{text:"Nothing waits to be shown. `**` appears as text until the next character says whether it opens bold text. `#` at the start of a line becomes a heading at the space that follows it. A line starting with `|` becomes a table when the delimiter line under it is complete. Once an element is made, it stays: unclosed bold text at the end of a paragraph stays bold.",runover:{},childs:[]});e.controls.add(t)}},1)]});e.controls.add(u);let d=r(i,{anchor:`supported`,title:`What is supported`,runover:{},childs:[r(c,{head:[`Element`,`Details`],rows:x,runover:{},childs:[]})]});e.controls.add(d);let f=r(i,{anchor:`code`,title:`Code blocks and highlighting`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"A code block shows its language and a copy button. Any highlighter can colour it through `highlighter`. Each line takes its colours when it ends, and lines that are already drawn are never coloured again. A highlighter that loads later colours the blocks that start after it is ready.",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{files:b(`Highlighting.tsx`),runover:{},childs:[r(_,{runover:{},childs:[]})]}),r(c,{head:[`Member`,`Description`],rows:E,runover:{},childs:[]})]});e.controls.add(f);let m=r(i,{anchor:`long`,title:`Long code and long texts`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"With `codeLines`, a code block longer than that many lines shows its first ones, fading out, and a button under it shows them all, then folds them again. A block streaming in folds once it grows past the limit, and its button counts the lines as they come. Every line stays in the block: the copy button copies them all.",runover:{},childs:[]});e.controls.add(t)}},1),r(o,{code:`
<Markdown text={() => this.answer.text} streaming={() => this.answer.busy} codeLines={20} />
`,runover:{},childs:[]}),r(`p`,{initializeComponent:e=>{let t=r(s,{text:"A very long text given at once, a saved answer of a model, is drawn from its start a piece a frame: each piece is written for a few milliseconds, then the frame lays it out, so the page never stops for it. `isDrawing` is `true` meanwhile; what is appended waits behind the pieces, and the text ends after the last one. The result is the same as the text drawn at once.",runover:{},childs:[]});e.controls.add(t)}},1)]});e.controls.add(m);let h=r(i,{anchor:`doors`,title:`Footnotes, math and diagrams`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"A footnote’s reference becomes its number, raised, as soon as its `]` is followed by anything but `(`; its note, `[^1]: text`, is drawn where it is written, in a numbered list with the notes written right after it, and opens with a link back to the first reference. Math and diagrams come through doors, as code colours do: the kit draws no TeX and no diagram itself. Their text shows as it arrives; once it is complete (the closing `$`, the closing `$$` or fence, or the end of the text) the door draws it, and what it gives takes the text’s place. A `$` opens math only when text follows it, and a `$` closes it unless a digit follows, so prices stay text; math left open at the end of its line stays as written.",runover:{},childs:[]});e.controls.add(t)}},1),r(o,{code:`
import katex from 'katex';
import mermaid from 'mermaid';

const mathRenderer: MathRenderer = {
  render(tex, display) {
    const host = document.createElement('span');
    katex.render(tex, host, { displayMode: display, throwOnError: false });
    return host;
  },
};

let count = 0;
const diagramRenderer: DiagramRenderer = {
  draws: (language) => language === 'mermaid',
  async render(code) {
    const { svg } = await mermaid.render(\`diagram-\${++count}\`, code);
    const host = document.createElement('div');
    host.innerHTML = svg;
    return host;
  },
};

<Markdown text={() => this.answer.text} mathRenderer={mathRenderer} diagramRenderer={diagramRenderer} />
`,runover:{},childs:[]}),r(c,{head:[`Member`,`Description`],rows:T,runover:{},childs:[]})]});e.controls.add(h);let g=r(i,{anchor:`links`,title:`Links and images`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"HTML in the text is shown as text. A link takes only a safe address: a relative one, `#…`, `http:`, `https:`, `mailto:` or `tel:`. Any other address, such as `javascript:` or `data:`, leaves the link without an address. Images are off by default, because an image address in a model’s answer can send data to another site. Turn them on with `images` and limit them with `allowImage`.",runover:{},childs:[]});e.controls.add(t)}},1),r(o,{code:`
<Markdown text={() => this.answer.text} images allowImage={(src) => src.startsWith('https://cdn.example.com/')} />
`,runover:{},childs:[]})]});e.controls.add(g);let v=r(i,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[r(c,{head:[`Topic`,`Details`],rows:D,runover:{},childs:[]})]});e.controls.add(v);let j=r(i,{anchor:`localization`,title:`Localization`,runover:{},childs:[r(c,{head:[`String`,`Used for`],rows:O,runover:{},childs:[]})]});e.controls.add(j);let M=r(i,{anchor:`styling`,title:`Styling`,runover:{},childs:[r(c,{head:[`Hook`,`Description`],rows:k,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Component tokens`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Token`,`Description`],rows:A,runover:{},childs:[]})]});e.controls.add(M);let N=r(i,{anchor:`api`,title:`API reference`,runover:{},childs:[r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Props`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Prop`,`Type`,`Default`,`Description`],rows:S,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Properties`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Property`,`Access`,`Description`],rows:C,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Methods`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Method`,`Description`],rows:w,runover:{},childs:[]})]});e.controls.add(N)}}})}export{j as default};