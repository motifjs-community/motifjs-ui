# HtmlEditor

> Editors · @motifx-community/ui 0.1.0-beta.27

A field that edits formatted text and gives HTML as its value: paragraphs, headings, lists, quotes, code, links, images and tables, with a toolbar, the usual keys, undo and redo, and the HTML source to edit as text. What it reads keeps only what it can show, and the label, help text and validation common to all fields work the same here.

## Import

```tsx
import { HtmlEditor, type HtmlEditorProps, type HtmlEditorCommand } from '@motifx-community/ui';
```

## Declarative and programmatic

Every prop accepts a value or a function, and `x-model` provides two-way binding for the HTML. When you create the component with `new`, set the same properties programmatically.

```tsx
import { reactive } from '@motifx/core';
import { Button, HtmlEditor, Stack } from '@motifx-community/ui';

/** An editor bound with x-model, its HTML shown live under it, and editors created with `new` and added. */
export default function Programmatic() {
  const s = reactive({ note: '<p>MotifJS keeps the <strong>DOM</strong> it builds.</p>' });
  let added = 0;
  let host: Stack | null = null;

  const addProgrammatic = () => {
    const editor = new HtmlEditor({ label: `Mail ${++added}`, value: '<p>Hello</p>', minHeight: '5rem' });
    host?.controls.add(editor);
    editor.focus();
  };

  return (
    <>
      <HtmlEditor label="&Note" x-model={() => s.note} minHeight="6rem" />
      <pre class="he-value" style={{ whiteSpace: 'pre-wrap' }}>
        <output>{() => s.note}</output>
      </pre>
      <Button text="Add an editor programmatically" variant="outline" onclick={addProgrammatic} />
      <Stack ref={(c: Stack) => (host = c)} />
    </>
  );
}
```

## Formatting

The toolbar carries undo and redo; the text style menu (paragraph, headings 1 to 3, code block); the font and the size lists; bold, italic, underline, strikethrough, code, subscript and superscript; the text color and the highlight color; bulleted and numbered lists with the indent; the alignment menu; the link, the image and the table menu (insert, rows, columns, the header row, delete); quote; the horizontal line; clear formatting; and the HTML source. Each item shows its state for the selection and is disabled where its command cannot run.

```tsx
import { HtmlEditor } from '@motifx-community/ui';

const VALUE = [
  '<h2>Field notes</h2>',
  '<p>The editor keeps <strong>bold</strong>, <em>italic</em> and <u>underlined</u> text, <code>inline code</code> and <a href="https://motifjs.com">links</a>.</p>',
  '<ul><li>Blocks<ul><li>paragraphs, headings and quotes</li><li>lists and code</li></ul></li><li>Tables and images</li></ul>',
  '<blockquote><p>What it reads keeps only what it can show.</p></blockquote>',
  "<pre><code>editor.execute('bold');</code></pre>",
  '<table><thead><tr><th>Command</th><th>Keys</th></tr></thead><tbody><tr><td>Bold</td><td>Ctrl+B</td></tr><tr><td>Link</td><td>Ctrl+K</td></tr></tbody></table>',
].join('\n');

/** Every block the editor draws, ready for the toolbar. */
export default function Formatting() {
  return <HtmlEditor label="Field notes" value={VALUE} />;
}
```

## Colors and fonts

Text keeps its color, its highlight color, its font and its size: the ones it had in the HTML the editor was given (a value, a paste, a received mail), and the ones the user gives it. The font and the size lists show what the selection has, and their first choice takes it off again; `fonts` and `fontSizes` say what they offer, and text keeps a font or a size that is not among them. The two color commands open a dialog: a color of `colors` is chosen with one press, any other color is made in the picker and applied, and a button takes the color off.

From code, `execute` takes the value as CSS writes it, and `commandValue` tells what the selection has. The HTML carries the styles in one `span` per run of text, each color as `#rrggbb`, which every reader of HTML shows, a mail program included. Clearing the formatting takes them off with the other marks. An editor for plain formatted text sets `textStyles={false}`: it then drops colors, fonts and sizes from whatever it is given, as it drops everything else it does not keep, and shows no command for them.

A color in the text is the writer’s, chosen for the page it was written on, and the HTML keeps it as written. On a dark theme, a color that would not read on the dark background shows lighter, its hue and saturation kept; a highlight keeps its color, and text on it, or in a filled table cell, shows in a color that reads there. Only the page shows them so: the value and the HTML source keep every color as written, so the same text reads on a light theme and on a dark one. `adaptColors={false}` shows every color as written. Turn the site’s theme dark to see it in the example.

```tsx
import { reactive } from '@motifx/core';
import { Button, HtmlEditor, Stack, Switch } from '@motifx-community/ui';

const VALUE = [
  '<p><span style="font-family: Georgia, serif; font-size: 18pt; color: #1864ab">Quarterly review</span></p>',
  '<p>Revenue is <span style="color: #1e7e34"><strong>up 12%</strong></span>; two accounts are <span style="background-color: #ffd43b">still open</span>.</p>',
  '<p><span style="font-size: 9pt; color: #5f5f5f">Sent from the planning desk.</span></p>',
].join('\n');

/**
 * The color, the highlight, the font and the size of text: kept from the HTML, given by the toolbar, and given from
 * code with `execute(command, value)`. `commandValue` tells what the selection has. Without `textStyles` the editor
 * drops them all. On a dark theme a color that would not read shows lighter (`adaptColors`); the HTML below keeps it
 * as written.
 */
export default function TextStyles() {
  const s = reactive({ html: VALUE, keep: true, color: '' });
  let editor: HtmlEditor | null = null;

  const tell = () => {
    const color = editor?.commandValue('textColor');
    s.color = color === undefined ? 'several colors' : (color ?? 'no color');
  };

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Dark red" variant="outline" onclick={() => editor?.execute('textColor', '#c00000')} />
        <Button text="Highlight" variant="outline" onclick={() => editor?.execute('backColor', '#ffd43b')} />
        <Button text="Georgia, 14pt" variant="outline" onclick={() => (editor?.execute('fontFamily', 'Georgia, serif'), editor?.execute('fontSize', '14pt'))} />
        <Button text="No color" variant="outline" onclick={() => (editor?.execute('textColor', null), editor?.execute('backColor', null))} />
        <Button text="Color of the selection" variant="outline" onclick={tell} />
        <output class="he-color">{() => s.color}</output>
      </Stack>
      <Switch label="Keep the styles of text" x-model={() => s.keep} />
      <HtmlEditor label="Text" textStyles={() => s.keep} x-model={() => s.html} ref={(c: HtmlEditor) => (editor = c)} />
      <pre class="he-html" style={{ whiteSpace: 'pre-wrap' }}>
        <output>{() => s.html}</output>
      </pre>
    </>
  );
}
```

## Ribbon

With `ribbon`, the editor shows its commands in a ribbon instead of the toolbar: Home (History, Font with the font, the size and the colors, Paragraph, Styles), Insert (Links, Images, Table, Blocks), View (HTML source), and a Table tab of its context while the caret is in a table. Both run the same commands and show the same state for the selection; the developer picks one, and can switch while the editor shows. `ribbonPart` gives the ribbon to add tabs, groups or commands of the app's own, as `toolbarPart` gives the toolbar.

```tsx
import { reactive } from '@motifx/core';
import { HtmlEditor, Switch } from '@motifx-community/ui';

const VALUE = `<h2>Quarterly report</h2>
<p>Sales rose in <strong>every region</strong>; the <a href="https://example.com">details</a> are below.</p>
<table><thead><tr><th>Region</th><th>Change</th></tr></thead><tbody><tr><td>North</td><td>+12%</td></tr><tr><td>South</td><td>+8%</td></tr></tbody></table>
<ul><li>Put the caret in the table: the Table tab shows.</li></ul>`;

/** The same editor with a ribbon or with the toolbar: the developer picks one with `ribbon`. */
export default function Ribbon() {
  const s = reactive({ ribbon: true });
  return (
    <>
      <Switch label="Ribbon" x-model={() => s.ribbon} />
      <HtmlEditor label="Report" ribbon={() => s.ribbon} value={VALUE} minHeight="10rem" />
    </>
  );
}
```

## Commands from code

`execute(command)` runs any toolbar command on the selection from code, and `canExecute(command)` says whether it can run there now — `deleteRow` only in a table, `undo` only with something to undo. The commands are the `HtmlEditorCommand` names, from `bold` to `deleteTable`. With `toolbar={false}` the editor shows no toolbar of its own, and the app's controls drive it.

```tsx
import { reactive } from '@motifx/core';
import { Button, HtmlEditor, Stack, type HtmlEditorCommand } from '@motifx-community/ui';

const CHECKED: HtmlEditorCommand[] = ['bold', 'undo', 'outdent', 'deleteRow'];

/** Commands run from outside the editor; the toolbar is off. */
export default function Commands() {
  const s = reactive({ can: '' });
  let editor: HtmlEditor | null = null;

  const run = (command: HtmlEditorCommand) => {
    editor?.execute(command);
    editor?.focus();
  };
  const check = () => {
    s.can = CHECKED.map((command) => `${command}: ${editor?.canExecute(command) ? 'yes' : 'no'}`).join(', ');
  };

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Bold" variant="outline" onclick={() => run('bold')} />
        <Button text="Heading 2" variant="outline" onclick={() => run('heading2')} />
        <Button text="Bulleted list" variant="outline" onclick={() => run('bulletList')} />
        <Button text="Quote" variant="outline" onclick={() => run('quote')} />
        <Button text="Undo" variant="outline" onclick={() => run('undo')} />
      </Stack>
      <HtmlEditor
        label="Message"
        toolbar={false}
        value="<p>Select a word here, then press the buttons above.</p>"
        minHeight="6rem"
        ref={(c: HtmlEditor) => (editor = c)}
      />
      <Stack orientation="horizontal" wrap align="center">
        <Button text="What can run?" variant="outline" onclick={check} />
        <output>{() => s.can}</output>
      </Stack>
    </>
  );
}
```

## What it keeps

Every way HTML enters the editor — a value set from code, a paste, a drop, `insertHtml`, the HTML source — goes through one reading, which keeps only what the editor can show: no script, no style sheet, no event attribute gets in, and a `javascript:` address never survives. The value the editor gives back is always the HTML it writes itself: one line per top-level block, marks nested in one fixed order, so reading it again changes nothing.

```tsx
import { reactive } from '@motifx/core';
import { Button, HtmlEditor, TextArea } from '@motifx-community/ui';

const SAMPLE = [
  '<div onclick="alert(1)">A div with a click handler</div>',
  '<p><span style="font-weight: 700">Bold by style</span>, <font color="red">a color kept</font>, <span style="position: fixed; letter-spacing: 3px">other styles dropped</span></p>',
  '<script>alert("never")</script>',
  '<p align="center">Centered by an old attribute</p>',
  '<p><a href="javascript:alert(1)">a javascript: link</a> and <a href="https://example.com">a safe one</a></p>',
  '<table width="100%" cellpadding="0" cellspacing="0" bgcolor="#f4f4f4"><tr><td align="center" style="padding: 12px"><table width="420" cellpadding="8" style="background-color: #ffffff; border: 1px solid #dddddd"><tr><td bgcolor="#1a73e8" style="color: #ffffff">A layout table</td></tr><tr><td style="border-radius: 6px">its table inside a table kept, its rounded corners dropped</td></tr></table></td></tr></table>',
].join('\n');

/** Any HTML above; what the editor keeps of it, and the value it writes, below. */
export default function WhatItKeeps() {
  const s = reactive({ input: SAMPLE, kept: '' });
  let editor: HtmlEditor | null = null;

  const read = () => {
    if (!editor) return;
    editor.value = '';
    editor.insertHtml(s.input);
  };

  return (
    <>
      <TextArea label="Any HTML" x-model={() => s.input} rows={6} spellcheck={false} />
      <Button text="Read it into the editor" variant="outline" onclick={read} />
      <HtmlEditor label="What the editor keeps" minHeight="5rem" onValueChanged={(e) => (s.kept = e.value)} ref={(c: HtmlEditor) => (editor = c)} />
      <pre class="he-kept" style={{ whiteSpace: 'pre-wrap' }}>
        <output>{() => s.kept}</output>
      </pre>
    </>
  );
}
```

Pasting works the same way: pasted HTML is read as below, plain text becomes paragraphs, and a paste into a code block stays plain text. Copy and cut write both HTML (as the editor writes it) and plain text, with table cells apart by tabs; a drag within the editor moves the selection to the drop point.

Tables keep their layout, from wherever the HTML comes: a web page’s or a document editor’s table, a spreadsheet’s grid, a word processor’s, the tables inside each other of a received mail, with their widths, fills, borders and padding. In such a layout the caret goes into every cell, Tab moves between the cells of the table it is in, and the table commands work on that table; a table or a line can be put in a cell too.

| Content | Read as |
| --- | --- |
| ``p`, `div`, …` | A paragraph. `div`, `section`, `article`, `figure` and the other containers flatten into a paragraph per run of inline content; a bare `center` reads as centered. |
| ``h1` – `h6`` | A heading with its level. The toolbar sets levels 1 to 3; deeper levels read and write as they are. |
| `mark elements` | `strong`/`b` bold, `em`/`i`/`cite`/`dfn`/`var` italic, `u`/`ins` underline, `s`/`strike`/`del` strikethrough, `code`/`kbd`/`samp`/`tt` code, `sub` and `sup`. |
| ``style="…"`` | Only what maps onto the model: on any element, `font-weight`, `font-style`, `text-decoration` and `vertical-align: sub/super` turn marks on or off for the text in it; `text-align` sets the alignment of a block; on a table and a cell, how they are drawn (below). Every other property is dropped: positions, margins but those that place a table, images. |
| `colors, fonts and sizes` | `color`, `font-family`, `font-size` and the `font` shorthand, on any element around the text, as they reach it in a page; `background-color` (or the color of `background`) on an element that stands in a line, such as a `span`. A color is read in any form CSS has for one and kept as `#rrggbb`; a size keeps its unit (`px`, `pt`, `em`, `rem`, `%`, or a named size). A value that is not one of these changes nothing. They are written back in one `span` with a `style`. A link keeps its own color unless one is given on it. With `textStyles={false}` they are all dropped. |
| ``font`, `mark`` | A `font` gives its `color`, `face` and `size` (1 to 7 as points); a `mark` gives a yellow highlight unless its style says another. |
| ``a`` | A link with its `title` and `target="_blank"`, when its address is allowed; otherwise the element is transparent and its text stays. |
| ``ul`, `ol`, `li`` | List items, nesting as the indent. Each extra block inside one `li` becomes a further item of the same kind and depth. |
| ``blockquote`` | A quote around the blocks in it. |
| ``pre`` | A code block: its text exactly as written, marks dropped, a `<br>` a line. |
| ``table`` | Rows and cells (`thead`, `tbody`, `tfoot`, `tr`, `th`, `td`) with `colspan` and `rowspan`, and a table inside a cell as a table of its own, sixteen deep (one deeper becomes the content of its cells). A caption’s text becomes a paragraph before the table. |
| `how a table and a cell are drawn` | Their `width` and `height` (as attributes too, a bare number in pixels); their fill (`background-color`, the color of `background`, `bgcolor`); their borders (`border` and each side’s, in the order they are written; a table’s `border` attribute gives it and its cells a border); a cell’s padding (`padding` and each side’s; a table’s `cellpadding` gives it to its cells); the space between a table’s cells (`border-spacing`, `cellspacing`) or `border-collapse: collapse`; where a table stands, centered (`align="center"`, `auto` margins, or an `align` on the cell or the `center` around it) or at the right; and where a cell holds its content from top to bottom (`vertical-align`, `valign`). A row’s fill, height and `valign` reach its cells. A length keeps its unit (`px`, `pt`, `cm`, `mm`, `in`, `em`, `rem`, `%`), a border its width, style and color. They are written back as a `style` on the table and its cells; with `tableAttributes`, beside it as the old attributes a mail program that takes little CSS still draws by: `width` and `height` in pixels or percent, `bgcolor`, `align="center"`, `cellspacing` and `valign`. A table floated beside the text stands in its own line; a background image and rounded corners are dropped. |
| ``img`` | An image with its `alt`, `width` and `height`, when its address is allowed — or a `data:` image where `dataImages` allows it. |
| ``hr`, `br`` | A horizontal line; a line break. |
| `addresses` | A link or image address may be relative, `#…`, or `http:`, `https:`, `mailto:`, `tel:`. Everything else — `javascript:` above all — is refused. |
| `dropped whole` | `script`, `style`, `template`, `noscript`, `iframe`, `object`, `embed`, `svg` and `math` with everything in them, comments, and form controls (`input`, `button`, `select`, `textarea`). |
| `everything else` | Transparent: its text stays, and an inline style on it still counts. No event attribute (`onclick`, …) is ever read. |

## Images

An image enters through the image dialog, a paste, or a drop of a file. With `uploadImage`, the editor hands the file to the app and keeps the address the app returns. Without it, the file becomes a `data:` address in the HTML — and `dataImages={false}` turns that off, so a file without an upload is not kept. The dialog also takes an address, the alternative text and a width.

```tsx
import { HtmlEditor } from '@motifx-community/ui';

// A stand-in for a real upload: a short delay, then the file itself as a `data:` address through FileReader.
const upload = (file: File) =>
  new Promise<string>((resolve, reject) => {
    setTimeout(() => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    }, 600);
  });

/** Pasted, dropped and picked images: through the app's upload, or not at all. */
export default function Images() {
  return (
    <>
      <HtmlEditor label="With uploadImage" uploadImage={upload} minHeight="6rem" placeholder="Paste or drop an image here." />
      <HtmlEditor label="No data images" dataImages={false} minHeight="6rem" placeholder="Without uploadImage and with dataImages off, a pasted image is not kept." />
    </>
  );
}
```

## Resizing images

A click on an image selects it, and handles show at its corners. Dragging one resizes the image in its proportions, with its size shown under it, from 16 pixels up to the width of the text; letting go is one edit, which undo takes back. The new width is written as the image's `width`, and its `height` goes so that it keeps its proportions; the image dialog's width does the same from the keyboard.

```tsx
import { reactive } from '@motifx/core';
import { HtmlEditor } from '@motifx-community/ui';
import { PICTURE } from './picture';

/** Click the picture, then drag a handle at a corner: it keeps its proportions, and the HTML gets its width. */
export default function ResizeImages() {
  const s = reactive({ html: `<p>A picture in the text <img src="${PICTURE}" alt="A sunset over a hill"> between two words.</p>` });
  return (
    <>
      <HtmlEditor label="Post" x-model={() => s.html} minHeight="10rem" />
      <pre class="he-value" style={{ whiteSpace: 'pre-wrap' }}>
        <output>{() => s.html.replace(/data:image\/png;base64,[^"]+/, 'data:image/png;base64,…')}</output>
      </pre>
    </>
  );
}
```

## HTML source

`sourceView` replaces the formatted text with the HTML itself, edited as text in the same box; what is typed there is read like every other HTML and becomes the document. The toolbar's last item toggles it.

```tsx
import { Button, HtmlEditor } from '@motifx-community/ui';

/** `sourceView` shows the HTML itself to edit as text; `execute('source')` and the toolbar's last item toggle it. */
export default function SourceView() {
  let editor: HtmlEditor | null = null;
  return (
    <>
      <Button text="Switch the view" variant="outline" onclick={() => editor?.execute('source')} />
      <HtmlEditor label="Body" value="<p>Edit this <strong>either</strong> way.</p>" minHeight="6rem" ref={(c: HtmlEditor) => (editor = c)} />
      <HtmlEditor label="Starts as source" value="<p>The same field, open on its source.</p>" sourceView minHeight="6rem" />
    </>
  );
}
```

## Height and placeholder

Without `height`, the box grows with the content, from `minHeight` (the `html-editor.min-height` token) up. With a length as `height`, the text area keeps that height and longer content scrolls. `placeholder` shows while the editor is empty.

```tsx
import { HtmlEditor } from '@motifx-community/ui';

const LONG = Array.from({ length: 12 }, (_, i) => `<p>Paragraph ${i + 1} of a longer text.</p>`).join('\n');

/** A fixed height that scrolls, a box that grows with its content, and the placeholder. */
export default function HeightAndPlaceholder() {
  return (
    <>
      <HtmlEditor label="Fixed height" value={LONG} height="10rem" />
      <HtmlEditor label="Grows with the content" value="<p>Type here to see the box grow.</p>" />
      <HtmlEditor label="Placeholder" minHeight="8rem" placeholder="Write the description here." />
    </>
  );
}
```

A percentage as `height` is a share of the place the editor stands in, and the whole field takes it: with `height="100%"` the editor fills its place, the text area taking what the label, the toolbar or the ribbon and the message leave, and the text scrolls inside. The place needs a height of its own: a pane of a splitter, a dialog, a box the app sizes. The width is the field's `stretch`, on unless it is turned off.

```tsx
import { reactive } from '@motifx/core';
import { Button, HtmlEditor, Stack } from '@motifx-community/ui';

const LONG = Array.from({ length: 14 }, (_, i) => `<p>Line ${i + 1} of the message.</p>`).join('\n');

/**
 * `height="100%"`: the editor fills the place it stands in, whatever that place's size, and the text scrolls inside.
 * Here the place is a box of the page whose height the buttons change.
 */
export default function Fill() {
  const s = reactive({ height: 22 });

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Shorter" variant="outline" onclick={() => (s.height = Math.max(12, s.height - 5))} />
        <Button text="Taller" variant="outline" onclick={() => (s.height = Math.min(40, s.height + 5))} />
        <output class="he-fill-size">{() => `${s.height}rem`}</output>
      </Stack>
      <div class="he-fill" style={() => ({ blockSize: `${s.height}rem` })}>
        <HtmlEditor label="Message" helpText="The editor takes the whole box." height="100%" value={LONG} />
      </div>
    </>
  );
}
```

## Read-only, disabled and required

```tsx
import { reactive } from '@motifx/core';
import { Button, HtmlEditor } from '@motifx-community/ui';

const TERMS = '<p>The <strong>terms</strong>, read-only while editing is off.</p>';

/** Read-only and disabled, both following state, and a required field. */
export default function States() {
  const s = reactive({ editing: true });
  return (
    <>
      <Button text="Toggle" variant="outline" onclick={() => (s.editing = !s.editing)} />
      <HtmlEditor label="Terms" readOnly={() => !s.editing} value={TERMS} minHeight="4rem" />
      <HtmlEditor label="Reason" required enabled={() => s.editing} minHeight="4rem" />
    </>
  );
}
```

## Keyboard

Ctrl is Cmd on Apple platforms.

| Key | Description |
| --- | --- |
| `Ctrl + B / I / U` | Bold, italic, underline. |
| `Ctrl + Shift + X` | Strikethrough. |
| `Ctrl + , / Ctrl + .` | Subscript and superscript. |
| `Ctrl + K` | Opens the link dialog. |
| `Ctrl + Z / Ctrl + Y` | Undo and redo (Ctrl + Shift + Z also redoes). |
| `Ctrl + Shift + 7 / 8` | Numbered and bulleted list. |
| `Ctrl + Alt + 0 … 3` | Paragraph, and headings 1 to 3. |
| `Ctrl + Shift + L / E / R / J` | Align left, center, right, justify. |
| `Ctrl + ] / Ctrl + [` | Increases and decreases the indent. |
| `Ctrl + \` | Clears the formatting of the selection. |
| `Ctrl + A` | Selects everything. |
| `Enter` | Starts a new paragraph, or a new item in a list. |
| `Shift + Enter` | A line break inside the block. |
| `Tab / Shift + Tab` | In a table, moves between the cells, and Tab past the last cell adds a row; in a table inside a cell, those of that table. In a list, changes the indent. Elsewhere, focus moves on. |
| `Alt + F10` | Moves focus to the toolbar or the ribbon; the arrow keys move along it. |
| `Escape` | Closes an open dialog and returns focus to the text. |

## Accessibility

| Topic | Details |
| --- | --- |
| `Text` | A `role="textbox"` with `aria-multiline="true"`, named by the label through `aria-labelledby`. |
| `Toolbar` | A `role="toolbar"` named “Formatting” in the kit language. Alt+F10 reaches it, the arrow keys move along it, and pressing its items keeps the selection in the text. |
| `Ribbon` | A `RibbonMenu` named “Formatting” in the kit language: its tabs, groups and commands as every ribbon has them (see [RibbonMenu](ribbonmenu.md)). Its Table tab is a tab of a context, shown while the caret is in a table. |
| `Image handles` | For the pointer, and hidden from screen readers: the image dialog's width gives the same from the keyboard. |
| `Menus` | The text style, font, size, alignment and table items open menus; the choice that holds is checked. |
| `Dialogs` | The link, image, table and color dialogs are a `role="dialog"` named by their command. Escape closes them, and focus returns to the text. |
| `Colors` | The color dialog is a [ColorPicker](/colorpicker): its preset colors are buttons named by their color, and its area, strips and inputs work from the keyboard. A color command shows the color of the selection as a line under its glyph, framed so that any color shows. |
| `Errors` | `aria-invalid="true"`. The message is a polite live region. |
| `Required` | `aria-required="true"`. The indicator after the label is hidden from screen readers. |

## Localization

The names of the toolbar's items, the dialogs' texts and the validation messages come from `uiLocale.strings` (the `htmlEditor…` keys) and follow a change of language at once.

```tsx
import { reactive } from '@motifx/core';
import { Button, HtmlEditor, uiLocale } from '@motifx-community/ui';
import { kitTexts } from '../../../shared/kit-texts';

/** Switches the kit's language: the toolbar, the dialogs and the validation messages follow. */
export default function Localization() {
  const s = reactive({ lang: 'en' });
  const toggle = () => {
    s.lang = s.lang === 'en' ? 'tr' : 'en';
    void uiLocale.use(s.lang);
  };
  return (
    <>
      <Button text={() => (s.lang === 'en' ? 'Language: English' : 'Dil: Türkçe')} variant="outline" onclick={toggle} />
      <span>
        The toolbar is named <output>{() => kitTexts.strings.htmlEditorToolbar}</output>
      </span>
      <HtmlEditor label="Description" minHeight="5rem" />
    </>
  );
}
```

## Styling

The look comes from the design language through the component tokens; the blocks mirror the `markdown.*` units, so each language gives the two one appearance.

| Hook | Description |
| --- | --- |
| `.mx-field.mx-html-editor` | The field. `data-ribbon` with the ribbon, `data-source` while the HTML source shows, `data-resizing` while an image is resized, and the field attributes (`data-size`, `data-variant`, `data-label-mode`, `data-invalid`, `data-readonly`, `data-disabled`, `data-filled`). |
| `.mx-html-editor__bar, .mx-html-editor__toolbar, .mx-html-editor__ribbon` | The bar's place over the text, and the toolbar (a `Toolbar`) or the ribbon (a `RibbonMenu`) in it. |
| `.mx-html-editor__surface` | The text. `data-empty` while it is empty; `data-placeholder` carries the placeholder. |
| `.mx-html-editor__source` | The HTML source (a textarea). |
| `.mx-html-editor__paragraph, __h1 … __h6, __list, __item, __quote, __code-block, __code-text, __inline-code, __link, __strong, __rule, __table, __cell, __image` | The blocks and marks of the text. An image selected alone carries `data-selected`. |
| `.mx-html-editor__resizer, __handle, __size` | The frame over the selected image (laid over it in the box), its handles at the corners (`data-corner`: `start-start`, `start-end`, `end-start`, `end-end`) and its size under it. |
| `.mx-html-editor__dialog, __form, __actions` | A dialog of the editor, its body and its row of buttons. |
| `.mx-html-editor__color-icon, __color-mark` | The icon of a color command, and the line in it that shows the color of the selection (`--_color`, written by the editor). |

### Component tokens

| Token | Description |
| --- | --- |
| `html-editor.flow-gap, html-editor.item-gap` | The space between blocks, and between the items of a list. |
| `html-editor.min-height` | The least height of the text area and of the HTML source. |
| `html-editor.bar, html-editor.surface, html-editor.placeholder, html-editor.source` | Units: the toolbar's place (the line under it is a side of its frame), the text area, the placeholder and the HTML source. |
| `html-editor.paragraph, .h1 … .h6, .list, .quote, .rule, .code-block, .code-text, .inline-code, .link, .strong, .table, .cell, .image` | Units: the blocks and marks as the design language draws them. Every language takes them from its `markdown.*` values, so formatted text reads the same here and in [Markdown](markdown.md). |
| `html-editor.handle-size` | The size of a handle that resizes the selected image. |
| `html-editor.handle, html-editor.size` | Units: a handle at a corner of the selected image, and the size shown under it while it is resized. |
| `html-editor.form, html-editor.actions` | Units: a dialog's body, and its row of buttons. |
| `html-editor.color-mark-size, html-editor.color-mark` | The height of the line under a color command's glyph, and the unit of that line: its frame, which shows where the text has no color. |
| `html-editor.font-list-width, html-editor.size-list-width, html-editor.lists` | In the ribbon: the width of the list of fonts and of the list of sizes, and the unit that holds the two side by side (the space between them). |
| `html-editor.field.label-mode` | The label's mode in an editor that sets none, in place of the field's own: `top` in every design language, also where the labels of the other fields float. |

## API reference

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `Bind<string>` | `''` | The HTML, as the editor writes it (see [What it keeps](#keeps)); `''` when it is empty. `x-model` provides two-way binding. |
| `label` | `Bind<string>` | `''` | The field label. Writing `&Name` assigns Alt+N as the access key. This is the same property as `text`. |
| `labelMode` | `Bind<FieldLabelMode>` | `'top'` | `top`, `side` or `hidden`. A label does not float in this field: the bar stands at the top of its box, where a floating label would rest, so `floating` shows as `top`. |
| `toolbar` | `Bind<boolean>` | `true` | Shows the toolbar, or the ribbon with `ribbon`, above the text. |
| `ribbon` | `Bind<boolean>` | `false` | Shows the commands in a ribbon instead of the toolbar: tabs of groups (Home, Insert, View, and Table while the caret is in a table). See [Ribbon](#ribbon). |
| `height` | `Bind<string>` | — | A length (`'20rem'`) is the height of the text area: longer content scrolls. A percentage (`'100%'`) is a share of the place the editor stands in, and the whole field takes it. Without it, the box grows with the content. See [Height and placeholder](#height). |
| `minHeight` | `Bind<string>` | Set by the design language | The least height of the text area (the `html-editor.min-height` token). |
| `placeholder` | `Bind<string>` | `''` | Displayed while the editor is empty. |
| `sourceView` | `Bind<boolean>` | `false` | Shows the HTML itself to edit as text, instead of the formatted text. |
| `spellcheck` | `Bind<boolean>` | `true` | Lets the browser check the spelling. |
| `uploadImage` | `(file: File) => Promise<string>` | — | Keeps an image file the user pastes, drops or picks (uploads it) and gives the address it is shown from. Without it, such an image becomes a `data:` address when `dataImages` allows it. |
| `dataImages` | `Bind<boolean>` | `true` | Accepts images as `data:` addresses: a pasted screenshot, or a picked file without `uploadImage`. |
| `textStyles` | `Bind<boolean>` | `true` | Keeps the color, the highlight color, the font and the size of text, and shows their commands. With `false` the editor drops them from any HTML it is given and has no such commands. See [Colors and fonts](#styles). |
| `adaptColors` | `Bind<boolean>` | `true` | On a dark theme, shows a color of the text that would not read on the dark background lighter, its hue kept, and the text on a highlight or a filled cell in a color that reads on it. Only the page shows them so: the HTML keeps every color as written. With `false` the colors show as written. See [Colors and fonts](#styles). |
| `tableAttributes` | `Bind<boolean>` | `false` | Writes the size, the fill, the place and the spacing of tables and cells as the old attributes too (`width`, `height`, `bgcolor`, `align`, `cellspacing`, `valign`), beside their `style`: for HTML that a mail program taking little CSS draws. For the HTML written after it is set. See [What it keeps](#keeps). |
| `fonts` | `Bind<readonly string[]>` | Seven common fonts | The fonts the font list offers: font family lists as CSS writes them (`'Georgia, serif'`), each shown by its first name. Text keeps a font that is not in the list. |
| `fontSizes` | `Bind<readonly string[]>` | `8pt` … `72pt` | The sizes the size list offers, as CSS font sizes (`'12pt'`, `'16px'`). |
| `colors` | `Bind<readonly string[]>` | Greys and hues | The colors the color dialog offers to choose with one press. |
| `helpText, hint, prefix, suffix, icon, buttons` | see TextBox |  | Parts common to all fields. |
| `readOnly, required, size, variant, stretch` | see TextBox |  | States and appearance common to all fields. `stretch` is on by default: the editor takes the width of its place. |
| `rules, error, validateOn, validationGroup` | see TextBox |  | Validation works the same way as for all fields. |
| `enabled / disabled, visible, tabStop, tabIndex` | see Control |  | Properties shared by all controls. |

### Properties

| Property | Access | Description |
| --- | --- | --- |
| `every prop above` | read/write, reactive | Accepts a value or a function, the same as the prop. |
| `selectedHtml` | read-only | The selected content as HTML; `''` with nothing selected. |
| `toolbarPart` | read-only | The toolbar, to add items of the app's own or to change it. `null` while it is hidden or the ribbon shows. |
| `ribbonPart` | read-only | The ribbon (a `RibbonMenu`) with `ribbon`, to add tabs, groups or commands of the app's own. `null` while it does not show. |
| `isValid, validationMessage, validating` | read-only, reactive | The validation result. |

### Methods

| Method | Returns | Description |
| --- | --- | --- |
| `execute(command, value?)` | `void` | Runs a command on the selection, as its toolbar item or its keys do. The `link`, `image` and `table` commands open their dialogs. `textColor`, `backColor`, `fontFamily` and `fontSize` take a value as CSS writes it (`'#c00000'`, `'Georgia, serif'`, `'14pt'`); `null` takes the style off, and a color command with no value opens the color dialog. |
| `canExecute(command)` | `boolean` | Whether a command can run on the selection now. |
| `commandValue(command)` | `string \| null \| undefined` | The value `textColor`, `backColor`, `fontFamily` or `fontSize` has over the selection, as the HTML carries it: a color as `#rrggbb`, a font family list, a size. `null` when the text has none, `undefined` when the selection has several. |
| `insertHtml(html)` | `void` | Puts HTML in at the caret, in place of the selection, as a paste does; it is read as every HTML is (see [What it keeps](#keeps)). |
| `selectAll()` | `void` | Selects everything. |
| `validate()` | `Promise<boolean>` | Validates the value and displays the result. |
| `resetValidation()` | `void` | Clears the results of previous validation. |
| `focus()` | `boolean` | Sets focus on the text. |

### Events

| Event | When |
| --- | --- |
| `onValueChanged(e)` | Occurs when the value changes. `e`: `{ value, previousValue, byUser, source, event? }`. |
| `onValidated(e)` | Occurs when validation finishes. `e`: `{ valid, message, source }`. |

## Feedback

Loading issues…
