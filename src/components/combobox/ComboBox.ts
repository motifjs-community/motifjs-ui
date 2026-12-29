import { Emitter, type Bind, type Component, type ComponentBase, type Event as MotifEvent, type IBaseProp } from '@motifx/core';
import type { data } from '@motifx-community/data';
import { glyphPart, loose, part, removePart } from '../../core/draw-parts';
import { focusGoesInto } from '../../core/focus';
import { mark, put } from '../../core/part-writes';
import { functionValue } from '../../core/function-value';
import type { IconSource } from '../../core/icon-source';
import { uiLocale } from '../../core/ui-locale';
import { DataItems } from '../../parts/data/DataItems';
import type { NormalizeKey } from '../../parts/data/normalize-key';
import { Field } from '../../parts/field/Field';
import type { ItemField } from '../../parts/list/item-field';
import { groupReader } from '../../parts/list/group-reader';
import { OptionList } from '../../parts/list/OptionList';
import { itemOwnValue } from '../../parts/list/item-own-value';
import { readItemField } from '../../parts/list/read-item-field';
import { Popup } from '../../parts/popup/Popup';
import type { PopupCloseReason } from '../../parts/popup/popup-close-reason';
import type { ComboBoxProps } from './combo-box-props';
import { onLanguage } from '../../core/on-language';
import { foldText } from '../../core/fold-text';

const OWN = [
  'items',
  'dataSource',
  'placeholder',
  'searchMode',
  'minSearchLength',
  'searchDelay',
  'acceptCustomValue',
  'autoHighlight',
  'showDropDownButton',
  'clearButton',
  'matchWidth',
] as const;

const FUNCTIONS = ['textField', 'valueField', 'normalizeKey', 'iconField', 'groupField', 'enabledField', 'itemTemplate'] as const;

type Template<T> = ((item: T, host: ComponentBase<HTMLElement>) => (() => void) | void) | null;

const PARTS = Symbol('mx.combobox');

interface Parts<T> {
  items: DataItems<T>;
  popup: Popup | null;
  list: OptionList<T> | null;
  arrow: Component<HTMLButtonElement> | null;
  stopLabels: (() => void) | null;
  /** The text in the box: what was typed, or what was shown for the value. */
  text: string;
  /** The text was typed since the value was last shown. */
  editing: boolean;
  /** The item of the value, kept when it is on no loaded page. */
  chosen: T | undefined;
  timer: ReturnType<typeof setTimeout> | undefined;
  /** Counts lookups of the value's item, so a late answer for an old value is dropped. */
  lookup: number;
  opened: Emitter<void>;
  closed: Emitter<PopupCloseReason>;
}

/**
 * A text field with a list that follows the typed text (the APG combobox with list autocomplete).
 * The list comes from in-memory items, or from a `DataSource` of the data layer searched on the
 * server. Text that matches no item reverts to the selected item, or becomes the value with
 * `acceptCustomValue`.
 *
 * @example
 * <ComboBox label="&City" items={cities} x-model={() => this.form.city} />
 * <ComboBox label="Customer" dataSource={this.customers} textField="CompanyName" valueField="CustomerID" />
 */
export class ComboBox<T = unknown, V = unknown> extends Field<V | null, ComboBoxProps<T, V>> {
  constructor(props?: IBaseProp<ComboBoxProps<T, V>>) {
    super(props);
    const own = (this.props ?? {}) as ComboBoxProps<T, V>;
    this.class.add('mx-combo-box');
    for (const name of OWN) if (own[name] !== undefined) this.bindProperty(name, own[name]);
    for (const name of FUNCTIONS) if (own[name] !== undefined) this.bindProperty(name, functionValue(own[name]));
    if (own.onOpened) this.onOpened(own.onOpened);
    if (own.onClosed) this.onClosed(own.onClosed);

    const parts = this.comboParts;
    this.observeProperty<string>('placeholder', (text) => {
      put(this.controlPart, 'placeholder', text);
      mark(this, 'data-placeholder', !!text);
    });
    this.observeProperty('showDropDownButton', () => this.renderArrow());
    this.observeProperty('clearButton', () => this.renderClear());
    this.observeProperty<ItemField<T> | undefined>('groupField', (field) => (parts.items.groupOf = groupReader(field)));
    this.observeProperty('dataSource', () => this.renderSource());
    // A value field by name lets a value on no loaded page be asked for by that field.
    this.observeProperty<ItemField<T> | undefined>('valueField', (field) => (parts.items.valueField = typeof field === 'string' ? field : undefined));
    this.observeProperty<NormalizeKey | undefined>('normalizeKey', (rule) => {
      parts.items.normalizeKey = rule ?? undefined;
      this.renderValue(this.peekValue());
    });
    this.observeProperty('searchMode', (mode) => {
      parts.items.searchMode = mode === 'startswith' ? 'startswith' : 'contains';
      // What was searched in memory is searched again; a data source has its own operator.
      if (parts.items.searchText && !parts.items.dataSource) parts.items.setArray(this.peekProperty<readonly T[]>('items') ?? []);
    });
    this.observeProperty('matchWidth', (on) => {
      if (parts.popup) parts.popup.matchWidth = on !== false;
    });
    // A text field given later: the value's text, and the open list, read it.
    this.observeProperty('textField', () => {
      this.renderValue(this.peekValue());
      if (parts.popup?.isOpen) this.drawList();
    });
    for (const name of ['iconField', 'enabledField', 'itemTemplate'] as const) {
      this.observeProperty(name, () => {
        if (parts.popup?.isOpen) this.drawList();
      });
    }
    parts.items.textOf = (item) => this.itemText(item);
    parts.items.onChanged(() => this.itemsChanged());
    // Items given anew are shown; items changed in place wait for `refresh`.
    this.observeProperty<readonly T[] | undefined>('items', (items) => {
      if (!this.peekProperty('dataSource')) parts.items.setArray(items ?? []);
    });
    parts.stopLabels = onLanguage(this, () => {
      if (parts.arrow) put(parts.arrow, 'aria-label', uiLocale.strings.moreOptions);
    });
    this.listen();
    this.motif.setDisposable(() => {
      parts.stopLabels?.();
      clearTimeout(parts.timer);
      parts.items.dispose();
      parts.opened.dispose();
      parts.closed.dispose();
    });
  }

  get items(): readonly T[] {
    return this.getProperty<readonly T[] | undefined>('items') ?? [];
  }
  set items(value: Bind<readonly T[]>) {
    this.assignProperty('items', value);
  }
  get dataSource(): data.DataSource<T, unknown> | null {
    return this.getProperty<data.DataSource<T, unknown> | null | undefined>('dataSource') ?? null;
  }
  set dataSource(value: Bind<data.DataSource<T, unknown> | null>) {
    this.assignProperty('dataSource', value);
  }
  get textField(): ItemField<T> | undefined {
    return this.getProperty<ItemField<T> | undefined>('textField');
  }
  set textField(value: Bind<ItemField<T>>) {
    this.assignProperty('textField', functionValue(value));
  }
  get valueField(): ItemField<T> | undefined {
    return this.getProperty<ItemField<T> | undefined>('valueField');
  }
  set valueField(value: Bind<ItemField<T>>) {
    this.assignProperty('valueField', functionValue(value));
  }
  get normalizeKey(): NormalizeKey | undefined {
    return this.getProperty<NormalizeKey | undefined>('normalizeKey');
  }
  set normalizeKey(value: Bind<NormalizeKey>) {
    this.assignProperty('normalizeKey', functionValue(value));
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
  get itemTemplate(): Template<T> {
    return this.getProperty<Template<T> | undefined>('itemTemplate') ?? null;
  }
  set itemTemplate(value: Bind<Template<T>>) {
    this.assignProperty('itemTemplate', functionValue(value));
  }
  get placeholder(): string {
    return this.getProperty<string | undefined>('placeholder') ?? '';
  }
  set placeholder(value: Bind<string>) {
    this.assignProperty('placeholder', value);
  }
  get searchMode(): 'contains' | 'startswith' {
    return this.getProperty<'contains' | 'startswith' | undefined>('searchMode') ?? 'contains';
  }
  set searchMode(value: Bind<'contains' | 'startswith'>) {
    this.assignProperty('searchMode', value);
  }
  get minSearchLength(): number {
    return this.getProperty<number | undefined>('minSearchLength') ?? 0;
  }
  set minSearchLength(value: Bind<number>) {
    this.assignProperty('minSearchLength', value);
  }
  get searchDelay(): number {
    return this.getProperty<number | undefined>('searchDelay') ?? (this.dataSource ? 250 : 0);
  }
  set searchDelay(value: Bind<number>) {
    this.assignProperty('searchDelay', value);
  }
  get acceptCustomValue(): boolean {
    return !!this.getProperty<boolean>('acceptCustomValue');
  }
  set acceptCustomValue(value: Bind<boolean>) {
    this.assignProperty('acceptCustomValue', value, Boolean);
  }
  get autoHighlight(): boolean {
    return this.getProperty<boolean | undefined>('autoHighlight') !== false;
  }
  set autoHighlight(value: Bind<boolean>) {
    this.assignProperty('autoHighlight', value, Boolean);
  }
  get showDropDownButton(): boolean {
    return this.getProperty<boolean | undefined>('showDropDownButton') !== false;
  }
  set showDropDownButton(value: Bind<boolean>) {
    this.assignProperty('showDropDownButton', value, Boolean);
  }
  get clearButton(): boolean {
    return !!this.getProperty<boolean>('clearButton');
  }
  set clearButton(value: Bind<boolean>) {
    this.assignProperty('clearButton', value, Boolean);
  }
  get matchWidth(): boolean {
    return this.getProperty<boolean | undefined>('matchWidth') !== false;
  }
  set matchWidth(value: Bind<boolean>) {
    this.assignProperty('matchWidth', value, Boolean);
  }

  /** The text input as a component: write its attributes with `put` and call its methods through `attr`. */
  get inputPart(): ComponentBase<HTMLInputElement> {
    return this.controlPart as ComponentBase<HTMLInputElement>;
  }

  /** The item for the current value, when known. */
  get selectedItem(): T | undefined {
    void this.value;
    return this.comboParts.chosen;
  }

  /** The items shown in the list, which are the results of the last search. */
  get listItems(): DataItems<T> {
    return this.comboParts.items;
  }

  get opened(): boolean {
    return !!this.getProperty<boolean>('opened');
  }
  set opened(value: boolean) {
    if (value) this.open();
    else this.close();
  }

  get onOpened(): MotifEvent<void> {
    return this.comboParts.opened.event;
  }

  get onClosed(): MotifEvent<PopupCloseReason> {
    return this.comboParts.closed.event;
  }

  /** Opens the list. Returns `false` when it cannot be used. */
  open(): boolean {
    if (!this.isEnabled || this.peekProperty('readOnly')) return false;
    const parts = this.comboParts;
    const popup = (parts.popup ??= this.createPopup());
    if (popup.isOpen) return true;
    this.drawList();
    popup.open(this.boxPart, { toggle: this.boxPart, returnFocus: this.controlPart });
    this.setProperty('opened', true);
    mark(this, 'data-open', true);
    put(this.controlPart, 'aria-expanded', 'true');
    this.highlight();
    parts.opened.fire();
    return true;
  }

  close(): void {
    this.comboParts.popup?.close('code');
  }

  /** Clears the value and the text. */
  clear(): void {
    this.choose(undefined, null);
  }

  /**
   * Re-reads the items after they have been changed in place, and updates the open list and the value text. Your
   * items can be plain or reactive, and the box reads them as they are.
   */
  override refresh(): void {
    super.refresh();
    const parts = this.comboParts;
    if (parts.items.dataSource) this.itemsChanged();
    else parts.items.setArray(this.peekProperty<readonly T[]>('items') ?? []);
    if (!parts.editing) this.renderValue(this.peekValue());
  }

  protected override get controlTag(): string {
    return 'input';
  }

  protected createControl(): ComponentBase {
    const control = loose<HTMLInputElement>('input', 'mx-field__input');
    control.attr.add({ type: 'text', autocomplete: 'off', spellcheck: 'false', role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'false' });
    return control;
  }

  protected emptyValue(): V | null {
    return null;
  }

  protected renderValue(value: V | null): void {
    const parts = this.comboParts;
    // A later value wins, an empty one too.
    const lookup = ++parts.lookup;
    if (value === null || value === undefined) {
      parts.chosen = undefined;
      this.showText('');
      return;
    }
    const near = parts.items.findLoaded(value, (item) => this.itemValue(item), (a, b) => this.sameValue(a as V, b as V));
    if (near !== undefined || !parts.items.dataSource) {
      parts.chosen = near;
      this.showText(near === undefined ? this.textOfValue(value) : this.itemText(near));
      return;
    }
    // On no loaded page: asked by key.
    this.showText(parts.chosen !== undefined && this.holderOf(value)(parts.chosen) ? this.itemText(parts.chosen) : '');
    void parts.items.find(value, (item) => this.itemValue(item)).then((item) => {
      if (lookup !== parts.lookup || this.isDisposed) return;
      parts.chosen = item;
      this.showText(item === undefined ? this.textOfValue(value) : this.itemText(item));
    });
  }

  /** The text shown for a value that has no item. */
  protected textOfValue(value: V | null): string {
    return value === null || value === undefined ? '' : String(value);
  }

  protected itemText(item: T): string {
    return String(readItemField(item, this.peekProperty<ItemField<T>>('textField'), 'text') ?? '');
  }

  /** The test for the item of `value`: the same value, the same once normalized, or the one the data source matched to it. */
  private holderOf(value: V | null): (item: T) => boolean {
    return this.comboParts.items.matcher(value, (item) => this.itemValue(item), (a, b) => this.sameValue(a as V, b as V));
  }

  protected itemValue(item: T): unknown {
    const field = this.peekProperty<ItemField<T>>('valueField');
    if (field !== undefined) return readItemField(item, field, 'value');
    return itemOwnValue(item);
  }

  /** The value of text that matches no item, with `acceptCustomValue`. */
  protected customValue(text: string): V | null {
    return (text ? text : null) as V | null;
  }

  private get comboParts(): Parts<T> {
    const self = this as unknown as { [PARTS]?: Parts<T> };
    return (self[PARTS] ??= {
      items: new DataItems<T>(),
      popup: null,
      list: null,
      arrow: null,
      stopLabels: null,
      text: '',
      editing: false,
      chosen: undefined,
      timer: undefined,
      lookup: 0,
      opened: new Emitter(),
      closed: new Emitter(),
    });
  }

  /** Shows the text of the value: what was typed is over, with the search still to come for it. */
  private showText(text: string): void {
    const parts = this.comboParts;
    parts.editing = false;
    clearTimeout(parts.timer);
    // The open list marks the value's item.
    parts.list?.refresh();
    if (parts.text !== text) {
      parts.text = text;
      this.controlPart.attr.add({ value: text });
    }
    mark(this, 'data-text', !!text);
  }

  private renderSource(): void {
    const parts = this.comboParts;
    const source = this.peekProperty<data.DataSource<T, unknown> | null>('dataSource');
    if (source) parts.items.setDataSource(source);
    else parts.items.setArray(this.peekProperty<readonly T[]>('items') ?? []);
  }

  private listen(): void {
    const input = this.controlPart;
    input.motif.on('input', (_, e) => this.typed((e.target as HTMLInputElement).value));
    input.motif.on('keydown', (_, e) => this.keyDown(e));
    input.motif.on('blur', () => {
      // Leaving for the list (a click on an option) is not leaving.
      if (this.focusWithin) return;
      if (this.comboParts.editing) this.finish();
    });
    // The keys leave with the focus, wherever code sends it: the list closes too.
    this.motif.on('focusout', (_, e: FocusEvent) => {
      if (e.relatedTarget && !focusGoesInto(this, e)) this.comboParts.popup?.close('focus');
    });
  }

  /** Puts `text` in the box as if the user typed it: the list opens and searches it. */
  typeText(text: string): void {
    if (this.peekProperty('readOnly')) return;
    this.controlPart.attr.add({ value: text, setSelectionRange: [text.length, text.length] });
    this.typed(text);
  }

  private typed(text: string): void {
    const parts = this.comboParts;
    parts.text = text;
    parts.editing = true;
    // An item still asked for does not replace the text typed.
    parts.lookup++;
    mark(this, 'data-text', !!text);
    clearTimeout(parts.timer);
    // The rows on show are those of the text before: none is highlighted until its own are here.
    parts.list?.setActive(-1);
    this.pointAt();
    const run = () => {
      const enough = text.length >= (this.peekProperty<number>('minSearchLength') ?? 0);
      // A data source is not asked for a text too short to open the list.
      if (enough || !parts.items.dataSource) void parts.items.search(text);
      if (!enough) this.close();
      else if (this.open()) this.highlight();
    };
    const delay = this.peekProperty<number>('searchDelay') ?? (parts.items.dataSource ? 250 : 0);
    if (delay > 0) parts.timer = setTimeout(run, delay);
    else run();
  }

  /** The user is done with the text: an item that has it, a custom value, or back to the chosen item. */
  private finish(event?: Event): void {
    const parts = this.comboParts;
    const text = parts.text.trim();
    if (!text) {
      this.choose(undefined, null, event);
      return;
    }
    const lower = foldText(text);
    const match = parts.items.loaded.find((item) => foldText(this.itemText(item)) === lower && this.canChoose(item));
    if (match !== undefined) this.choose(match, this.itemValue(match) as V, event);
    else if (this.peekProperty('acceptCustomValue')) this.choose(undefined, this.customValue(text), event);
    else this.renderValue(this.peekValue());
  }

  private canChoose(item: T): boolean {
    return readItemField(item, this.peekProperty<ItemField<T>>('enabledField'), 'enabled') !== false;
  }

  protected override editableChanged(editable: boolean): void {
    if (!editable && this.opened) this.close();
  }

  private choose(item: T | undefined, value: V | null, event?: Event): void {
    if (!this.editable) return;
    const parts = this.comboParts;
    parts.chosen = item;
    this.commit(value, event);
    this.showText(item !== undefined ? this.itemText(item) : this.textOfValue(value));
    void parts.items.search('');
  }

  private keyDown(e: KeyboardEvent): void {
    const parts = this.comboParts;
    const open = !!parts.popup?.isOpen;
    if (e.key === 'ArrowDown' && e.altKey) {
      e.preventDefault();
      this.openAll();
      return;
    }
    if (e.key === 'ArrowUp' && e.altKey) {
      e.preventDefault();
      this.close();
      return;
    }
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        this.openAll();
        if (e.key === 'ArrowUp') parts.list?.move('last');
        this.pointAt();
      } else if (e.key === 'Enter') {
        if (parts.editing) this.finish(e);
      } else if (e.key === 'Escape') {
        if (parts.editing) {
          e.preventDefault();
          e.stopPropagation();
          this.renderValue(this.peekValue());
        } else if (this.peekProperty('clearButton') && this.peekValue() !== null && !this.peekProperty('readOnly')) {
          e.preventDefault();
          e.stopPropagation();
          this.choose(undefined, null, e);
        }
      }
      return;
    }
    const list = parts.list!;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      parts.popup?.close('escape');
      return;
    }
    if (e.key === 'Enter') {
      const item = list.activeIndex >= 0 ? list.activeItem : undefined;
      e.preventDefault();
      if (item !== undefined && this.canChoose(item)) this.choose(item, this.itemValue(item) as V, e);
      else this.finish(e);
      this.close();
      return;
    }
    if (e.key === 'Tab') {
      const item = list.activeIndex >= 0 && parts.editing ? list.activeItem : undefined;
      if (item !== undefined && this.canChoose(item)) this.choose(item, this.itemValue(item) as V, e);
      else if (parts.editing) this.finish(e);
      parts.popup?.close('focus');
      return;
    }
    // Home and End stay with the text; the other list keys move the highlight.
    if (e.key !== 'Home' && e.key !== 'End' && list.handleKey(e)) this.pointAt();
  }

  /** Opens with every item, as the arrow does, or with those of the text typed. */
  private openAll(): void {
    const parts = this.comboParts;
    void parts.items.search(parts.editing ? parts.text : '');
    this.open();
  }

  private itemsChanged(): void {
    const parts = this.comboParts;
    if (parts.popup?.isOpen) {
      this.drawList();
      const list = parts.list!;
      // More rows of a data source leave the highlight, and the scroll, where they are.
      if (!parts.items.dataSource) this.highlight();
      else if (list.activeIndex < 0) this.highlight(!list.scrolled);
      parts.popup.place();
    }
    // The value's item may have come in.
    if (!parts.editing && this.peekValue() !== null && parts.chosen === undefined) this.renderValue(this.peekValue());
  }

  /** Highlights the value's item, brought into view unless `scroll` is `false`, or the first match of the text typed. */
  private highlight(scroll = true): void {
    const parts = this.comboParts;
    const list = parts.list;
    if (!list) return;
    const value = this.peekValue();
    let index = -1;
    if (!parts.editing && value !== null) {
      const holds = this.holderOf(value);
      for (let i = 0; i < list.count; i++) {
        const item = list.itemOf(i);
        if (item !== undefined && holds(item)) {
          index = i;
          break;
        }
      }
    }
    // The first match, once the rows are those of the text typed.
    const searched = parts.items.searchText === parts.text && !parts.items.loading;
    if (index >= 0) list.setActive(index, scroll);
    else if (parts.editing && parts.text && searched && this.peekProperty('autoHighlight') !== false) list.move('first');
    else list.setActive(-1);
    this.pointAt();
  }

  private pointAt(): void {
    const parts = this.comboParts;
    const list = parts.list;
    if (list && parts.popup?.isOpen && list.activeIndex >= 0) put(this.controlPart, 'aria-activedescendant', list.idOf(list.activeIndex));
    else put(this.controlPart, 'aria-activedescendant', null);
  }

  private drawList(): void {
    const parts = this.comboParts;
    const list = parts.list!;
    const icon = this.peekProperty<ItemField<T>>('iconField');
    list.iconOf = icon === undefined ? null : (item) => readItemField(item, icon, 'icon') as IconSource | undefined;
    const template = this.peekProperty<Template<T>>('itemTemplate');
    // The template itself, so the rows are drawn again only when it changes.
    list.draw = template ?? null;
    if (parts.items.groupOf && !parts.items.dataSource) {
      list.groupOf = parts.items.groupOf;
      list.setItems(parts.items.loaded);
    } else {
      list.groupOf = null;
      list.setSource(parts.items);
    }
  }

  private createPopup(): Popup {
    const parts = this.comboParts;
    const popup = new Popup();
    popup.matchWidth = this.peekProperty('matchWidth') !== false;
    popup.class.add('mx-combo-box__popup');
    this.controls.add(popup);
    const list = new OptionList<T>();
    list.textOf = (item) => this.itemText(item);
    list.enabledOf = (item) => this.canChoose(item);
    list.isSelected = (item) => this.holderOf(this.peekValue())(item);
    list.emptyText = () => (parts.items.loading ? uiLocale.strings.loading : uiLocale.strings.noItems);
    list.onChosen((e) => {
      this.choose(e.item, this.itemValue(e.item) as V, e.event);
      this.close();
    });
    popup.controls.add(list);
    parts.list = list;
    put(this.controlPart, 'aria-controls', list.id);
    popup.onClosed((reason) => {
      // Closed before the search of the text typed last ran: it does not open the list again.
      clearTimeout(parts.timer);
      this.setProperty('opened', false);
      mark(this, 'data-open', false);
      put(this.controlPart, 'aria-expanded', 'false');
      this.pointAt();
      parts.closed.fire(reason);
    });
    return popup;
  }

  private renderArrow(): void {
    const parts = this.comboParts;
    if (this.peekProperty('showDropDownButton') === false) {
      removePart(parts.arrow);
      parts.arrow = null;
      return;
    }
    if (parts.arrow) return;
    const arrow = part<HTMLButtonElement>(this.area('actions'), 'button', 'mx-field__button mx-combo-box__arrow');
    arrow.attr.add({ type: 'button' });
    put(arrow, 'tabindex', '-1');
    put(arrow, 'aria-label', uiLocale.strings.moreOptions);
    glyphPart(arrow, 'chevron-down');
    arrow.motif.on('mousedown', (_, e) => e.preventDefault());
    arrow.motif.on('click', () => {
      if (this.comboParts.popup?.isOpen) this.close();
      else {
        this.focus();
        this.openAll();
      }
    });
    parts.arrow = arrow;
  }

  private renderClear(): void {
    this.showClearButton(!!this.peekProperty('clearButton'), (e) => this.choose(undefined, null, e), 'mx-combo-box__clear');
  }
}
