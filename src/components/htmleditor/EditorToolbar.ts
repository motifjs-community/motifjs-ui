/** The toolbar of an `HtmlEditor`: its items, their texts in the kit's language, and their state for the selection. */
import type { ComponentBase } from '@motifx/core';
import { glyph } from '../../core/glyphs';
import { uiLocale } from '../../core/ui-locale';
import type { MenuItem } from '../../parts/menu/menu-item';
import { Toolbar } from '../toolbar/Toolbar';
import type { ToolbarItem } from '../toolbar/toolbar-item';
import type { HtmlEditorCommand } from './html-editor-command';
import { canRun, isActive } from './model/commands';
import type { EditorState } from './model/edit';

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

type Run = (command: HtmlEditorCommand) => void;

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
  private align: HtmlEditorCommand = 'alignLeft';

  constructor(holder: ComponentBase, run: Run) {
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
    const items: ToolbarItem[] = [
      button('undo'),
      button('redo'),
      separator('s1'),
      this.styleItem,
      separator('s2'),
      button('bold', true),
      button('italic', true),
      button('underline', true),
      button('strike', true),
      button('code', true),
      button('subscript', true),
      button('superscript', true),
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
      button('quote', true),
      button('rule'),
      separator('s5'),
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
    this.bar.refresh();
  }

  /** Shows which toggles are on and which commands can run, for the selection. */
  drawState({ state, canUndo, canRedo, source, editable }: ToolbarState): void {
    for (const [command, item] of this.buttons) {
      if (command === 'source') {
        item.pressed = source;
        item.enabled = editable;
        continue;
      }
      const usable = editable && !source;
      if (command === 'undo') item.enabled = usable && canUndo;
      else if (command === 'redo') item.enabled = usable && canRedo;
      else item.enabled = usable && canRun(state, command);
      if (item.type === 'toggle') item.pressed = !source && isActive(state, command);
    }
    let style = BLOCK_STYLES[0];
    for (const [command, item] of this.styleMenu) {
      item.checked = isActive(state, command);
      if (item.checked) style = command;
    }
    this.styleItem.text = commandText(style);
    this.styleItem.enabled = editable && !source;
    let align = ALIGNS[0];
    for (const [command, item] of this.alignMenu) {
      item.checked = isActive(state, command);
      if (item.checked) align = command;
    }
    if (align !== this.align) {
      this.align = align;
      this.alignItem.icon = iconOf(align);
    }
    this.alignItem.enabled = editable && !source;
    for (const [command, item] of this.tableMenu) {
      item.enabled = canRun(state, command);
      if (command === 'headerRow') item.checked = isActive(state, 'headerRow');
    }
    this.tableItem.enabled = editable && !source;
    this.bar.refresh();
  }
}
