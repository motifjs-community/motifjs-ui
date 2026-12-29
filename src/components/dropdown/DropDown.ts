import type { Bind, ComponentBase, IBaseProp } from '@motifx/core';
import { put } from '../../core/part-writes';
import { follow } from '../../core/follow';
import { functionValue } from '../../core/function-value';
import type { IconSource } from '../../core/icon-source';
import { uiLocale } from '../../core/ui-locale';
import type { ItemField } from '../../parts/list/item-field';
import { gatherGroups } from '../../parts/list/gather-groups';
import { groupReader } from '../../parts/list/group-reader';
import { OptionList } from '../../parts/list/OptionList';
import type { OptionParts } from '../../parts/list/option-parts';
import { givenList } from '../../core/given-field';
import { readItemField } from '../../parts/list/read-item-field';
import type { Popup } from '../../parts/popup/Popup';
import { TextBox } from '../textbox/TextBox';
import type { DropDownProps } from './drop-down-props';
import { DropField } from './DropField';
import { onLanguage } from '../../core/on-language';
import { foldText } from '../../core/fold-text';

const OWN = ['searchEnabled', 'searchMode', 'searchDelay'] as const;

/** Props whose value may be a function of its own. */
const FUNCTIONS = ['iconField', 'groupField', 'enabledField', 'itemTemplate'] as const;

/** Props the open list depends on. */
const LIST_LOOK = ['textField', 'normalizeKey', 'iconField', 'groupField', 'enabledField', 'searchMode', 'itemTemplate', 'optionDrawer'] as const;

type Template<T> = ((item: T, host: ComponentBase<HTMLElement>) => (() => void) | void) | null;

type OptionDrawer<T> = ((item: T, option: OptionParts) => (() => void) | void) | null;

const PARTS = Symbol('mx.dropdown');

interface Parts<T> {
  list: OptionList<T> | null;
  search: TextBox | null;
  stopList: (() => void) | null;
  /** What the open list was drawn from: drawn again only when it changes. */
  listShown?: unknown[];
  filter: string;
  /** The drawer the rows are drawn with: the list draws its rows again only when it changes. */
  drawnWith?: { drawer: OptionDrawer<T> | undefined; draw: OptionList<T>['draw'] };
  timer: ReturnType<typeof setTimeout> | undefined;
}

/**
 * Selects one item from a list (the APG select-only combobox). The field shows the selected item, the
 * list opens below it with the keyboard or a click, and it can be searched. Items are plain values,
 * `DropDownItem` objects or custom objects read through `textField` / `valueField`.
 *
 * With a data source, a value that is not on a loaded page is requested by key. In the meantime, the field shows
 * `valueText` if provided, and otherwise it waits (a spinner replaces the arrow and the list stays closed).
 * A key that the source does not have is displayed as is and marked.
 *
 * @example
 * <DropDown label="&City" items={['Ankara', 'İstanbul', 'İzmir']} x-model={() => this.form.city} />
 * <DropDown label="Country" items={() => this.countries} textField="name" valueField="code" searchEnabled />
 */
export class DropDown<T = unknown, V = unknown> extends DropField<T, V, DropDownProps<T, V>> {
  constructor(props?: IBaseProp<DropDownProps<T, V>>) {
    super(props);
    const own = (this.props ?? {}) as DropDownProps<T, V>;
    for (const name of OWN) if (own[name] !== undefined) this.bindProperty(name, own[name]);
    for (const name of FUNCTIONS) if (own[name] !== undefined) this.bindProperty(name, functionValue(own[name]));
    const parts = this.listParts;
    this.motif.setDisposable(() => {
      clearTimeout(parts.timer);
      parts.stopList?.();
    });
  }

  get iconField(): ItemField<T> | undefined {
    return this.getProperty<ItemField<T> | undefined>('iconField');
  }
  set iconField(value: Bind<ItemField<T>>) {
    this.assignProperty('iconField', functionValue(value));
  }
  get groupField(): ItemField<T> | undefined {
    return this.getProperty<ItemField<T> | undefined>('groupField');
  }
  set groupField(value: Bind<ItemField<T>>) {
    this.assignProperty('groupField', functionValue(value));
  }
  get enabledField(): ItemField<T> | undefined {
    return this.getProperty<ItemField<T> | undefined>('enabledField');
  }
  set enabledField(value: Bind<ItemField<T>>) {
    this.assignProperty('enabledField', functionValue(value));
  }
  get searchDelay(): number {
    return this.getProperty<number | undefined>('searchDelay') ?? (this.dataSource ? 250 : 0);
  }
  set searchDelay(value: Bind<number>) {
    this.assignProperty('searchDelay', value);
  }
  get searchEnabled(): boolean {
    return !!this.getProperty<boolean>('searchEnabled');
  }
  set searchEnabled(value: Bind<boolean>) {
    this.assignProperty('searchEnabled', value, Boolean);
  }
  get searchMode(): 'contains' | 'startswith' {
    return this.getProperty<'contains' | 'startswith' | undefined>('searchMode') ?? 'contains';
  }
  set searchMode(value: Bind<'contains' | 'startswith'>) {
    this.assignProperty('searchMode', value);
  }
  get itemTemplate(): Template<T> {
    return this.getProperty<Template<T> | undefined>('itemTemplate') ?? null;
  }
  set itemTemplate(value: Bind<Template<T>>) {
    this.assignProperty('itemTemplate', functionValue(value));
  }

  /**
   * For subclasses: draws an option's content into its parts instead of its text. It wins over `itemTemplate`;
   * the open list is drawn again when it changes.
   */
  protected get optionDrawer(): OptionDrawer<T> {
    return this.getProperty<OptionDrawer<T> | undefined>('optionDrawer') ?? null;
  }
  protected set optionDrawer(value: OptionDrawer<T>) {
    this.setProperty('optionDrawer', value);
  }

  /** For subclasses: the popup and its list were created (e.g. to add a header above the list). */
  protected popupCreated(_popup: Popup, _list: OptionList<T>): void {}

  protected renderValue(): void {
    // The field effect draws the chosen item; the open list shows it as selected.
    this.listParts.list?.refresh();
  }

  protected override popupOpening(): void {
    const parts = this.listParts;
    const source = this.dataItems;
    parts.filter = '';
    parts.search?.clear();
    // Emptying the box asks for no search of its own, nor does one left from before the list closed.
    clearTimeout(parts.timer);
    if (source.dataSource && source.searchText) void source.search('');
    this.watchList();
  }

  protected override popupOpened(search: string | undefined): void {
    const parts = this.listParts;
    const list = parts.list!;
    const selected = list.count ? this.indexOfValue() : -1;
    if (selected >= 0) list.setActive(selected);
    else this.pointAtFirst();
    this.pointAt(list.activeIndex);
    if (parts.search) parts.search.focus();
    if (search && parts.search) {
      parts.search.value = search;
      parts.search.inputPart.attr.add({ setSelectionRange: [search.length, search.length] });
    } else if (search) this.typeAhead(search);
  }

  protected override popupClosed(): void {
    const parts = this.listParts;
    parts.stopList?.();
    parts.stopList = null;
    this.pointAt(-1);
  }

  protected override refreshPopup(): void {
    const popup = this.popupPart;
    if (!popup?.isOpen) return;
    this.drawList();
    popup.place();
  }

  protected override sourceRowsChanged(): void {
    this.drawList();
    const list = this.listParts.list!;
    if (list.activeIndex < 0) {
      const at = this.indexOfValue();
      if (at >= 0) list.setActive(at);
      else this.pointAtFirst();
    }
    this.pointAt(list.activeIndex);
    this.popupPart!.place();
  }

  /** Highlights the first row; none while a data source loads, as it may still show the rows of the search before. */
  private pointAtFirst(): void {
    const list = this.listParts.list!;
    if (this.dataItems.loading) list.setActive(-1);
    else list.move('first');
  }

  private get listParts(): Parts<T> {
    const self = this as unknown as { [PARTS]?: Parts<T> };
    return (self[PARTS] ??= { list: null, search: null, stopList: null, filter: '', timer: undefined });
  }

  private indexOfValue(): number {
    const holds = this.holderOf(this.peekValue());
    const list = this.listParts.list!;
    for (let i = 0; i < list.count; i++) {
      const item = list.itemOf(i);
      if (item !== undefined && holds(item)) return i;
    }
    return -1;
  }

  /** The items in memory the list shows: group by group, those the search box finds. */
  private visibleItems(groupOf: OptionList<T>['groupOf']): readonly T[] {
    const given = givenList(this.peekProperty<readonly T[]>('items'));
    const items = groupOf ? gatherGroups(given, groupOf) : given;
    const filter = foldText(this.listParts.filter.trim());
    if (!filter) return items;
    const starts = this.peekProperty('searchMode') === 'startswith';
    return items.filter((item) => {
      const text = foldText(this.itemText(item));
      return starts ? text.startsWith(filter) : text.includes(filter);
    });
  }

  protected override fieldKeyDown(e: KeyboardEvent): void {
    const parts = this.listParts;
    if (!this.popupPart?.isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ' || e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        if (!this.open()) return;
        if (e.key === 'Home' || e.key === 'ArrowUp') parts.list!.move('first');
        if (e.key === 'End') parts.list!.move('last');
        this.pointAt(parts.list!.activeIndex);
      } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && e.key !== ' ') {
        if (!this.open()) return;
        this.typeAhead(e.key);
      } else this.clearByKey(e);
      return;
    }
    this.listKeyDown(e, true);
  }

  /** Keys while the list is open, from the field or the search box. */
  private listKeyDown(e: KeyboardEvent, fromField: boolean): void {
    const list = this.listParts.list!;
    if (e.key === 'Escape') {
      // Handled here: a window around the field must not close too.
      e.preventDefault();
      e.stopPropagation();
      this.popupPart?.close('escape');
      return;
    }
    if ((e.key === 'ArrowUp' && e.altKey) || e.key === 'Tab' || (fromField && e.key === ' ')) {
      const item = list.activeItem;
      if (e.key !== 'Tab') e.preventDefault();
      if (item !== undefined && list.activeIndex >= 0) this.choose(item, e, e.key !== 'Tab');
      else if (e.key !== 'Tab') this.close();
      else this.popupPart?.close('focus');
      return;
    }
    if (list.handleKey(e)) {
      this.pointAt(list.activeIndex);
      return;
    }
    if (fromField && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) this.typeAhead(e.key);
  }

  private typeAhead(key: string): void {
    const list = this.listParts.list!;
    const index = list.typeAhead(key);
    if (index >= 0) list.setActive(index);
    this.pointAt(list.activeIndex);
  }

  private pointAt(index: number): void {
    const parts = this.listParts;
    const id = index >= 0 && parts.list ? parts.list.idOf(index) : null;
    put(this.controlPart, 'aria-activedescendant', id && this.popupPart?.isOpen ? id : null);
    const input = parts.search?.inputPart;
    if (!input) return;
    put(input, 'aria-activedescendant', id && this.popupPart?.isOpen ? id : null);
  }

  protected override fillPopup(popup: Popup): void {
    const parts = this.listParts;
    const source = this.dataItems;
    if (this.peekProperty('searchEnabled')) {
      const search = new TextBox({ type: 'search', labelMode: 'hidden', stretch: true, autocomplete: 'off' });
      onLanguage(search, () => {
        search.label = uiLocale.strings.search;
        search.placeholder = uiLocale.strings.search;
      });
      search.class.add('mx-drop-down__search');
      search.onValueChanged((e) => {
        parts.filter = e.value;
        if (source.dataSource) {
          clearTimeout(parts.timer);
          // The rows on show are those of the text before: none is highlighted until its own are here.
          parts.list!.setActive(-1);
          this.pointAt(-1);
          const delay = this.peekProperty<number>('searchDelay') ?? 250;
          parts.timer = setTimeout(() => {
            void source.search(e.value);
            this.pointAtFirst();
            this.pointAt(parts.list!.activeIndex);
          }, delay);
          return;
        }
        this.drawList();
        parts.list!.move('first');
        this.pointAt(parts.list!.activeIndex);
      });
      // The input's keys reach the search box.
      search.motif.on('keydown', (_, e) => this.listKeyDown(e, false));
      popup.controls.add(search);
      parts.search = search;
    }
    const list = new OptionList<T>();
    list.textOf = (item) => this.itemText(item);
    list.enabledOf = (item) => readItemField(item, this.peekProperty<ItemField<T>>('enabledField'), 'enabled') !== false;
    list.isSelected = (item) => this.holderOf(this.peekValue())(item);
    // A list from a data source says it is loading until its rows arrive, not that there are none.
    list.emptyText = () => (source.loading ? uiLocale.strings.loading : uiLocale.strings.noItems);
    list.onChosen((e) => this.choose(e.item, e.event));
    popup.controls.add(list);
    parts.list = list;
    put(this.controlPart, 'aria-controls', list.id);
    if (parts.search) put(parts.search.inputPart, 'aria-controls', list.id);
    this.popupCreated(popup, list);
  }

  /** While open, the list follows the items and their fields. */
  private watchList(): void {
    const parts = this.listParts;
    parts.stopList?.();
    parts.listShown = undefined;
    parts.stopList = follow(
      this,
      'list',
      () => [this.items, ...LIST_LOOK.map((name) => this.getProperty(name))],
      (looks) => {
        // A `reState()` that finds the same items and fields leaves the list as it is.
        const same = parts.listShown?.length === looks.length && looks.every((v, i) => Object.is(v, parts.listShown![i]));
        parts.listShown = looks;
        if (same) return;
        this.drawList();
        this.popupPart?.place();
      },
    );
  }

  private drawList(): void {
    const parts = this.listParts;
    const list = parts.list!;
    const icon = this.peekProperty<ItemField<T>>('iconField');
    list.iconOf = icon === undefined ? null : (item) => readItemField(item, icon, 'icon') as IconSource | undefined;
    // A subclass's drawer gets the option's parts; the app's template gets the item and its place only.
    const drawer = this.peekProperty<OptionDrawer<T> | undefined>('optionDrawer');
    const template = this.peekProperty<Template<T>>('itemTemplate');
    if (!drawer) list.draw = template ?? null;
    else if (parts.drawnWith?.drawer === drawer) list.draw = parts.drawnWith.draw;
    else {
      parts.drawnWith = { drawer, draw: (item, _host, option) => drawer(item, option) };
      list.draw = parts.drawnWith.draw;
    }
    if (this.dataItems.dataSource) {
      list.groupOf = null;
      list.setSource(this.dataItems);
      return;
    }
    list.groupOf = groupReader(this.peekProperty<ItemField<T>>('groupField'));
    list.setItems(this.visibleItems(list.groupOf));
  }
}
