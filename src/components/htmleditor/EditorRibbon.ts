/**
 * The ribbon of an `HtmlEditor`, its toolbar's alternative: the same commands in tabs and groups (Home, Insert, View,
 * and a Table tab of its context while the caret is in a table), their texts in the kit's language, their state for
 * the selection.
 */
import type { ComponentBase } from '@motifx/core';
import { uiLocale } from '../../core/ui-locale';
import { RibbonMenu } from '../ribbonmenu/RibbonMenu';
import type { RibbonCommand } from '../ribbonmenu/ribbon-command';
import type { RibbonCommandSize } from '../ribbonmenu/ribbon-command-size';
import type { RibbonGalleryItem } from '../ribbonmenu/ribbon-gallery-item';
import type { RibbonGroup } from '../ribbonmenu/ribbon-group';
import type { RibbonTab } from '../ribbonmenu/ribbon-tab';
import { commandText, ICONS, type ToolbarState } from './EditorToolbar';
import type { HtmlEditorCommand } from './html-editor-command';
import { cellAt, canRun, isActive } from './model/commands';

type Run = (command: HtmlEditorCommand) => void;

const STYLES: HtmlEditorCommand[] = ['paragraph', 'heading1', 'heading2', 'heading3', 'codeBlock'];

export class EditorRibbon {
  readonly ribbon: RibbonMenu;
  private readonly commands = new Map<HtmlEditorCommand, RibbonCommand>();
  private readonly groups = new Map<string, RibbonGroup>();
  private readonly tabs = new Map<string, RibbonTab>();
  private readonly styles: RibbonCommand;
  private readonly styleItems: Map<HtmlEditorCommand, RibbonGalleryItem>;

  constructor(holder: ComponentBase, run: Run) {
    const command = (name: HtmlEditorCommand, size: RibbonCommandSize = 'small', toggle = false): RibbonCommand => {
      const item: RibbonCommand = { key: name, type: toggle ? 'toggle' : 'button', glyph: ICONS[name], size, click: () => run(name) };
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
    this.styles = { key: 'styles', type: 'gallery', columns: 3, items: [...this.styleItems.values()], value: 'paragraph', click: (e) => e.item && run(e.item.key as HtmlEditorCommand) };
    const home = tab('home', [
      group('history', [command('undo', 'medium'), command('redo', 'medium')]),
      group('font', [
        row('marks', [command('bold', 'small', true), command('italic', 'small', true), command('underline', 'small', true), command('strike', 'small', true)]),
        row('more', [command('code', 'small', true), command('subscript', 'small', true), command('superscript', 'small', true), command('clearFormat')]),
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
    this.ribbon.refresh();
  }

  /** Shows which toggles are on and which commands can run, for the selection; the Table tab while in a table. */
  drawState({ state, canUndo, canRedo, source, editable }: ToolbarState): void {
    const usable = editable && !source;
    for (const [name, item] of this.commands) {
      if (name === 'source') {
        item.pressed = source;
        item.enabled = editable;
        continue;
      }
      if (name === 'undo') item.enabled = usable && canUndo;
      else if (name === 'redo') item.enabled = usable && canRedo;
      else item.enabled = usable && canRun(state, name);
      if (item.type === 'toggle') item.pressed = !source && isActive(state, name);
    }
    let style: HtmlEditorCommand = 'paragraph';
    for (const name of STYLES) if (isActive(state, name)) style = name;
    this.styles.value = style;
    this.styles.enabled = usable;
    this.tabs.get('table')!.visible = usable && !!cellAt(state);
    this.ribbon.refresh();
  }
}
