/** The toolbar of an `HtmlEditor`: its items, their texts in the kit's language, and their state for the selection. */
import type { ComponentBase } from '@motifx/core';
import { loose, part } from '../../core/draw-parts';
import { glyph } from '../../core/glyphs';
import { css } from '../../core/part-writes';
import { uiLocale } from '../../core/ui-locale';
import type { MenuItem } from '../../parts/menu/menu-item';
import { Toolbar } from '../toolbar/Toolbar';
import type { ToolbarItem } from '../toolbar/toolbar-item';
import type { HtmlEditorCommand } from './html-editor-command';
import { canRun, isActive, STYLES, styleValue, valueOf } from './model/commands';
import type { EditorState } from './model/edit';
import { fontName, writeColor } from './model/style-values';

/** What the toolbar shows the state of. */
export interface ToolbarState {
  readonly state: EditorState;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
  /** The HTML source shows instead of the text. */
  readonly source: boolean;
  /** The editor can be changed (not read-only). */
  readonly editable: boolean;
}

/** What the toolbar and the ribbon ask the editor for, beside the state. */
export interface BarOptions {
  /** The fonts its list offers: font family lists, as CSS writes them. */
  fonts(): readonly string[];
  /** The sizes its list offers: CSS font sizes. */
  sizes(): readonly string[];
  /** Whether the editor keeps the color, the font and the size of text: without them their commands are not shown. */
  styles(): boolean;
}

/** Runs a command; a style command with its value (`null` takes the style off, none asks the user for a color). */
export type Run = (command: HtmlEditorCommand, value?: string | null) => void;

export type ColorCommand = 'textColor' | 'backColor';
export type ListCommand = 'fontFamily' | 'fontSize';

export const COLOR_COMMANDS: readonly ColorCommand[] = ['textColor', 'backColor'];
export const LIST_COMMANDS: readonly ListCommand[] = ['fontFamily', 'fontSize'];

const BLOCK_STYLES: HtmlEditorCommand[] = ['paragraph', 'heading1', 'heading2', 'heading3', 'codeBlock'];
const ALIGNS: HtmlEditorCommand[] = ['alignLeft', 'alignCenter', 'alignRight', 'alignJustify'];
const TABLE_EDITS: HtmlEditorCommand[] = ['rowAbove', 'rowBelow', 'columnBefore', 'columnAfter', 'deleteRow', 'deleteColumn', 'headerRow', 'deleteTable'];

/** The glyph of each command (the kit's set). */
export const ICONS: Partial<Record<HtmlEditorCommand, string>> = {
  undo: 'undo',
  redo: 'redo',
  bold: 'bold',
  italic: 'italic',
  underline: 'underline',
  strike: 'strikethrough',
  code: 'code',
  subscript: 'subscript',
  superscript: 'superscript',
  textColor: 'text-color',
  backColor: 'text-background',
  bulletList: 'list-bullet',
  numberList: 'list-number',
  outdent: 'outdent',
  indent: 'indent',
  alignLeft: 'align-left',
  alignCenter: 'align-center',
  alignRight: 'align-right',
  alignJustify: 'align-justify',
  link: 'link',
  unlink: 'unlink',
  image: 'image',
  table: 'table',
  quote: 'quote',
  rule: 'rule',
  clearFormat: 'clear-format',
  source: 'html',
  codeBlock: 'code-block',
};

/** A command's glyph, as a function: the toolbar's "more" menu draws its own copy. */
function iconOf(command: HtmlEditorCommand): (() => ComponentBase) | undefined {
  const name = ICONS[command];
  return name ? () => glyph(name) : undefined;
}

/**
 * The icon of a color command: its glyph over a line in the color the selected text has (`null`: none, and the line
 * shows its frame alone). A function, as every icon a bar draws more than once.
 */
export function colorIcon(command: ColorCommand, color: string | null): () => ComponentBase {
  return () => {
    const icon = loose<HTMLSpanElement>('span', 'mx-html-editor__color-icon');
    icon.controls.add(glyph(ICONS[command]!));
    const line = part(icon, 'span', 'mx-html-editor__color-mark');
    css(line, '--_color', color ? writeColor(color) : '');
    return icon;
  };
}

/** The choices of a list of fonts or sizes by the value each gives, as the document keeps it; `null` is the choice that takes the style off. */
export function listChoices(command: ListCommand, values: readonly string[]): Map<string | null, string> {
  const s = uiLocale.strings;
  const choices = new Map<string | null, string>([[null, command === 'fontFamily' ? s.htmlEditorDefaultFont : s.htmlEditorDefaultSize]]);
  for (const value of values) {
    const read = styleValue(STYLES[command]!, value);
    if (read && !choices.has(read)) choices.set(read, listText(command, read));
  }
  return choices;
}

/** What a list shows for a value: a font by its first family, a size as it is. */
export function listText(command: ListCommand, value: string): string {
  return command === 'fontFamily' ? fontName(value) : value;
}

/**
 * Writes fields of a bar's items and remembers whether any had another value. The state is drawn with every key and
 * every move of the caret, and most of them change nothing on the bar: it is asked to read its items again only when
 * one did.
 */
export function fieldWrites(): { set<T extends object, K extends keyof T>(item: T, name: K, value: T[K]): void; changed(): boolean } {
  let changed = false;
  return {
    set(item, name, value) {
      if (item[name] === value) return;
      item[name] = value;
      changed = true;
    },
    changed: () => changed,
  };
}

/** A command's name in the kit's language. */
export function commandText(command: HtmlEditorCommand): string {
  const s = uiLocale.strings;
  switch (command) {
    case 'undo':
      return s.htmlEditorUndo;
    case 'redo':
      return s.htmlEditorRedo;
    case 'paragraph':
      return s.htmlEditorParagraph;
    case 'heading1':
    case 'heading2':
    case 'heading3':
      return uiLocale.text('htmlEditorHeading', { level: Number(command.slice(-1)) });
    case 'codeBlock':
      return s.htmlEditorCodeBlock;
    case 'bold':
      return s.htmlEditorBold;
    case 'italic':
      return s.htmlEditorItalic;
    case 'underline':
      return s.htmlEditorUnderline;
    case 'strike':
      return s.htmlEditorStrike;
    case 'code':
      return s.htmlEditorCode;
    case 'subscript':
      return s.htmlEditorSubscript;
    case 'superscript':
      return s.htmlEditorSuperscript;
    case 'textColor':
      return s.htmlEditorTextColor;
    case 'backColor':
      return s.htmlEditorBackColor;
    case 'fontFamily':
      return s.htmlEditorFontFamily;
    case 'fontSize':
      return s.htmlEditorFontSize;
    case 'bulletList':
      return s.htmlEditorBulletList;
    case 'numberList':
      return s.htmlEditorNumberList;
    case 'indent':
      return s.htmlEditorIndent;
    case 'outdent':
      return s.htmlEditorOutdent;
    case 'alignLeft':
      return s.htmlEditorAlignLeft;
    case 'alignCenter':
      return s.htmlEditorAlignCenter;
    case 'alignRight':
      return s.htmlEditorAlignRight;
    case 'alignJustify':
      return s.htmlEditorAlignJustify;
    case 'link':
      return s.htmlEditorLink;
    case 'unlink':
      return s.htmlEditorLinkRemove;
    case 'image':
      return s.htmlEditorImage;
    case 'table':
      return s.htmlEditorInsertTable;
    case 'rowAbove':
      return s.htmlEditorRowAbove;
    case 'rowBelow':
      return s.htmlEditorRowBelow;
    case 'columnBefore':
      return s.htmlEditorColumnBefore;
    case 'columnAfter':
      return s.htmlEditorColumnAfter;
    case 'deleteRow':
      return s.htmlEditorDeleteRow;
    case 'deleteColumn':
      return s.htmlEditorDeleteColumn;
    case 'deleteTable':
      return s.htmlEditorDeleteTable;
    case 'headerRow':
      return s.htmlEditorHeaderRow;
    case 'quote':
      return s.htmlEditorQuote;
    case 'rule':
      return s.htmlEditorRule;
    case 'clearFormat':
      return s.htmlEditorClearFormat;
    case 'source':
      return s.htmlEditorSource;
  }
}

export class EditorToolbar {
  readonly bar: Toolbar;
  private readonly buttons = new Map<HtmlEditorCommand, ToolbarItem>();
  private readonly styleMenu: Map<HtmlEditorCommand, MenuItem>;
  private readonly alignMenu: Map<HtmlEditorCommand, MenuItem>;
  private readonly tableMenu: Map<HtmlEditorCommand, MenuItem>;
  private readonly styleItem: ToolbarItem;
  private readonly alignItem: ToolbarItem;
  private readonly tableItem: ToolbarItem;
  private readonly lists: Record<ListCommand, { item: ToolbarItem; menu: Map<string | null, MenuItem> }>;
  /** The color each color command's icon was last drawn with. */
  private readonly colors: Record<ColorCommand, string | null> = { textColor: null, backColor: null };
  private align: HtmlEditorCommand = 'alignLeft';

  constructor(holder: ComponentBase, private readonly run: Run, private readonly options: BarOptions) {
    const button = (command: HtmlEditorCommand, toggle = false): ToolbarItem => {
      const item: ToolbarItem = { key: command, type: toggle ? 'toggle' : 'button', icon: iconOf(command), display: 'icon', click: () => run(command) };
      this.buttons.set(command, item);
      return item;
    };
    const menuOf = (commands: HtmlEditorCommand[], group?: string): Map<HtmlEditorCommand, MenuItem> =>
      new Map(commands.map((command) => [command, { key: command, group, icon: group === 'align' ? iconOf(command) : undefined, click: () => run(command) } as MenuItem]));
    const separator = (key: string): ToolbarItem => ({ key, type: 'separator' });
    this.styleMenu = menuOf(BLOCK_STYLES, 'style');
    this.alignMenu = menuOf(ALIGNS, 'align');
    this.tableMenu = menuOf(['table', ...TABLE_EDITS]);
    for (const command of ['rowAbove', 'deleteRow', 'headerRow'] as const) this.tableMenu.get(command)!.beginGroup = true;
    this.styleItem = { key: 'style', type: 'menu', menu: [...this.styleMenu.values()], overflow: 'never' };
    this.alignItem = { key: 'align', type: 'menu', icon: iconOf('alignLeft'), display: 'icon', menu: [...this.alignMenu.values()] };
    this.tableItem = { key: 'table', type: 'menu', icon: iconOf('table'), display: 'icon', menu: [...this.tableMenu.values()] };
    this.lists = {
      fontFamily: { item: { key: 'fontFamily', type: 'menu', menu: [] }, menu: new Map() },
      fontSize: { item: { key: 'fontSize', type: 'menu', menu: [] }, menu: new Map() },
    };
    // The same object the map holds: its state is written on it.
    const color = (command: ColorCommand): ToolbarItem => {
      const item = button(command);
      item.icon = colorIcon(command, null);
      return item;
    };
    // In the order they are used most: where the bar is narrow, the items at its end are the ones that move into
    // its "more" menu, so the marks used least stand after the lists and the links.
    const items: ToolbarItem[] = [
      button('undo'),
      button('redo'),
      separator('s1'),
      this.styleItem,
      this.lists.fontFamily.item,
      this.lists.fontSize.item,
      separator('s2'),
      button('bold', true),
      button('italic', true),
      button('underline', true),
      color('textColor'),
      color('backColor'),
      separator('s3'),
      button('bulletList', true),
      button('numberList', true),
      button('outdent'),
      button('indent'),
      this.alignItem,
      separator('s4'),
      button('link', true),
      button('image'),
      this.tableItem,
      separator('s5'),
      button('strike', true),
      button('code', true),
      button('subscript', true),
      button('superscript', true),
      separator('s6'),
      button('quote', true),
      button('rule'),
      separator('s7'),
      button('clearFormat'),
      button('source', true),
    ];
    this.bar = new Toolbar({ size: 'sm', items });
    this.bar.class.add('mx-html-editor__toolbar');
    holder.controls.add(this.bar);
    this.drawTexts();
  }

  /** Writes the texts in the kit's language. */
  drawTexts(): void {
    const s = uiLocale.strings;
    for (const [command, item] of this.buttons) item.text = commandText(command);
    for (const [command, item] of [...this.styleMenu, ...this.alignMenu, ...this.tableMenu]) item.text = commandText(command);
    this.alignItem.text = s.htmlEditorAlign;
    this.tableItem.text = s.htmlEditorTable;
    this.bar.text = s.htmlEditorToolbar;
    this.drawLists();
  }

  /** The lists of fonts and sizes, from what the editor offers now; their first choice takes the style off. */
  drawLists(): void {
    for (const command of LIST_COMMANDS) {
      const list = this.lists[command];
      list.menu = new Map();
      for (const [value, text] of listChoices(command, command === 'fontFamily' ? this.options.fonts() : this.options.sizes())) {
        list.menu.set(value, { key: value ?? 'default', group: command, text, beginGroup: list.menu.size === 1, click: () => this.run(command, value) });
      }
      list.item.menu = [...list.menu.values()];
      list.item.hint = commandText(command);
    }
    this.bar.refresh();
  }

  /** Shows which toggles are on and which commands can run, for the selection. */
  drawState({ state, canUndo, canRedo, source, editable }: ToolbarState): void {
    const { set, changed } = fieldWrites();
    const usable = editable && !source;
    for (const [command, item] of this.buttons) {
      if (command === 'source') {
        set(item, 'pressed', source);
        set(item, 'enabled', editable);
        continue;
      }
      if (command === 'undo') set(item, 'enabled', usable && canUndo);
      else if (command === 'redo') set(item, 'enabled', usable && canRedo);
      else set(item, 'enabled', usable && canRun(state, command));
      if (item.type === 'toggle') set(item, 'pressed', !source && isActive(state, command));
    }
    let style = BLOCK_STYLES[0];
    for (const [command, item] of this.styleMenu) {
      const on = isActive(state, command);
      set(item, 'checked', on);
      if (on) style = command;
    }
    set(this.styleItem, 'text', commandText(style));
    set(this.styleItem, 'enabled', usable);
    let align = ALIGNS[0];
    for (const [command, item] of this.alignMenu) {
      const on = isActive(state, command);
      set(item, 'checked', on);
      if (on) align = command;
    }
    if (align !== this.align) {
      this.align = align;
      set(this.alignItem, 'icon', iconOf(align));
    }
    set(this.alignItem, 'enabled', usable);
    for (const [command, item] of this.tableMenu) {
      set(item, 'enabled', canRun(state, command));
      if (command === 'headerRow') set(item, 'checked', isActive(state, 'headerRow'));
    }
    set(this.tableItem, 'enabled', usable);
    const styles = this.options.styles();
    for (const command of LIST_COMMANDS) {
      const { item, menu } = this.lists[command];
      // `undefined`: the selection has several values, and no choice is the one.
      const value = valueOf(state, command);
      for (const [choice, entry] of menu) set(entry, 'checked', value !== undefined && choice === value);
      set(item, 'text', value ? listText(command, value) : commandText(command));
      set(item, 'enabled', usable && canRun(state, command));
      set(item, 'visible', styles);
    }
    for (const command of COLOR_COMMANDS) {
      const item = this.buttons.get(command)!;
      set(item, 'visible', styles);
      const value = valueOf(state, command) ?? null;
      if (value === this.colors[command]) continue;
      this.colors[command] = value;
      set(item, 'icon', colorIcon(command, value));
    }
    if (changed()) this.bar.refresh();
  }
}
