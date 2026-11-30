import { ApiTable, Code, Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import Commands from './examples/Commands';
import Formatting from './examples/Formatting';
import HeightAndPlaceholder from './examples/HeightAndPlaceholder';
import Images from './examples/Images';
import Localization from './examples/Localization';
import Programmatic from './examples/Programmatic';
import SourceView from './examples/SourceView';
import States from './examples/States';
import WhatItKeeps from './examples/WhatItKeeps';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

const PROPS = [
  ['value', '`Bind<string>`', "`''`", "The HTML, as the editor writes it (see [What it keeps](#keeps)); `''` when it is empty. `x-model` provides two-way binding."],
  ['label', '`Bind<string>`', "`''`", 'The field label. Writing `&Name` assigns Alt+N as the access key. This is the same property as `text`.'],
  ['labelMode', '`Bind<FieldLabelMode>`', "`'top'`", '`top`, `side`, `floating`, `hidden`.'],
  ['toolbar', '`Bind<boolean>`', '`true`', 'Shows the toolbar above the text.'],
  ['height', '`Bind<string>`', '—', 'The height of the text area, as a CSS length; longer content scrolls. Without it, the box grows with the content.'],
  ['minHeight', '`Bind<string>`', 'Set by the design language', 'The least height of the text area (the `html-editor.min-height` token).'],
  ['placeholder', '`Bind<string>`', "`''`", 'Displayed while the editor is empty.'],
  ['sourceView', '`Bind<boolean>`', '`false`', 'Shows the HTML itself to edit as text, instead of the formatted text.'],
  ['spellcheck', '`Bind<boolean>`', '`true`', 'Lets the browser check the spelling.'],
  ['uploadImage', '`(file: File) => Promise<string>`', '—', 'Keeps an image file the user pastes, drops or picks (uploads it) and gives the address it is shown from. Without it, such an image becomes a `data:` address when `dataImages` allows it.'],
  ['dataImages', '`Bind<boolean>`', '`true`', 'Accepts images as `data:` addresses: a pasted screenshot, or a picked file without `uploadImage`.'],
  ['helpText, hint, prefix, suffix, icon, buttons', 'see TextBox', '', 'Parts common to all fields.'],
  ['readOnly, required, size, variant, stretch', 'see TextBox', '', 'States and appearance common to all fields. `stretch` is on by default: the editor takes the width of its place.'],
  ['rules, error, validateOn, validationGroup', 'see TextBox', '', 'Validation works the same way as for all fields.'],
  ['enabled / disabled, visible, tabStop, tabIndex', 'see Control', '', 'Properties shared by all controls.'],
];

const PROPERTIES = [
  ['every prop above', 'read/write, reactive', 'Accepts a value or a function, the same as the prop.'],
  ['selectedHtml', 'read-only', "The selected content as HTML; `''` with nothing selected."],
  ['toolbarPart', 'read-only', "The toolbar, to add items of the app's own or to change it. `null` while it is hidden."],
  ['isValid, validationMessage, validating', 'read-only, reactive', 'The validation result.'],
];

const METHODS = [
  ['execute(command)', '`void`', 'Runs a command on the selection, as its toolbar item or its keys do. The `link`, `image` and `table` commands open their dialogs.'],
  ['canExecute(command)', '`boolean`', 'Whether a command can run on the selection now.'],
  ['insertHtml(html)', '`void`', 'Puts HTML in at the caret, in place of the selection, as a paste does; it is read as every HTML is (see [What it keeps](#keeps)).'],
  ['selectAll()', '`void`', 'Selects everything.'],
  ['validate()', '`Promise<boolean>`', 'Validates the value and displays the result.'],
  ['resetValidation()', '`void`', 'Clears the results of previous validation.'],
  ['focus()', '`boolean`', 'Sets focus on the text.'],
];

const EVENTS = [
  ['onValueChanged(e)', 'Occurs when the value changes. `e`: `{ value, previousValue, byUser, source, event? }`.'],
  ['onValidated(e)', 'Occurs when validation finishes. `e`: `{ valid, message, source }`.'],
];

const KEYS = [
  ['Ctrl + B / I / U', 'Bold, italic, underline.'],
  ['Ctrl + Shift + X', 'Strikethrough.'],
  ['Ctrl + , / Ctrl + .', 'Subscript and superscript.'],
  ['Ctrl + K', 'Opens the link dialog.'],
  ['Ctrl + Z / Ctrl + Y', 'Undo and redo (Ctrl + Shift + Z also redoes).'],
  ['Ctrl + Shift + 7 / 8', 'Numbered and bulleted list.'],
  ['Ctrl + Alt + 0 … 3', 'Paragraph, and headings 1 to 3.'],
  ['Ctrl + Shift + L / E / R / J', 'Align left, center, right, justify.'],
  ['Ctrl + ] / Ctrl + [', 'Increases and decreases the indent.'],
  ['Ctrl + \\', 'Clears the formatting of the selection.'],
  ['Ctrl + A', 'Selects everything.'],
  ['Enter', 'Starts a new paragraph, or a new item in a list.'],
  ['Shift + Enter', 'A line break inside the block.'],
  ['Tab / Shift + Tab', 'In a table, moves between the cells, and Tab past the last cell adds a row. In a list, changes the indent. Elsewhere, focus moves on.'],
  ['Alt + F10', 'Moves focus to the toolbar; the arrow keys move along it.'],
  ['Escape', 'Closes an open dialog and returns focus to the text.'],
];

const A11Y = [
  ['Text', 'A `role="textbox"` with `aria-multiline="true"`, named by the label through `aria-labelledby`.'],
  ['Toolbar', 'A `role="toolbar"` named “Formatting” in the kit language. Alt+F10 reaches it, the arrow keys move along it, and pressing its items keeps the selection in the text.'],
  ['Menus', 'The text style, alignment and table items open menus; the choice that holds is checked.'],
  ['Dialogs', 'The link, image and table dialogs are a `role="dialog"` named by their command. Escape closes them, and focus returns to the text.'],
  ['Errors', '`aria-invalid="true"`. The message is a polite live region.'],
  ['Required', '`aria-required="true"`. The indicator after the label is hidden from screen readers.'],
];

const KEEPS = [
  ['`p`, `div`, …', 'A paragraph. `div`, `section`, `article`, `figure` and the other containers flatten into a paragraph per run of inline content; a bare `center` reads as centered.'],
  ['`h1` – `h6`', 'A heading with its level. The toolbar sets levels 1 to 3; deeper levels read and write as they are.'],
  ['mark elements', '`strong`/`b` bold, `em`/`i`/`cite`/`dfn`/`var` italic, `u`/`ins` underline, `s`/`strike`/`del` strikethrough, `code`/`kbd`/`samp`/`tt` code, `sub` and `sup`.'],
  ['`style="…"`', 'Only what maps onto the model: on an inline element, `font-weight`, `font-style`, `text-decoration` and `vertical-align: sub/super` turn marks on or off; `text-align` sets the alignment of a block. Colors, fonts and sizes are dropped.'],
  ['`a`', 'A link with its `title` and `target="_blank"`, when its address is allowed; otherwise the element is transparent and its text stays.'],
  ['`ul`, `ol`, `li`', 'List items, nesting as the indent. Each extra block inside one `li` becomes a further item of the same kind and depth.'],
  ['`blockquote`', 'A quote around the blocks in it.'],
  ['`pre`', 'A code block: its text exactly as written, marks dropped, a `<br>` a line.'],
  ['`table`', 'Rows and cells (`thead`, `tbody`, `tfoot`, `tr`, `th`, `td`) with `colspan` and `rowspan`. A caption’s text becomes a paragraph before the table, and a table inside a cell flattens into its text.'],
  ['`img`', 'An image with its `alt`, `width` and `height`, when its address is allowed — or a `data:` image where `dataImages` allows it.'],
  ['`hr`, `br`', 'A horizontal line; a line break.'],
  ['addresses', 'A link or image address may be relative, `#…`, or `http:`, `https:`, `mailto:`, `tel:`. Everything else — `javascript:` above all — is refused.'],
  ['dropped whole', '`script`, `style`, `template`, `noscript`, `iframe`, `object`, `embed`, `svg` and `math` with everything in them, comments, and form controls (`input`, `button`, `select`, `textarea`).'],
  ['everything else', 'Transparent: its text stays, and an inline style on it still counts. No event attribute (`onclick`, …) is ever read.'],
];

const HOOKS = [
  ['.mx-field.mx-html-editor', 'The field. `data-source` while the HTML source shows, and the field attributes (`data-size`, `data-variant`, `data-label-mode`, `data-invalid`, `data-readonly`, `data-disabled`, `data-filled`).'],
  ['.mx-html-editor__bar, .mx-html-editor__toolbar', "The toolbar's place over the text, and the toolbar itself (a `Toolbar`)."],
  ['.mx-html-editor__surface', 'The text. `data-empty` while it is empty; `data-placeholder` carries the placeholder.'],
  ['.mx-html-editor__source', 'The HTML source (a textarea).'],
  ['.mx-html-editor__paragraph, __h1 … __h6, __list, __item, __quote, __code-block, __code-text, __inline-code, __link, __strong, __rule, __table, __cell, __image', 'The blocks and marks of the text. An image selected alone carries `data-selected`.'],
  ['.mx-html-editor__dialog, __form, __actions', 'A dialog of the editor, its body and its row of buttons.'],
];

const TOKENS = [
  ['html-editor.flow-gap, html-editor.item-gap', 'The space between blocks, and between the items of a list.'],
  ['html-editor.min-height', 'The least height of the text area and of the HTML source.'],
  ['html-editor.bar, html-editor.surface, html-editor.placeholder, html-editor.source', "Units: the toolbar's place (the line under it is a side of its frame), the text area, the placeholder and the HTML source."],
  ['html-editor.paragraph, .h1 … .h6, .list, .quote, .rule, .code-block, .code-text, .inline-code, .link, .strong, .table, .cell, .image', "Units: the blocks and marks as the design language draws them. Every language takes them from its `markdown.*` values, so formatted text reads the same here and in [Markdown](/markdown)."],
  ['html-editor.form, html-editor.actions', "Units: a dialog's body, and its row of buttons."],
];

export default function HtmlEditorPage() {
  return (
    <>
      <p class="lead">
        <Rich text="A field that edits formatted text and gives HTML as its value: paragraphs, headings, lists, quotes, code, links, images and tables, with a toolbar, the usual keys, undo and redo, and the HTML source to edit as text. What it reads keeps only what it can show, and the label, help text and validation common to all fields work the same here." />
      </p>

      <Section anchor="import" title="Import">
        <Code
          code={`
import { HtmlEditor, type HtmlEditorProps, type HtmlEditorCommand } from '@motifx-community/ui';
`}
        />
      </Section>

      <Section anchor="ways" title="Declarative and programmatic">
        <p>
          <Rich text="Every prop accepts a value or a function, and `x-model` provides two-way binding for the HTML. When you create the component with `new`, set the same properties programmatically." />
        </p>
        <Example files={code('Programmatic.tsx')} stack>
          <Programmatic />
        </Example>
      </Section>

      <Section anchor="formatting" title="Formatting">
        <p>
          <Rich text="The toolbar carries undo and redo; the text style menu (paragraph, headings 1 to 3, code block); bold, italic, underline, strikethrough, code, subscript and superscript; bulleted and numbered lists with the indent; the alignment menu; the link, the image and the table menu (insert, rows, columns, the header row, delete); quote; the horizontal line; clear formatting; and the HTML source. Each item shows its state for the selection and is disabled where its command cannot run." />
        </p>
        <Example files={code('Formatting.tsx')} stack>
          <Formatting />
        </Example>
      </Section>

      <Section anchor="commands" title="Commands from code">
        <p>
          <Rich text="`execute(command)` runs any toolbar command on the selection from code, and `canExecute(command)` says whether it can run there now — `deleteRow` only in a table, `undo` only with something to undo. The commands are the `HtmlEditorCommand` names, from `bold` to `deleteTable`. With `toolbar={false}` the editor shows no toolbar of its own, and the app's controls drive it." />
        </p>
        <Example files={code('Commands.tsx')} stack>
          <Commands />
        </Example>
      </Section>

      <Section anchor="keeps" title="What it keeps">
        <p>
          <Rich text="Every way HTML enters the editor — a value set from code, a paste, a drop, `insertHtml`, the HTML source — goes through one reading, which keeps only what the editor can show: no script, no style sheet, no event attribute gets in, and a `javascript:` address never survives. The value the editor gives back is always the HTML it writes itself: one line per top-level block, marks nested in one fixed order, so reading it again changes nothing." />
        </p>
        <Example files={code('WhatItKeeps.tsx')} stack>
          <WhatItKeeps />
        </Example>
        <p>
          <Rich text="Pasting works the same way: pasted HTML is read as below, plain text becomes paragraphs, and a paste into a code block stays plain text. Copy and cut write both HTML (as the editor writes it) and plain text, with table cells apart by tabs; a drag within the editor moves the selection to the drop point." />
        </p>
        <ApiTable head={['Content', 'Read as']} rows={KEEPS} />
      </Section>

      <Section anchor="images" title="Images">
        <p>
          <Rich text="An image enters through the image dialog, a paste, or a drop of a file. With `uploadImage`, the editor hands the file to the app and keeps the address the app returns. Without it, the file becomes a `data:` address in the HTML — and `dataImages={false}` turns that off, so a file without an upload is not kept. The dialog also takes an address, the alternative text and a width." />
        </p>
        <Example files={code('Images.tsx')} stack>
          <Images />
        </Example>
      </Section>

      <Section anchor="source" title="HTML source">
        <p>
          <Rich text="`sourceView` replaces the formatted text with the HTML itself, edited as text in the same box; what is typed there is read like every other HTML and becomes the document. The toolbar's last item toggles it." />
        </p>
        <Example files={code('SourceView.tsx')} stack>
          <SourceView />
        </Example>
      </Section>

      <Section anchor="height" title="Height and placeholder">
        <p>
          <Rich text="Without `height`, the box grows with the content, from `minHeight` (the `html-editor.min-height` token) up. With `height`, the box keeps that height and longer content scrolls. `placeholder` shows while the editor is empty." />
        </p>
        <Example files={code('HeightAndPlaceholder.tsx')} stack>
          <HeightAndPlaceholder />
        </Example>
      </Section>

      <Section anchor="states" title="Read-only, disabled and required">
        <Example files={code('States.tsx')} stack>
          <States />
        </Example>
      </Section>

      <Section anchor="keyboard" title="Keyboard">
        <p>
          <Rich text="Ctrl is Cmd on Apple platforms." />
        </p>
        <ApiTable head={['Key', 'Description']} rows={KEYS} />
      </Section>

      <Section anchor="a11y" title="Accessibility">
        <ApiTable head={['Topic', 'Details']} rows={A11Y} />
      </Section>

      <Section anchor="i18n" title="Localization">
        <p>
          <Rich text="The names of the toolbar's items, the dialogs' texts and the validation messages come from `uiLocale.strings` (the `htmlEditor…` keys) and follow a change of language at once." />
        </p>
        <Example files={code('Localization.tsx')} stack>
          <Localization />
        </Example>
      </Section>

      <Section anchor="styling" title="Styling">
        <p>
          <Rich text="The look comes from the design language through the component tokens; the blocks mirror the `markdown.*` units, so each language gives the two one appearance." />
        </p>
        <ApiTable head={['Hook', 'Description']} rows={HOOKS} />
        <h3>
          <Rich text="Component tokens" />
        </h3>
        <ApiTable head={['Token', 'Description']} rows={TOKENS} />
      </Section>

      <Section anchor="api" title="API reference">
        <h3>
          <Rich text="Props" />
        </h3>
        <ApiTable head={['Prop', 'Type', 'Default', 'Description']} rows={PROPS} />
        <h3>
          <Rich text="Properties" />
        </h3>
        <ApiTable head={['Property', 'Access', 'Description']} rows={PROPERTIES} />
        <h3>
          <Rich text="Methods" />
        </h3>
        <ApiTable head={['Method', 'Returns', 'Description']} rows={METHODS} />
        <h3>
          <Rich text="Events" />
        </h3>
        <ApiTable head={['Event', 'When']} rows={EVENTS} />
      </Section>
    </>
  );
}
