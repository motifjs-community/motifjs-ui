import type { Bind, ComponentBase, IBaseProp } from '@motifx/core';
import { loose, part, partBefore, removePart } from '../../core/draw-parts';
import { blockTextNow, dropForeignNodes, pointFromCoordinates, readHtml, selectDom, selectionIn, targetRangesOf } from '../../core/editing';
import { focusOn, holdsFocus } from '../../core/focus';
import { isChord } from '../../core/keyboard';
import { onLanguage } from '../../core/on-language';
import { uiLocale } from '../../core/ui-locale';
import { isRtl, measure, onLayout, pageBackgroundOf, rectOf, styleOf } from '../../core/measure';
import { css, kept, mark, put, text as writeText } from '../../core/part-writes';
import type { ColorRgba } from '../../parts/color/color-rgba';
import { parseColor } from '../../parts/color/colors';
import { followPointer } from '../../parts/window/follow-pointer';
import { onDocument } from '../../core/window-events';
import { Field } from '../../parts/field/Field';
import { EditorDialogs, imageAddress } from './EditorDialogs';
import { EditorRibbon } from './EditorRibbon';
import { EditorToolbar, type BarOptions, type ColorCommand } from './EditorToolbar';
import { EditorView } from './EditorView';
import type { HtmlEditorCommand } from './html-editor-command';
import { DEFAULT_COLORS, DEFAULT_FONT_SIZES, DEFAULT_FONTS } from './html-editor-lists';
import type { HtmlEditorProps } from './html-editor-props';
import { canRun, cellAt, insertTable, runCommand, STYLES, valueOf as commandValueOf } from './model/commands';
import { blockAt, blockLength, blockText, comparePos, firstTextInCell, inlineLength, isCollapsed, ordered, paragraph, samePath, type Block, type BlockPath, type Doc, type InlineImage, type Pos, type Selection, type TextBlock } from './model/doc';
import {
  applyLink,
  changeIndent,
  createState,
  deleteCharacter,
  deleteRange,
  deleteSelection,
  insertBlocks,
  insertBreak,
  insertInlines,
  insertText,
  joinBackward,
  joinForward,
  linkRange,
  resizeImage,
  selectedBlocks,
  setBlock,
  splitBlock,
  type EditorState,
} from './model/edit';
import { EditHistory, type EditKind } from './model/history';
import { readDoc, type ReadOptions } from './model/read-html';
import { nextCell, insertRow } from './model/table';
import { writeHtml, type WriteOptions } from './model/write-html';
import { isDark, over, type Palette } from './readable-colors';

const OWN = ['toolbar', 'ribbon', 'height', 'minHeight', 'placeholder', 'sourceView', 'spellcheck', 'dataImages', 'textStyles', 'adaptColors', 'tableAttributes', 'fonts', 'fontSizes', 'colors'] as const;

const PARTS = Symbol('mx.html-editor');

/** What a browser writes itself while an input method composes: read when it ends. */
const COMPOSING = new Set(['insertCompositionText', 'deleteCompositionText', 'insertFromComposition', 'deleteByComposition']);

/** The keys of the commands, read with `isChord` (`Mod` is Command on Apple platforms, Control elsewhere). */
const KEYS: [readonly string[], HtmlEditorCommand][] = [
  [['Mod+B'], 'bold'],
  [['Mod+I'], 'italic'],
  [['Mod+U'], 'underline'],
  [['Mod+Shift+X'], 'strike'],
  [['Mod+,'], 'subscript'],
  [['Mod+.'], 'superscript'],
  [['Mod+K'], 'link'],
  [['Mod+Z'], 'undo'],
  [['Mod+Shift+Z', 'Mod+Y'], 'redo'],
  [['Mod+Shift+7'], 'numberList'],
  [['Mod+Shift+8'], 'bulletList'],
  [['Mod+Alt+0'], 'paragraph'],
  [['Mod+Alt+1'], 'heading1'],
  [['Mod+Alt+2'], 'heading2'],
  [['Mod+Alt+3'], 'heading3'],
  [['Mod+Shift+L'], 'alignLeft'],
  [['Mod+Shift+E'], 'alignCenter'],
  [['Mod+Shift+R'], 'alignRight'],
  [['Mod+Shift+J'], 'alignJustify'],
  [['Mod+\\'], 'clearFormat'],
  [['Mod+]'], 'indent'],
  [['Mod+['], 'outdent'],
];

/** `beforeinput` formatting the browser asks for itself (its own keys, a context menu), as commands. */
const FORMATS: Record<string, HtmlEditorCommand> = {
  formatBold: 'bold',
  formatItalic: 'italic',
  formatUnderline: 'underline',
  formatStrikeThrough: 'strike',
  formatSubscript: 'subscript',
  formatSuperscript: 'superscript',
  formatJustifyLeft: 'alignLeft',
  formatJustifyCenter: 'alignCenter',
  formatJustifyRight: 'alignRight',
  formatJustifyFull: 'alignJustify',
  formatIndent: 'indent',
  formatOutdent: 'outdent',
  formatRemove: 'clearFormat',
  insertOrderedList: 'numberList',
  insertUnorderedList: 'bulletList',
  insertHorizontalRule: 'rule',
};

interface Parts {
  readonly view: EditorView;
  readonly history: EditHistory;
  readonly barHolder: ComponentBase;
  readonly dialogs: EditorDialogs;
  state: EditorState;
  /** The value last written or read: given back, it is not read again. */
  written: string | null;
  /** The toolbar or the ribbon, while one shows. */
  bar: EditorToolbar | EditorRibbon | null;
  source: ComponentBase | null;
  /** Where an input method composes, while it does. */
  composing: BlockPath | null;
  /** A composition ended and its text is still to be read. */
  settling: BlockPath | null;
  /** The selection dragged out of this editor, while it is dragged. */
  dragged: Selection | null;
  /** A press is putting focus in: the press puts the caret, not the selection kept. */
  pressing: boolean;
  /** The image shown as selected. */
  markedImage: ComponentBase | null;
  /** The frame, handles and size of the selected image over the text; made when an image is first selected. */
  resizer: { readonly frame: ComponentBase; readonly size: ComponentBase } | null;
  /** An image is being resized by a handle. */
  resizing: boolean;
  stopLayout: (() => void) | null;
  commitQueued: boolean;
  toolsQueued: boolean;
  stopSelection: (() => void) | null;
  upload: ((file: File) => Promise<string>) | null;
  /** The theme's colors read again once a background has come to them. */
  paletteTimer: ReturnType<typeof setTimeout> | undefined;
}

/** Whether a document has nothing in it: one empty plain paragraph. */
function isEmptyDoc(doc: Doc): boolean {
  return doc.blocks.length === 1 && isPlainEmpty(doc.blocks[0]);
}

function isPlainEmpty(block: Block): boolean {
  return block.kind === 'text' && block.type === 'paragraph' && !block.content.length && !block.list && !block.quote && !block.align;
}

/** A document that ends in a text block, so the caret has a place after a last table or line. */
function withTail(doc: Doc): Doc {
  const last = doc.blocks[doc.blocks.length - 1];
  return last && last.kind === 'text' ? doc : { ...doc, blocks: [...doc.blocks, paragraph()] };
}

/** The HTML of a document: `''` when it is empty; an empty paragraph kept only for the caret after a table or a line is left out. */
function valueOf(doc: Doc, options: WriteOptions): string {
  if (isEmptyDoc(doc)) return '';
  const blocks = doc.blocks;
  const last = blocks[blocks.length - 1];
  const before = blocks[blocks.length - 2];
  const kept = blocks.length > 1 && isPlainEmpty(last) && before.kind !== 'text' ? blocks.slice(0, -1) : blocks;
  return writeHtml({ blocks: kept }, options);
}

/** How long a background changes color for, by its transition of `background-color` (or `background`, `all`), its delay counted, in milliseconds. */
function backgroundTransition(style: Record<'transition-property' | 'transition-duration' | 'transition-delay', string>): number {
  const list = (value: string) => value.split(',').map((part) => part.trim());
  const time = (value: string) => (parseFloat(value) || 0) * (value.endsWith('ms') ? 1 : 1000);
  const durations = list(style['transition-duration']);
  const delays = list(style['transition-delay']);
  let most = 0;
  list(style['transition-property']).forEach((name, i) => {
    if (name !== 'background-color' && name !== 'background' && name !== 'all') return;
    most = Math.max(most, time(durations[i % durations.length] ?? '0s') + time(delays[i % delays.length] ?? '0s'));
  });
  return most;
}

/** The plain text of blocks, for the clipboard: lines between blocks, cells apart by tabs (a table in a cell, its text in a line). */
function plainText(blocks: readonly Block[]): string {
  return blocks
    .map((block) => {
      if (block.kind === 'text') return blockText(block).replace(/￼/g, '');
      if (block.kind === 'rule') return '';
      return block.rows.map((row) => row.cells.map((cell) => plainText(cell.blocks).replace(/\s*\n\s*/g, ' ')).join('\t')).join('\n');
    })
    .join('\n');
}

/** Plain text as blocks: a paragraph per line (in a code block, the text as it is). */
function textBlocks(value: string): TextBlock[] {
  return value
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => paragraph(line ? [{ kind: 'text', text: line, marks: {} }] : []));
}

/**
 * A field that edits formatted text and gives HTML as its value: paragraphs, headings, lists, quotes, code, links,
 * images and tables, with a toolbar, the usual keys, undo and redo, and the HTML source to edit as text. What it reads
 * (a value set, a paste, a drop, the source) keeps only what it can show: no script, style or event attribute gets
 * through, and its value is always the HTML it writes itself.
 *
 * @example
 * <HtmlEditor label="Description" x-model={() => this.state.description} height="20rem" />
 *
 * const editor = new HtmlEditor({ label: 'Mail', value: '<p>Hello</p>' });
 * editor.execute('bold');
 * editor.insertHtml('<p><a href="https://example.com">A link</a></p>');
 */
export class HtmlEditor extends Field<string, HtmlEditorProps> {
  constructor(props?: IBaseProp<HtmlEditorProps>) {
    super(props);
    const own = (this.props ?? {}) as HtmlEditorProps;
    this.class.add('mx-html-editor');
    // A text editor takes the width of its place unless told otherwise.
    if (own.stretch === undefined) this.stretch = true;
    for (const name of OWN) this.observeProperty(name, () => this.renderOwn(name));
    for (const name of OWN) if (own[name] !== undefined) this.bindProperty(name, own[name]);
    if (own.uploadImage) this.editor.upload = own.uploadImage;
    if (own.toolbar === undefined) this.renderOwn('toolbar');
    onLanguage(this, () => {
      this.editor.bar?.drawTexts();
      // The lists show the font and the size of the selection, or their own names: drawn with the state.
      this.queueTools();
    });
    this.listen();
    // The theme's colors, read when the editor comes into a page and each time the look changes.
    onLayout(this, 'look', () => this.measurePalette());
    this.motif.setDisposable(() => clearTimeout(this.editor.paletteTimer));
    this.motif.setDisposable(() => this.editor.stopSelection?.());
  }

  // Properties (see HtmlEditorProps).

  get toolbar(): boolean {
    return this.getProperty<boolean | undefined>('toolbar') !== false;
  }
  set toolbar(value: Bind<boolean>) {
    this.assignProperty('toolbar', value, Boolean);
  }
  /** Shows the commands in a ribbon (tabs of groups) instead of the toolbar. The default is `false`. */
  get ribbon(): boolean {
    return !!this.getProperty<boolean>('ribbon');
  }
  set ribbon(value: Bind<boolean>) {
    this.assignProperty('ribbon', value, Boolean);
  }
  get height(): string {
    return this.getProperty<string | undefined>('height') ?? '';
  }
  set height(value: Bind<string>) {
    this.assignProperty('height', value);
  }
  get minHeight(): string {
    return this.getProperty<string | undefined>('minHeight') ?? '';
  }
  set minHeight(value: Bind<string>) {
    this.assignProperty('minHeight', value);
  }
  get placeholder(): string {
    return this.getProperty<string | undefined>('placeholder') ?? '';
  }
  set placeholder(value: Bind<string>) {
    this.assignProperty('placeholder', value);
  }
  get sourceView(): boolean {
    return !!this.getProperty<boolean>('sourceView');
  }
  set sourceView(value: Bind<boolean>) {
    this.assignProperty('sourceView', value, Boolean);
  }
  get spellcheck(): boolean {
    return this.getProperty<boolean | undefined>('spellcheck') !== false;
  }
  set spellcheck(value: Bind<boolean>) {
    this.assignProperty('spellcheck', value, Boolean);
  }
  get dataImages(): boolean {
    return this.getProperty<boolean | undefined>('dataImages') !== false;
  }
  set dataImages(value: Bind<boolean>) {
    this.assignProperty('dataImages', value, Boolean);
  }
  get textStyles(): boolean {
    return this.getProperty<boolean | undefined>('textStyles') !== false;
  }
  set textStyles(value: Bind<boolean>) {
    this.assignProperty('textStyles', value, Boolean);
  }
  get adaptColors(): boolean {
    return this.getProperty<boolean | undefined>('adaptColors') !== false;
  }
  set adaptColors(value: Bind<boolean>) {
    this.assignProperty('adaptColors', value, Boolean);
  }
  get tableAttributes(): boolean {
    return this.getProperty<boolean | undefined>('tableAttributes') === true;
  }
  set tableAttributes(value: Bind<boolean>) {
    this.assignProperty('tableAttributes', value, Boolean);
  }
  get fonts(): readonly string[] {
    return this.getProperty<readonly string[] | undefined>('fonts') ?? DEFAULT_FONTS;
  }
  set fonts(value: Bind<readonly string[]>) {
    this.assignProperty('fonts', value);
  }
  get fontSizes(): readonly string[] {
    return this.getProperty<readonly string[] | undefined>('fontSizes') ?? DEFAULT_FONT_SIZES;
  }
  set fontSizes(value: Bind<readonly string[]>) {
    this.assignProperty('fontSizes', value);
  }
  get colors(): readonly string[] {
    return this.getProperty<readonly string[] | undefined>('colors') ?? DEFAULT_COLORS;
  }
  set colors(value: Bind<readonly string[]>) {
    this.assignProperty('colors', value);
  }
  get uploadImage(): ((file: File) => Promise<string>) | null {
    return this.editor.upload;
  }
  set uploadImage(value: ((file: File) => Promise<string>) | null) {
    this.editor.upload = value;
  }

  /** The toolbar, to add items of the app's own or to change it. `null` while it is hidden or the ribbon shows. */
  get toolbarPart(): ComponentBase | null {
    const bar = this.editor.bar;
    return bar instanceof EditorToolbar ? bar.bar : null;
  }

  /** The ribbon (with `ribbon`), to add tabs, groups or commands of the app's own. `null` while it does not show. */
  get ribbonPart(): ComponentBase | null {
    const bar = this.editor.bar;
    return bar instanceof EditorRibbon ? bar.ribbon : null;
  }

  /**
   * Runs a command on the selection, as its toolbar item or its keys do. The link, image and table commands open
   * their dialogs. `textColor`, `backColor`, `fontFamily` and `fontSize` take a `value` as CSS writes it (`'#c00000'`,
   * `'Georgia, serif'`, `'14pt'`); `null` takes the style off, and a color command with no value opens the color
   * dialog. A value that is none of its kind does nothing.
   */
  execute(command: HtmlEditorCommand, value?: string | null): void {
    this.run(command, false, value);
  }

  /**
   * The value a style command has over the selection (`textColor`, `backColor`, `fontFamily`, `fontSize`), as the
   * HTML carries it: a color as `#rrggbb` (`#rrggbbaa` when it lets through what is under it), a font family list, a
   * size. `null` when the text has none, `undefined` when the selection has several. This is not reactive.
   */
  commandValue(command: HtmlEditorCommand): string | null | undefined {
    return commandValueOf(this.editor.state, command);
  }

  /** Whether a command can run on the selection now. */
  canExecute(command: HtmlEditorCommand): boolean {
    const e = this.editor;
    if (command === 'undo') return e.history.canUndo;
    if (command === 'redo') return e.history.canRedo;
    return canRun(e.state, command);
  }

  /** Puts HTML in at the caret, in place of the selection, as a paste does. */
  insertHtml(html: string): void {
    const blocks = readDoc(readHtml(html), this.readOptions).blocks;
    this.apply(insertBlocks(this.editor.state, blocks), 'other');
  }

  /** The selected content as HTML (`''` with nothing selected). */
  get selectedHtml(): string {
    const blocks = selectedBlocks(this.editor.state);
    return blocks.length ? writeHtml({ blocks }, this.writeOptions) : '';
  }

  /** Selects everything. */
  selectAll(): void {
    const e = this.editor;
    const doc = e.state.doc;
    const last = doc.blocks.length - 1;
    const end = blockAt(doc, [last]);
    e.state = { ...e.state, selection: { anchor: this.firstPos(), head: { path: [last], offset: end ? blockLength(end) : 0 } }, storedMarks: null };
    this.showSelection();
    this.queueTools();
  }

  // Field.

  protected createControl(): ComponentBase {
    const surface = loose<HTMLDivElement>('div', 'mx-html-editor__surface');
    surface.attr.add({ role: 'textbox', 'aria-multiline': 'true', contenteditable: 'true', spellcheck: 'true', translate: 'no' });
    return surface;
  }

  protected emptyValue(): string {
    return '';
  }

  protected override normalizeValue(value: string): string {
    return value == null ? '' : String(value);
  }

  protected override isEmptyValue(value: string): boolean {
    return !value;
  }

  protected renderValue(value: string): void {
    const e = this.editor;
    if (value === e.written) return;
    e.written = value;
    e.state = createState(withTail(readDoc(readHtml(value), this.readOptions)));
    e.history.clear();
    this.draw(false);
    this.drawSource();
    this.queueTools();
  }

  protected override renderReadOnly(on: boolean): void {
    super.renderReadOnly(on);
    put(this.controlPart, 'contenteditable', on ? 'false' : 'true');
    this.queueTools();
  }

  // The editor's parts.

  private get editor(): Parts {
    const self = this as unknown as { [PARTS]?: Parts };
    if (self[PARTS]) return self[PARTS];
    const barHolder = partBefore(this.boxPart, this.controlPart, 'div', 'mx-html-editor__bar');
    const parts: Parts = {
      view: new EditorView(this.controlPart),
      history: new EditHistory(),
      barHolder,
      dialogs: new EditorDialogs({
        owner: this,
        anchor: barHolder,
        returnFocus: this.controlPart,
        dataImages: () => this.peekProperty('dataImages') !== false,
        upload: () => this.editor.upload,
      }),
      state: createState({ blocks: [paragraph()] }),
      written: null,
      bar: null,
      source: null,
      composing: null,
      settling: null,
      dragged: null,
      pressing: false,
      markedImage: null,
      resizer: null,
      resizing: false,
      stopLayout: null,
      commitQueued: false,
      toolsQueued: false,
      stopSelection: null,
      upload: null,
      paletteTimer: undefined,
    };
    self[PARTS] = parts;
    parts.view.render(parts.state.doc.blocks);
    return parts;
  }

  private get editable(): boolean {
    return this.isEnabled && !this.peekProperty('readOnly');
  }

  /** What the editor keeps of the HTML it is given: read untracked, wherever HTML comes in. */
  private get readOptions(): ReadOptions {
    return { dataImages: this.peekProperty('dataImages') !== false, textStyles: this.peekProperty('textStyles') !== false };
  }

  /**
   * Reads the theme's colors in the next round, and shows the text's own colors as they read on them. A background
   * still on its way to the theme's color (its transition) is read again once it is there.
   */
  private measurePalette(again = true): void {
    const e = this.editor;
    clearTimeout(e.paletteTimer);
    measure(this, this.readPalette, ({ palette, settle }) => {
      const adapt = !!palette && this.peekProperty('adaptColors') !== false && isDark(palette.background);
      e.view.setPalette(adapt ? palette : null);
      if (again && settle > 0) e.paletteTimer = setTimeout(() => this.measurePalette(false), settle + 20);
    });
  }

  /**
   * The colors the text stands on and is written with: the text area's color, and its background with the ones it
   * shows through laid over the first that hides what is under it, else over the page's. `settle`: how long one of
   * those backgrounds may still be changing color, in milliseconds.
   */
  private readonly readPalette = (): { palette: Palette | null; settle: number } => {
    const ink = parseColor(styleOf(this.controlPart, ['color']).color);
    const layers: ColorRgba[] = [];
    let settle = 0;
    for (let at: ComponentBase | null = this.controlPart; at; at = at.parent) {
      const style = styleOf(at, ['background-color', 'transition-property', 'transition-duration', 'transition-delay']);
      const color = parseColor(style['background-color']);
      if (!color || color.a === 0) continue;
      layers.push(color);
      settle = Math.max(settle, backgroundTransition(style));
      if (color.a >= 1) break;
    }
    const base = layers.length && layers[layers.length - 1].a >= 1 ? layers.pop()! : parseColor(pageBackgroundOf(this));
    if (!ink || !base) return { palette: null, settle };
    const background = layers.reduceRight((under, layer) => over(layer, under), base);
    return { palette: { background, ink }, settle };
  };

  /** How the editor writes its HTML: read untracked, wherever HTML goes out. */
  private get writeOptions(): WriteOptions {
    return { tableAttributes: this.peekProperty('tableAttributes') === true };
  }

  /** What the toolbar or the ribbon asks for: the lists as they are now. */
  private get barOptions(): BarOptions {
    return {
      fonts: () => this.peekProperty<readonly string[]>('fonts') ?? DEFAULT_FONTS,
      sizes: () => this.peekProperty<readonly string[]>('fontSizes') ?? DEFAULT_FONT_SIZES,
      styles: () => this.peekProperty('textStyles') !== false,
    };
  }

  private renderOwn(name: (typeof OWN)[number]): void {
    const e = this.editor;
    switch (name) {
      case 'toolbar':
      case 'ribbon':
        this.drawBar();
        break;
      case 'height':
        this.drawHeight();
        break;
      case 'minHeight':
        css(this.controlPart, 'min-block-size', this.peekProperty<string>('minHeight') ?? '');
        break;
      case 'placeholder':
        put(this.controlPart, 'data-placeholder', this.peekProperty<string>('placeholder') || null);
        break;
      case 'spellcheck':
        put(this.controlPart, 'spellcheck', this.peekProperty('spellcheck') === false ? 'false' : 'true');
        break;
      case 'sourceView':
        this.drawSource();
        this.queueTools();
        break;
      case 'dataImages':
      case 'colors':
        break;
      case 'tableAttributes':
        // The HTML written from now on; the source view shows it at once.
        this.drawSource();
        break;
      case 'adaptColors':
        this.measurePalette();
        break;
      case 'fonts':
      case 'fontSizes':
        e.bar?.drawLists();
        this.queueTools();
        break;
      case 'textStyles':
        // The value is read again as the editor keeps it now: without the styles, or with the ones its HTML has.
        if (e.written !== null) {
          const html = e.written;
          e.written = null;
          this.renderValue(html);
        }
        this.queueTools();
        break;
    }
  }

  // Drawing.

  /**
   * The height given. A length is the text area's (and the HTML source's): longer content scrolls in it. A
   * percentage is a share of the place the editor stands in, so the whole field takes it: the text area then has
   * what the label, the bar and the message leave, and the editor fits its place exactly (the styles lay that out).
   */
  private drawHeight(): void {
    const e = this.editor;
    const height = (this.peekProperty<string>('height') ?? '').trim();
    const share = height.endsWith('%');
    mark(this, 'data-fill', share);
    css(this, 'block-size', share ? height : '');
    css(this.controlPart, 'block-size', share ? '' : height);
    if (e.source) css(e.source, 'block-size', share ? '' : height);
  }

  /** The toolbar or the ribbon, made when first wanted and again when the other kind is asked for. */
  private drawBar(): void {
    const e = this.editor;
    const on = this.peekProperty('toolbar') !== false;
    const ribbon = !!this.peekProperty('ribbon');
    if (on && e.bar && e.bar instanceof EditorRibbon !== ribbon) {
      removePart(e.bar instanceof EditorRibbon ? e.bar.ribbon : e.bar.bar);
      e.bar = null;
    }
    if (on && !e.bar) {
      const run = (command: HtmlEditorCommand, value?: string | null) => this.run(command, true, value);
      e.bar = ribbon ? new EditorRibbon(e.barHolder, run, this.barOptions) : new EditorToolbar(e.barHolder, run, this.barOptions);
      this.queueTools();
    }
    mark(this, 'data-ribbon', on && ribbon);
    kept(e.barHolder, on);
  }

  private draw(selection = true): void {
    const e = this.editor;
    e.view.render(e.state.doc.blocks);
    mark(this.controlPart, 'data-empty', isEmptyDoc(e.state.doc));
    if (selection && holdsFocus(this.controlPart)) this.showSelection();
    this.markImage();
  }

  private showSelection(): void {
    const e = this.editor;
    const { anchor, head } = e.state.selection;
    selectDom(e.view.toDom(anchor), e.view.toDom(head));
  }

  /** An image selected alone shows as selected. */
  private markImage(): void {
    const e = this.editor;
    const [from, to] = ordered(e.state.selection);
    const image = samePath(from.path, to.path) && to.offset === from.offset + 1 ? e.view.imageAt(from) : null;
    if (e.markedImage !== image) {
      if (e.markedImage) mark(e.markedImage, 'data-selected', false);
      if (image) mark(image, 'data-selected', true);
      e.markedImage = image;
    }
    this.drawResizer();
  }

  // Resizing an image.

  /** The frame over the image selected alone, with its handles and its size, placed in the next measuring round. */
  private drawResizer(): void {
    const e = this.editor;
    const image = e.markedImage;
    if (!image || !this.editable || this.peekProperty('sourceView')) {
      if (e.resizer) kept(e.resizer.frame, false);
      return;
    }
    const resizer = e.resizer ?? this.createResizer();
    const sides = ['border-left-width', 'border-right-width', 'border-top-width'] as const;
    measure(
      this,
      () => ({ image: rectOf(image), box: rectOf(this.boxPart), area: rectOf(this.controlPart), rtl: isRtl(this), border: styleOf(this.boxPart, sides) }),
      (m) => {
        if (e.markedImage !== image) return;
        // Scrolled out of the text, it shows no frame.
        const seen = m.image.width > 0 && m.image.bottom > m.area.top && m.image.top < m.area.bottom;
        kept(resizer.frame, seen);
        if (!seen) return;
        const border = (side: (typeof sides)[number]) => parseFloat(m.border[side]) || 0;
        const start = m.rtl ? m.box.right - m.image.right - border('border-right-width') : m.image.left - m.box.left - border('border-left-width');
        css(resizer.frame, 'inset-inline-start', `${start}px`);
        css(resizer.frame, 'inset-block-start', `${m.image.top - m.box.top - border('border-top-width')}px`);
        css(resizer.frame, 'inline-size', `${m.image.width}px`);
        css(resizer.frame, 'block-size', `${m.image.height}px`);
        if (!e.resizing) writeText(resizer.size, uiLocale.text('htmlEditorImageSize', { width: Math.round(m.image.width), height: Math.round(m.image.height) }));
      },
    );
  }

  private createResizer(): { frame: ComponentBase; size: ComponentBase } {
    const e = this.editor;
    // For the pointer: the image dialog's width is the keyboard's way to the same.
    const frame = part(this.boxPart, 'div', 'mx-html-editor__resizer');
    put(frame, 'aria-hidden', 'true');
    for (const corner of ['start-start', 'start-end', 'end-start', 'end-end']) {
      const handle = part(frame, 'span', 'mx-html-editor__handle');
      put(handle, 'data-corner', corner);
      handle.motif.on('pointerdown', (_, ev) => this.startResize(handle, corner, ev));
    }
    const size = part(frame, 'span', 'mx-html-editor__size');
    e.resizer = { frame, size };
    // The frame follows the text's scroll and size.
    this.controlPart.motif.on('scroll', () => this.drawResizer());
    e.stopLayout = onLayout(this.controlPart, 'size', () => this.drawResizer(), { owner: this });
    this.motif.setDisposable(() => e.stopLayout?.());
    return e.resizer;
  }

  /** A handle dragged: the image follows in its proportions, at least 16 pixels and at most the text's width wide; one edit when it is let go. */
  private startResize(handle: ComponentBase, corner: string, ev: PointerEvent): void {
    const e = this.editor;
    const image = e.markedImage;
    if (ev.button !== 0 || !image || !e.resizer || !this.editable) return;
    ev.preventDefault();
    ev.stopPropagation();
    const at = ordered(e.state.selection)[0];
    const start = rectOf(image);
    const room = rectOf(this.controlPart).width;
    if (!start.width) return;
    const ratio = start.height / start.width;
    // A handle at the inline end grows the image as it moves that way; one at the start, the other way.
    const grows = corner.endsWith('end') !== isRtl(this) ? 1 : -1;
    let width = start.width;
    e.resizing = true;
    mark(this, 'data-resizing', true);
    followPointer(
      handle,
      ev,
      (dx) => {
        width = Math.max(16, Math.min(room, start.width + grows * dx));
        css(image, 'inline-size', `${Math.round(width)}px`);
        css(image, 'block-size', 'auto');
        writeText(e.resizer!.size, uiLocale.text('htmlEditorImageSize', { width: Math.round(width), height: Math.round(width * ratio) }));
        this.drawResizer();
      },
      () => {
        e.resizing = false;
        mark(this, 'data-resizing', false);
        css(image, 'inline-size', '');
        css(image, 'block-size', '');
        if (Math.round(width) !== Math.round(start.width)) this.apply(resizeImage(e.state, at, width), 'other');
        else this.drawResizer();
      },
    );
  }

  private drawSource(): void {
    const e = this.editor;
    const on = !!this.peekProperty('sourceView');
    if (on && !e.source) {
      const source = loose<HTMLTextAreaElement>('textarea', 'mx-html-editor__source');
      source.attr.add({ spellcheck: 'false', 'aria-label': uiLocale.strings.htmlEditorSource });
      this.boxPart.controls.add(source);
      source.motif.on('input', (_, ev) => this.sourceChanged(ev));
      e.source = source;
      this.drawHeight();
    }
    if (e.source) {
      if (on) e.source.attr.add({ value: valueOf(e.state.doc, this.writeOptions) });
      kept(e.source, on);
    }
    kept(this.controlPart, !on);
    mark(this, 'data-source', on);
  }

  /** The HTML source was edited: it is the document now. */
  private sourceChanged(ev: Event): void {
    const e = this.editor;
    const html = (ev.target as HTMLTextAreaElement).value;
    e.history.record(e.state, 'typing');
    e.state = createState(withTail(readDoc(readHtml(html), this.readOptions)));
    this.draw(false);
    this.queueCommit(ev);
  }

  // Edits.

  /** The state after an edit: drawn, the value written in a moment, the toolbar told. `false` when there is no edit. */
  private apply(next: EditorState | null, kind: EditKind, event?: Event): boolean {
    if (!next) return false;
    const e = this.editor;
    const changed = next.doc !== e.state.doc;
    if (changed) e.history.record(e.state, kind);
    e.state = next;
    this.draw();
    if (changed) this.queueCommit(event);
    this.queueTools();
    return true;
  }

  private queueCommit(event?: Event): void {
    const e = this.editor;
    if (e.commitQueued) return;
    e.commitQueued = true;
    queueMicrotask(() => {
      e.commitQueued = false;
      const html = valueOf(e.state.doc, this.writeOptions);
      e.written = html;
      this.commit(html, event);
    });
  }

  private queueTools(): void {
    const e = this.editor;
    if (e.toolsQueued || !e.bar) return;
    e.toolsQueued = true;
    queueMicrotask(() => {
      e.toolsQueued = false;
      e.bar?.drawState({ state: e.state, canUndo: e.history.canUndo, canRedo: e.history.canRedo, source: !!this.peekProperty('sourceView'), editable: this.editable });
    });
  }

  private firstPos(): Pos {
    return createState(this.editor.state.doc).selection.head;
  }

  /** Runs a command; from the toolbar, focus goes back to the text afterwards. `value` is a style command's. */
  private run(command: HtmlEditorCommand, fromBar: boolean, value?: string | null): void {
    const e = this.editor;
    if (command === 'source') {
      // The user's change: a function the app gave keeps being followed.
      this.changeProperty('sourceView', !this.peekProperty('sourceView'));
      if (fromBar) {
        if (this.peekProperty('sourceView') && e.source) focusOn(e.source);
        else this.focusText();
      }
      return;
    }
    if (!this.editable) return;
    if (command === 'undo' || command === 'redo') {
      const back = command === 'undo' ? e.history.undo(e.state) : e.history.redo(e.state);
      if (back) {
        e.state = back;
        this.draw();
        this.queueCommit();
        this.queueTools();
      }
    } else if (command === 'link') return this.askLink();
    else if (command === 'image') return this.askImage();
    else if (command === 'table') return this.askTable();
    else if (STYLES[command]) {
      // An editor that keeps no text styles has no command that gives one.
      if (this.peekProperty('textStyles') === false) return;
      if ((command === 'textColor' || command === 'backColor') && value === undefined) return this.askColor(command);
      this.apply(runCommand(e.state, command, value), 'other');
    } else this.apply(runCommand(e.state, command), 'other');
    if (fromBar) this.focusText();
  }

  private askColor(command: ColorCommand): void {
    const e = this.editor;
    const s = uiLocale.strings;
    const text = command === 'textColor';
    const current = commandValueOf(e.state, command) ?? null;
    const palette = this.peekProperty<readonly string[]>('colors') ?? DEFAULT_COLORS;
    e.dialogs.color(text ? s.htmlEditorTextColor : s.htmlEditorBackColor, current, palette, text ? s.htmlEditorAutomaticColor : s.htmlEditorNoColor, (color) => {
      this.focusText();
      this.apply(runCommand(e.state, command, color), 'other');
    });
  }

  private focusText(): void {
    focusOn(this.controlPart, { preventScroll: true });
    this.showSelection();
  }

  private askLink(): void {
    const e = this.editor;
    const existing = linkRange(e.state);
    const needsText = !existing && isCollapsed(e.state.selection);
    e.dialogs.link(existing?.link ?? null, needsText, (link, label) => {
      this.focusText();
      this.apply(applyLink(e.state, link, label), 'other');
    });
  }

  private askImage(): void {
    const e = this.editor;
    const [from, to] = ordered(e.state.selection);
    const block = blockAt(e.state.doc, from.path);
    let current: InlineImage | null = null;
    if (block && samePath(from.path, to.path) && to.offset === from.offset + 1) {
      let at = 0;
      for (const inline of block.content) {
        if (at === from.offset && inline.kind === 'image') current = inline;
        at += inlineLength(inline);
      }
    }
    e.dialogs.image(current, (image) => {
      this.focusText();
      const marks = current?.marks ?? {};
      this.apply(insertInlines(e.state, [{ kind: 'image', src: image.src, alt: image.alt, ...(image.width ? { width: image.width } : {}), marks }]), 'other');
    });
  }

  private askTable(): void {
    const e = this.editor;
    e.dialogs.table((rows, columns, headerRow) => {
      this.focusText();
      this.apply(insertTable(e.state, rows, columns, headerRow), 'other');
    });
  }

  // The page's selection.

  /** Reads the page's selection into the state. Returns whether it moved. */
  private readSelection(): boolean {
    const e = this.editor;
    const dom = selectionIn(this.controlPart);
    if (!dom) return false;
    const anchor = e.view.fromDom(dom.anchor);
    const head = e.view.fromDom(dom.focus);
    if (!anchor || !head) return false;
    const old = e.state.selection;
    if (comparePos(old.anchor, anchor) === 0 && comparePos(old.head, head) === 0) return false;
    e.state = { ...e.state, selection: { anchor, head }, storedMarks: null };
    return true;
  }

  // Input.

  private listen(): void {
    const surface = this.controlPart;
    surface.motif.on('beforeinput', (_, ev) => this.beforeInput(ev as InputEvent));
    surface.motif.on('input', (_, ev) => this.afterInput(ev as InputEvent));
    surface.motif.on('compositionstart', () => this.compositionStart());
    surface.motif.on('compositionend', () => this.compositionEnd());
    surface.motif.on('keydown', (_, ev) => this.keyDown(ev));
    surface.motif.on('paste', (_, ev) => this.paste(ev as ClipboardEvent));
    surface.motif.on('copy', (_, ev) => this.copy(ev as ClipboardEvent, false));
    surface.motif.on('cut', (_, ev) => this.copy(ev as ClipboardEvent, true));
    surface.motif.on('dragstart', () => {
      this.readSelection();
      this.editor.dragged = this.editor.state.selection;
    });
    surface.motif.on('dragend', () => (this.editor.dragged = null));
    surface.motif.on('dragover', (_, ev) => {
      if (this.editable) ev.preventDefault();
    });
    surface.motif.on('drop', (_, ev) => this.drop(ev as DragEvent));
    surface.motif.on('mousedown', () => (this.editor.pressing = true));
    // A click on an image selects it alone, which shows its handles.
    surface.motif.on('click', (_, ev) => {
      const at = this.editor.view.imageOfEvent(ev);
      if (!at || !this.editable) return;
      this.editor.state = { ...this.editor.state, selection: { anchor: at, head: { path: at.path, offset: at.offset + 1 } }, storedMarks: null };
      this.showSelection();
      this.markImage();
      this.queueTools();
    });
    surface.motif.on('focus', () => this.gotFocus());
    surface.motif.on('blur', () => this.lostFocus());
    // A press on the toolbar keeps focus in the text, so the selection stays shown.
    this.editor.barHolder.motif.on('mousedown', (_, ev) => {
      if (ev.button === 0) ev.preventDefault();
    });
  }

  private gotFocus(): void {
    const e = this.editor;
    e.stopSelection?.();
    e.stopSelection = onDocument(this.controlPart, 'selectionchange', () => this.selectionChanged());
    // Focus from the keyboard or code shows the selection kept; a press puts the caret where it pressed.
    if (!e.pressing) this.showSelection();
    e.pressing = false;
    this.queueTools();
  }

  private lostFocus(): void {
    const e = this.editor;
    e.stopSelection?.();
    e.stopSelection = null;
    e.history.breakGroup();
    e.pressing = false;
  }

  private selectionChanged(): void {
    const e = this.editor;
    if (e.composing) return;
    if (!this.readSelection()) return;
    e.history.breakGroup();
    this.markImage();
    this.queueTools();
  }

  private beforeInput(ev: InputEvent): void {
    const e = this.editor;
    const type = ev.inputType;
    if (COMPOSING.has(type)) return;
    ev.preventDefault();
    if (!this.editable) return;
    this.readSelection();
    const s = e.state;
    if (type === 'insertText' || type === 'insertReplacementText' || type === 'insertFromYank') {
      const value = ev.data ?? ev.dataTransfer?.getData('text/plain') ?? '';
      const target = type === 'insertReplacementText' ? this.targetOf(ev) : null;
      const at = target ? { ...s, selection: { anchor: target[0], head: target[1] } } : s;
      this.apply(insertText(at, value), 'typing', ev);
      return;
    }
    if (type === 'insertParagraph') {
      this.apply(splitBlock(s), 'other', ev);
      return;
    }
    if (type === 'insertLineBreak') {
      this.apply(insertBreak(s), 'other', ev);
      return;
    }
    if (type === 'historyUndo' || type === 'historyRedo') {
      this.run(type === 'historyUndo' ? 'undo' : 'redo', false);
      return;
    }
    if (type === 'insertLink' && ev.data) {
      this.apply(applyLink(s, { href: ev.data }), 'other', ev);
      return;
    }
    const format = FORMATS[type];
    if (format) {
      this.run(format, false);
      return;
    }
    if (type.startsWith('delete')) this.delete(ev, type);
  }

  /** A delete: of the selection, a block's join at its edge, or what the browser says it would delete. */
  private delete(ev: InputEvent, type: string): void {
    const s = this.editor.state;
    if (!isCollapsed(s.selection) || type === 'deleteByCut' || type === 'deleteByDrag') {
      this.apply(deleteSelection(s), 'delete', ev);
      return;
    }
    const pos = s.selection.head;
    const block = blockAt(s.doc, pos.path)!;
    const back = type.includes('Backward');
    if (back && pos.offset === 0) {
      this.apply(joinBackward(s), 'delete', ev);
      return;
    }
    if (!back && pos.offset === blockLength(block)) {
      this.apply(joinForward(s), 'delete', ev);
      return;
    }
    const target = this.targetOf(ev);
    if (target && comparePos(target[0], target[1]) < 0) this.apply(deleteRange(s, target[0], target[1]), 'delete', ev);
    else this.apply(deleteCharacter(s, back), 'delete', ev);
  }

  /** The first place the browser says an input is about, in the document. */
  private targetOf(ev: InputEvent): [Pos, Pos] | null {
    const range = targetRangesOf(ev)[0];
    if (!range) return null;
    const view = this.editor.view;
    const start = view.fromDom(range.start);
    const end = view.fromDom(range.end);
    return start && end ? (comparePos(start, end) <= 0 ? [start, end] : [end, start]) : null;
  }

  /** An `input` the editor did not make: an input method's last word, or a change the browser made on its own. */
  private afterInput(ev: InputEvent): void {
    const e = this.editor;
    if (e.composing) return;
    if (e.settling) {
      this.settleComposition();
      return;
    }
    if (COMPOSING.has(ev.inputType) || ev.defaultPrevented) return;
    const dom = selectionIn(this.controlPart);
    const at = dom ? e.view.fromDom(dom.focus) : null;
    if (at) this.readBlock(at.path, ev);
  }

  private compositionStart(): void {
    const e = this.editor;
    this.readSelection();
    if (!isCollapsed(e.state.selection)) this.apply(deleteSelection(e.state), 'typing');
    e.composing = e.state.selection.head.path;
  }

  private compositionEnd(): void {
    const e = this.editor;
    e.settling = e.composing;
    e.composing = null;
    // Some browsers write the last text after this event: it is read on the `input` that follows, or in a moment.
    setTimeout(() => this.settleComposition(), 0);
  }

  private settleComposition(): void {
    const e = this.editor;
    const path = e.settling;
    e.settling = null;
    if (path) this.readBlock(path);
  }

  /** Reads what the browser wrote into a block, makes it part of the document, and draws the block again from it. */
  private readBlock(path: BlockPath, ev?: Event): void {
    const e = this.editor;
    const nodes = e.view.blockNodes(path);
    const block = blockAt(e.state.doc, path);
    if (!nodes || !block) return;
    const now = blockTextNow(nodes.host, nodes.skip);
    let before = '';
    for (const inline of block.content) before += inline.kind === 'text' ? inline.text : '￼';
    dropForeignNodes(nodes.host, nodes.known, nodes.keep);
    if (now === before) {
      this.draw();
      return;
    }
    let start = 0;
    while (start < now.length && start < before.length && now[start] === before[start]) start++;
    let end = 0;
    while (end < now.length - start && end < before.length - start && now[now.length - 1 - end] === before[before.length - 1 - end]) end++;
    const inserted = now.slice(start, now.length - end).replace(/￼/g, '');
    const selection: Selection = { anchor: { path, offset: start }, head: { path, offset: before.length - end } };
    this.apply(insertText({ ...e.state, selection }, inserted), 'typing', ev);
  }

  private keyDown(ev: KeyboardEvent): void {
    const e = this.editor;
    if (ev.isComposing || ev.keyCode === 229) return;
    if (isChord(['Alt+F10'], ev)) {
      ev.preventDefault();
      if (e.bar) focusOn(e.bar instanceof EditorRibbon ? e.bar.ribbon : e.bar.bar);
      return;
    }
    if (ev.key === 'Tab' && !ev.ctrlKey && !ev.altKey && !ev.metaKey && this.editable) {
      this.readSelection();
      if (this.tab(ev.shiftKey)) ev.preventDefault();
      return;
    }
    for (const [chords, command] of KEYS) {
      if (!isChord(chords, ev)) continue;
      ev.preventDefault();
      this.readSelection();
      this.run(command, false);
      return;
    }
  }

  /** Tab in a table moves between cells (a row is added after the last), in a list it indents. Returns whether it acted. */
  private tab(back: boolean): boolean {
    const e = this.editor;
    const cell = cellAt(e.state);
    if (cell) {
      const next = nextCell(cell.table, cell.at, back);
      const target = next ? firstTextInCell(e.state.doc, cell.path, next.row, next.cell) : null;
      if (target) {
        e.state = { ...e.state, selection: { anchor: { path: target, offset: 0 }, head: { path: target, offset: blockLength(blockAt(e.state.doc, target)!) } }, storedMarks: null };
        this.showSelection();
        this.queueTools();
        return true;
      }
      if (back) return false;
      const grown = insertRow(cell.table, cell.at, 'after');
      const doc = setBlock(e.state.doc, cell.path, grown.table);
      const path = firstTextInCell(doc, cell.path, grown.focus.row, grown.focus.cell)!;
      return this.apply({ doc, selection: { anchor: { path, offset: 0 }, head: { path, offset: 0 } }, storedMarks: null }, 'other');
    }
    const block = blockAt(e.state.doc, e.state.selection.head.path);
    if (block?.list) return this.apply(changeIndent(e.state, back ? -1 : 1), 'other') || true;
    return false;
  }

  // The clipboard and dragging.

  private paste(ev: ClipboardEvent): void {
    ev.preventDefault();
    if (!this.editable) return;
    this.readSelection();
    const data = ev.clipboardData;
    if (!data) return;
    const html = data.getData('text/html');
    const files = Array.from(data.files ?? []).filter((file) => file.type.startsWith('image/'));
    if (!html && files.length) {
      void this.insertFiles(files);
      return;
    }
    const block = blockAt(this.editor.state.doc, this.editor.state.selection.head.path);
    if (block?.type === 'code' || !html) {
      const value = data.getData('text/plain');
      if (!value) return;
      this.apply(block?.type === 'code' ? insertText(this.editor.state, value.replace(/\r\n?/g, '\n')) : insertBlocks(this.editor.state, textBlocks(value)), 'other', ev);
      return;
    }
    this.apply(insertBlocks(this.editor.state, readDoc(readHtml(html), this.readOptions).blocks), 'other', ev);
  }

  private copy(ev: ClipboardEvent, cut: boolean): void {
    this.readSelection();
    const e = this.editor;
    const blocks = selectedBlocks(e.state);
    if (!blocks.length || !ev.clipboardData) return;
    ev.preventDefault();
    ev.clipboardData.setData('text/html', writeHtml({ blocks }, this.writeOptions));
    ev.clipboardData.setData('text/plain', plainText(blocks));
    if (cut && this.editable) this.apply(deleteSelection(e.state), 'other', ev);
  }

  private drop(ev: DragEvent): void {
    const e = this.editor;
    ev.preventDefault();
    const dragged = e.dragged;
    e.dragged = null;
    if (!this.editable || !ev.dataTransfer) return;
    const point = pointFromCoordinates(this.controlPart, ev.clientX, ev.clientY);
    const at = point ? e.view.fromDom(point) : null;
    if (!at) return;
    const files = Array.from(ev.dataTransfer.files ?? []).filter((file) => file.type.startsWith('image/'));
    if (files.length) {
      e.state = { ...e.state, selection: { anchor: at, head: at }, storedMarks: null };
      void this.insertFiles(files);
      return;
    }
    const html = ev.dataTransfer.getData('text/html');
    const text = ev.dataTransfer.getData('text/plain');
    const blocks = html ? readDoc(readHtml(html), this.readOptions).blocks : text ? textBlocks(text) : [];
    if (!blocks.length) return;
    let s = e.state;
    if (dragged && !isCollapsed(dragged)) {
      // A move within the editor: the dragged text goes from where it was, the drop place kept where it is.
      const [from, to] = ordered(dragged);
      if (comparePos(at, from) > 0 && comparePos(at, to) < 0) return;
      if (comparePos(at, to) >= 0) {
        s = insertBlocks({ ...s, selection: { anchor: at, head: at } }, blocks);
        const after = s.selection;
        s = { ...deleteRange(s, from, to), selection: after };
        this.apply({ ...s, selection: this.clamped(s.doc, after) }, 'other', ev);
        return;
      }
      s = deleteRange(s, from, to);
      this.apply(insertBlocks({ ...s, selection: { anchor: at, head: at } }, blocks), 'other', ev);
      return;
    }
    this.apply(insertBlocks({ ...s, selection: { anchor: at, head: at } }, blocks), 'other', ev);
  }

  private clamped(doc: Doc, selection: Selection): Selection {
    const head = blockAt(doc, selection.head.path) ? selection.head : this.firstPos();
    return { anchor: head, head };
  }

  /** Image files put in at the caret: uploaded by the app, else as `data:` addresses when they are allowed. */
  private async insertFiles(files: File[]): Promise<void> {
    const e = this.editor;
    for (const file of files) {
      const url = await e.dialogs.fileToAddress(file);
      const src = url ? imageAddress(url, true) : null;
      if (!src || this.isDisposed) continue;
      this.apply(insertInlines(e.state, [{ kind: 'image', src, alt: '', marks: {} }]), 'other');
    }
  }
}
