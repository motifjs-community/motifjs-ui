/**
 * The ribbon of an `HtmlEditor`, its toolbar's alternative: the same commands in tabs and groups (Home, Insert, View,
 * and a Table tab of its context while the caret is in a table), their texts in the kit's language, their state for
 * the selection.
 */
import { reactive, type ComponentBase } from '@motifx/core';
import { loose } from '../../core/draw-parts';
import { uiLocale } from '../../core/ui-locale';
import { DropDown } from '../dropdown/DropDown';
import { RibbonMenu } from '../ribbonmenu/RibbonMenu';
import type { RibbonCommand } from '../ribbonmenu/ribbon-command';
import type { RibbonCommandSize } from '../ribbonmenu/ribbon-command-size';
import type { RibbonGalleryItem } from '../ribbonmenu/ribbon-gallery-item';
import type { RibbonGroup } from '../ribbonmenu/ribbon-group';
import type { RibbonTab } from '../ribbonmenu/ribbon-tab';
import { COLOR_COMMANDS, colorIcon, commandText, fieldWrites, ICONS, LIST_COMMANDS, listChoices, listText, type BarOptions, type ColorCommand, type ListCommand, type Run, type ToolbarState } from './EditorToolbar';
import type { HtmlEditorCommand } from './html-editor-command';
import { cellAt, canRun, isActive, valueOf } from './model/commands';

const STYLES: HtmlEditorCommand[] = ['paragraph', 'heading1', 'heading2', 'heading3', 'codeBlock'];

/** A choice of a list of fonts or sizes: the value as the document keeps it, and what the list shows for it. */
interface Choice {
  value: string;
  text: string;
}

export class EditorRibbon {
  readonly ribbon: RibbonMenu;
  private readonly commands = new Map<HtmlEditorCommand, RibbonCommand>();
  private readonly groups = new Map<string, RibbonGroup>();
  private readonly tabs = new Map<string, RibbonTab>();
  private readonly styles: RibbonCommand;
  private readonly styleItems: Map<HtmlEditorCommand, RibbonGalleryItem>;
  /** The lists of fonts and sizes: drop-downs, side by side in the first row of the Font group. */
  private readonly lists: Record<ListCommand, DropDown<Choice, string>>;
  private readonly listsCommand: RibbonCommand;
  /** The color each color command's icon was last drawn with. */
  private readonly colors: Record<ColorCommand, string | null> = { textColor: null, backColor: null };
  /**
   * Which toggles are on for the selection. Each toggle reads its own from here, as a function: a ribbon toggle given
   * a plain value keeps the state its own clicks give it, and would show the last click instead of the selection.
   */
  private readonly on = reactive<Partial<Record<HtmlEditorCommand, boolean>>>({});
  /** The block style of the selection, which the gallery of styles marks: read by it as a function, as the toggles. */
  private readonly shown = reactive<{ style: HtmlEditorCommand }>({ style: 'paragraph' });

  constructor(holder: ComponentBase, private readonly run: Run, private readonly options: BarOptions) {
    const command = (name: HtmlEditorCommand, size: RibbonCommandSize = 'small', toggle = false): RibbonCommand => {
      const item: RibbonCommand = { key: name, type: toggle ? 'toggle' : 'button', glyph: ICONS[name], size, click: () => run(name) };
      if (toggle) {
        this.on[name] = false;
        item.pressed = () => !!this.on[name];
      }
      this.commands.set(name, item);
      return item;
    };
    const row = (key: string, commands: RibbonCommand[]): RibbonCommand => ({ key, type: 'row', commands });
    const group = (key: string, commands: RibbonCommand[]): RibbonGroup => {
      const item: RibbonGroup = { key, text: '', commands };
      this.groups.set(key, item);
      return item;
    };
    const tab = (key: string, groups: RibbonGroup[], extra: Partial<RibbonTab> = {}): RibbonTab => {
      const item: RibbonTab = { key, text: '', groups, ...extra };
      this.tabs.set(key, item);
      return item;
    };
    this.styleItems = new Map(STYLES.map((name) => [name, { key: name, text: '' }]));
    this.styles = { key: 'styles', type: 'gallery', columns: 3, items: [...this.styleItems.values()], value: () => this.shown.style, click: (e) => e.item && run(e.item.key as HtmlEditorCommand) };
    // A choice the user made gives the style; clearing a list takes it off. What the state writes into a list is no choice.
    const list = (name: ListCommand, className: string): DropDown<Choice, string> => {
      const box = new DropDown<Choice, string>({ labelMode: 'hidden', size: 'sm', stretch: false, clearButton: true, matchWidth: false, onValueChanged: (e) => e.byUser && run(name, e.value) });
      box.class.add(className);
      return box;
    };
    this.lists = { fontFamily: list('fontFamily', 'mx-html-editor__font-list'), fontSize: list('fontSize', 'mx-html-editor__size-list') };
    const lists = loose<HTMLDivElement>('div', 'mx-html-editor__lists');
    lists.controls.add(this.lists.fontFamily, this.lists.fontSize);
    this.listsCommand = { key: 'lists', type: 'content', content: () => lists };
    // The same object the map holds: its state is written on it.
    const color = (name: ColorCommand): RibbonCommand => {
      const item = command(name);
      item.glyph = undefined;
      item.icon = colorIcon(name, null);
      return item;
    };
    const home = tab('home', [
      group('history', [command('undo', 'medium'), command('redo', 'medium')]),
      group('font', [
        this.listsCommand,
        row('marks', [command('bold', 'small', true), command('italic', 'small', true), command('underline', 'small', true), command('strike', 'small', true), color('textColor')]),
        row('more', [color('backColor'), command('code', 'small', true), command('subscript', 'small', true), command('superscript', 'small', true), command('clearFormat')]),
      ]),
      group('paragraph', [
        row('lists', [command('bulletList', 'small', true), command('numberList', 'small', true), command('outdent'), command('indent')]),
        row('align', [command('alignLeft', 'small', true), command('alignCenter', 'small', true), command('alignRight', 'small', true), command('alignJustify', 'small', true)]),
      ]),
      group('styles', [this.styles]),
    ]);
    const insert = tab('insert', [
      group('links', [command('link', 'large', true)]),
      group('media', [command('image', 'large')]),
      group('tables', [command('table', 'large')]),
      group('blocks', [command('quote', 'medium', true), command('rule', 'medium'), command('codeBlock', 'medium', true)]),
    ]);
    const table = tab(
      'table',
      [
        group('rows', [command('rowAbove', 'medium'), command('rowBelow', 'medium')]),
        group('columns', [command('columnBefore', 'medium'), command('columnAfter', 'medium')]),
        group('delete', [command('deleteRow', 'medium'), command('deleteColumn', 'medium'), command('deleteTable', 'medium')]),
        group('options', [command('headerRow', 'medium', true)]),
      ],
      { visible: false },
    );
    const view = tab('view', [group('source', [command('source', 'large', true)])]);
    this.ribbon = new RibbonMenu({ items: [home, insert, table, view] });
    this.ribbon.class.add('mx-html-editor__ribbon');
    holder.controls.add(this.ribbon);
    this.drawTexts();
  }

  /** Writes the texts in the kit's language. */
  drawTexts(): void {
    const s = uiLocale.strings;
    for (const [name, item] of this.commands) item.text = name === 'table' ? s.htmlEditorTable : commandText(name);
    for (const [name, item] of this.styleItems) item.text = commandText(name);
    this.styles.text = s.htmlEditorTextStyle;
    const groups: Record<string, string> = {
      history: s.htmlEditorGroupHistory,
      font: s.htmlEditorGroupFont,
      paragraph: s.htmlEditorGroupParagraph,
      styles: s.htmlEditorGroupStyles,
      links: s.htmlEditorGroupLinks,
      media: s.htmlEditorGroupMedia,
      tables: s.htmlEditorTable,
      blocks: s.htmlEditorGroupBlocks,
      rows: s.htmlEditorTableRows,
      columns: s.htmlEditorTableColumns,
      delete: s.htmlEditorGroupDelete,
      options: s.htmlEditorGroupOptions,
      source: s.htmlEditorSource,
    };
    for (const [key, item] of this.groups) item.text = groups[key];
    const tabs: Record<string, string> = { home: s.htmlEditorTabHome, insert: s.htmlEditorTabInsert, table: s.htmlEditorTable, view: s.htmlEditorTabView };
    for (const [key, item] of this.tabs) item.text = tabs[key];
    this.tabs.get('table')!.context = s.htmlEditorTable;
    this.ribbon.label = s.htmlEditorToolbar;
    this.drawLists();
  }

  /** The lists of fonts and sizes, from what the editor offers now; their first choice takes the style off. */
  drawLists(): void {
    for (const name of LIST_COMMANDS) {
      const choices: Choice[] = [];
      for (const [value, text] of listChoices(name, name === 'fontFamily' ? this.options.fonts() : this.options.sizes())) if (value !== null) choices.push({ value, text });
      this.lists[name].items = choices;
      this.lists[name].label = commandText(name);
    }
    this.ribbon.refresh();
  }

  /** Shows which toggles are on and which commands can run, for the selection; the Table tab while in a table. */
  drawState({ state, canUndo, canRedo, source, editable }: ToolbarState): void {
    const { set, changed } = fieldWrites();
    const usable = editable && !source;
    for (const [name, item] of this.commands) {
      if (name === 'source') {
        this.on.source = source;
        set(item, 'enabled', editable);
        continue;
      }
      if (name === 'undo') set(item, 'enabled', usable && canUndo);
      else if (name === 'redo') set(item, 'enabled', usable && canRedo);
      else set(item, 'enabled', usable && canRun(state, name));
      if (item.type === 'toggle') this.on[name] = !source && isActive(state, name);
    }
    let style: HtmlEditorCommand = 'paragraph';
    for (const name of STYLES) if (isActive(state, name)) style = name;
    this.shown.style = style;
    set(this.styles, 'enabled', usable);
    set(this.tabs.get('table')!, 'visible', usable && !!cellAt(state));
    const styles = this.options.styles();
    set(this.listsCommand, 'visible', styles);
    for (const name of LIST_COMMANDS) {
      const box = this.lists[name];
      // `undefined`: the selection has several values. A value that is not a choice of the list shows by its name.
      const value = valueOf(state, name) ?? null;
      const choice = value !== null && (box.items as readonly Choice[]).some((item) => item.value === value);
      box.value = choice ? value : null;
      box.placeholder = value && !choice ? listText(name, value) : commandText(name);
      box.enabled = usable && canRun(state, name);
    }
    for (const name of COLOR_COMMANDS) {
      const command = this.commands.get(name)!;
      set(command, 'visible', styles);
      const value = valueOf(state, name) ?? null;
      if (value === this.colors[name]) continue;
      this.colors[name] = value;
      set(command, 'icon', colorIcon(name, value));
    }
    if (changed()) this.ribbon.refresh();
  }
}
