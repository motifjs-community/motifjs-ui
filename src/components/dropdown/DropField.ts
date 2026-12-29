import { Emitter, untracked, type Bind, type Component, type ComponentBase, type Event as MotifEvent, type IBaseProp } from '@motifx/core';
import type { data } from '@motifx-community/data';
import { glyphPart, loose, part, partBefore, removePart } from '../../core/draw-parts';
import { focusGoesInto } from '../../core/focus';
import { flag, kept, mark, put, text as writeText } from '../../core/part-writes';
import { follow } from '../../core/follow';
import { functionValue } from '../../core/function-value';
import { givenList } from '../../core/given-field';
import { uiLocale } from '../../core/ui-locale';
import { DataItems } from '../../parts/data/DataItems';
import { isEmptyKey } from '../../parts/data/empty-key';
import type { NormalizeKey } from '../../parts/data/normalize-key';
import { Field } from '../../parts/field/Field';
import type { ItemField } from '../../parts/list/item-field';
import { itemOwnValue } from '../../parts/list/item-own-value';
import { readItemField } from '../../parts/list/read-item-field';
import { Popup } from '../../parts/popup/Popup';
import type { PopupCloseReason } from '../../parts/popup/popup-close-reason';
import type { DropFieldProps } from './drop-field-props';

const OWN = ['items', 'dataSource', 'valueText', 'placeholder', 'clearButton', 'matchWidth'] as const;

/** Props whose value may be a function of its own. */
const FUNCTIONS = ['textField', 'valueField', 'normalizeKey', 'fieldTemplate'] as const;

type Template<T> = ((item: T, host: ComponentBase<HTMLElement>) => (() => void) | void) | null;

const PARTS = Symbol('mx.dropfield');

/** What the field shows: the value's item or text, a value whose item is still asked for, or a key the source does not have. */
type ValueState = 'shown' | 'loading' | 'missing' | 'failed';

interface Parts<T> {
  textPart: Component<HTMLSpanElement>;
  /** The value's text or the placeholder, written in place. */
  valuePart: Component<HTMLSpanElement>;
  /** The wait's text for screen readers, made the first time the field waits. */
  waitPart: Component<HTMLSpanElement> | null;
  /** Where the app's template drew the value's item: a new one for every drawing, none without a drawing. */
  drawnPart: Component<HTMLSpanElement> | null;
  popup: Popup | null;
  /** What the field shows now: drawn again only when it changes. */
  fieldShown?: unknown[];
  /** Items from a data source. */
  source: DataItems<T>;
  /** The item of the value, kept when it is on no loaded page. */
  chosen: T | undefined;
  lookup: number;
  state: ValueState;
  spinner: Component<HTMLSpanElement> | null;
  stopLanguage: (() => void) | null;
  opened: Emitter<void>;
  closed: Emitter<PopupCloseReason>;
}

/**
 * The base of a field that shows one item and opens a popup to choose it (`DropDown`, `GridLookup`): the value's item
 * and its text, the wait for an item on no loaded page, a key the data source does not have, the arrow, the clear
 * button and the popup. A subclass fills the popup (`fillPopup`), says what its keys do and gives the item chosen
 * (`choose`).
 */
export abstract class DropField<T, V, TProps extends DropFieldProps<T, V> = DropFieldProps<T, V>> extends Field<V | null, TProps> {
  constructor(props?: IBaseProp<TProps>) {
    super(props);
    const own = (this.props ?? {}) as DropFieldProps<T, V>;
    this.class.add('mx-drop-down');
    // Pressed like a button: the field shows its pressed look while held.
    mark(this, 'data-pressable', true);

    this.observeProperty('clearButton', () => this.renderClear());
    this.observeProperty('matchWidth', (on) => {
      if (this.dropParts.popup) this.dropParts.popup.matchWidth = on !== false;
    });
    for (const name of OWN) if (own[name] !== undefined) this.bindProperty(name, own[name]);
    for (const name of FUNCTIONS) if (own[name] !== undefined) this.bindProperty(name, functionValue(own[name]));
    if (own.onOpened) this.onOpened(own.onOpened);
    if (own.onClosed) this.onClosed(own.onClosed);

    const parts = this.dropParts;
    glyphPart(this.area('actions'), 'chevron-down', 'mx-drop-down__chevron');
    // The source comes first: the field is drawn once as it is built, from the items it reads its value's item from.
    this.observeProperty('dataSource', () => this.renderSource());
    // A value field by name lets a value on no loaded page be asked for by that field.
    this.observeProperty<ItemField<T> | undefined>('valueField', (field) => (parts.source.valueField = typeof field === 'string' ? field : undefined));
    // The field follows the items given, the value and its own props; the items' fields are read as they are.
    const stopField = follow(
      this,
      'field',
      () => {
        void this.getProperty('textField');
        void this.getProperty('valueField');
        parts.source.normalizeKey = this.getProperty<NormalizeKey | undefined>('normalizeKey') ?? undefined;
        return {
          // A refresh or a choice draws the value again: an app's template reads its item as it is now.
          tick: `${this.getProperty('chosenTick') ?? 0}|${this.getProperty('refreshed') ?? 0}`,
          items: this.items,
          value: this.value,
          valueText: this.getProperty<string | undefined>('valueText') ?? '',
          placeholder: this.getProperty<string | undefined>('placeholder') ?? '',
          template: this.getProperty<Template<T>>('fieldTemplate'),
        };
      },
      ({ tick, items, value, valueText, placeholder, template }) => this.renderField(tick, items, value, valueText, placeholder, template),
    );
    parts.source.onChanged(() => this.sourceChanged());
    this.listen();
    this.motif.setDisposable(() => {
      stopField();
      parts.source.dispose();
      parts.stopLanguage?.();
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
  get dataSource(): data.DataSource<T, unknown> | null {
    return this.getProperty<data.DataSource<T, unknown> | null | undefined>('dataSource') ?? null;
  }
  set dataSource(value: Bind<data.DataSource<T, unknown> | null>) {
    this.assignProperty('dataSource', value);
  }
  get valueText(): string {
    return this.getProperty<string | undefined>('valueText') ?? '';
  }
  set valueText(value: Bind<string>) {
    this.assignProperty('valueText', value);
  }
  get placeholder(): string {
    return this.getProperty<string | undefined>('placeholder') ?? '';
  }
  set placeholder(value: Bind<string>) {
    this.assignProperty('placeholder', value);
  }
  get clearButton(): boolean {
    return !!this.getProperty<boolean>('clearButton');
  }
  set clearButton(value: Bind<boolean>) {
    this.assignProperty('clearButton', value, Boolean);
  }
  get fieldTemplate(): Template<T> {
    return this.getProperty<Template<T> | undefined>('fieldTemplate') ?? null;
  }
  set fieldTemplate(value: Bind<Template<T>>) {
    this.assignProperty('fieldTemplate', functionValue(value));
  }
  get matchWidth(): boolean {
    return this.getProperty<boolean | undefined>('matchWidth') !== false;
  }
  set matchWidth(value: Bind<boolean>) {
    this.assignProperty('matchWidth', value, Boolean);
  }

  /** The item whose value matches `value`, when known. */
  get selectedItem(): T | undefined {
    void this.getProperty('chosenTick');
    void this.getProperty('refreshed');
    const items = this.items;
    const value = this.value;
    return untracked(() => this.itemOfValue(items, value));
  }

  /** Indicates whether the list is open. Reactive. Set it to open or close the list. */
  get opened(): boolean {
    return !!this.getProperty<boolean>('opened');
  }
  set opened(value: boolean) {
    if (value) this.open();
    else this.close();
  }

  get onOpened(): MotifEvent<void> {
    return this.dropParts.opened.event;
  }

  get onClosed(): MotifEvent<PopupCloseReason> {
    return this.dropParts.closed.event;
  }

  /**
   * Opens the list, and `search` starts the search box with that text (or jumps to it without one). Returns `false` when
   * it cannot be used.
   */
  open(search?: string): boolean {
    const parts = this.dropParts;
    if (!this.isEnabled || this.peekProperty('readOnly') || parts.state === 'loading') return false;
    if (parts.state === 'failed') this.lookUp(this.peekValue() as V, true);
    const popup = (parts.popup ??= this.createPopup());
    if (popup.isOpen) return true;
    this.popupOpening();
    popup.open(this.boxPart, { returnFocus: this.controlPart });
    this.setProperty('opened', true);
    mark(this, 'data-open', true);
    put(this.controlPart, 'aria-expanded', 'true');
    this.popupOpened(search);
    parts.opened.fire();
    return true;
  }

  close(): void {
    this.dropParts.popup?.close('code');
  }

  /** Clears the field, as its clear button does. */
  clear(): void {
    this.commit(null);
  }

  /**
   * Re-reads the items after they have been changed in place, and updates the field text and the open list. Your items
   * can be plain or reactive, and the field reads them as they are.
   */
  override refresh(): void {
    super.refresh();
    this.setProperty('refreshed', (this.peekProperty<number>('refreshed') ?? 0) + 1);
    this.refreshPopup();
  }

  // For subclasses.

  /** Makes what the popup holds, once, before it first opens. */
  protected abstract fillPopup(popup: Popup): void;

  /** The popup is about to open: its content is made ready. */
  protected abstract popupOpening(): void;

  /** The popup is open: focus goes where it belongs, and `search` is what was typed on the field. */
  protected abstract popupOpened(search: string | undefined): void;

  /** The popup closed. */
  protected abstract popupClosed(): void;

  /** The items were changed in place (`refresh`). */
  protected abstract refreshPopup(): void;

  /** The field shows the value anew: another value, or its item arrived. */
  protected valueShown(): void {}

  /** The rows of the data source changed while the popup is open. */
  protected sourceRowsChanged(): void {}

  /** A key on the field itself, while the popup is open or closed. */
  protected abstract fieldKeyDown(e: KeyboardEvent): void;

  /** What opens: the `aria-haspopup` of the field. */
  protected get popupRole(): string {
    return 'listbox';
  }

  /** Whether the data source given is loaded for the list. Without it only the value's item is asked for, by key. */
  protected get loadsSource(): boolean {
    return true;
  }

  /** Once the popup has been opened. */
  protected get popupPart(): Popup | null {
    return this.dropParts.popup;
  }

  /** The items of the data source, and the items known by key. */
  protected get dataItems(): DataItems<T> {
    return this.dropParts.source;
  }

  protected createControl(): ComponentBase {
    const control = loose<HTMLDivElement>('div', 'mx-drop-down__display');
    put(control, 'tabindex', '0');
    control.attr.add({ role: 'combobox', 'aria-haspopup': this.popupRole, 'aria-expanded': 'false' });
    return control;
  }

  protected emptyValue(): V | null {
    return null;
  }

  protected itemText(item: T): string {
    return String(readItemField(item, this.peekProperty<ItemField<T>>('textField'), 'text') ?? '');
  }

  protected itemValue(item: T): unknown {
    const field = this.peekProperty<ItemField<T>>('valueField');
    if (field !== undefined) return readItemField(item, field, 'value');
    return itemOwnValue(item);
  }

  /** The test for the item of `value`: the same value, the same once normalized, or the one the data source matched to it. */
  protected holderOf(value: V | null): (item: T) => boolean {
    return this.dropParts.source.matcher(value, (item) => this.itemValue(item), (a, b) => this.sameValue(a as V | null, b as V | null));
  }

  /** The item of `value`: among the items in memory, or the one known from a data source (asked by key when needed). */
  protected itemOfValue(items: readonly T[], value: V | null): T | undefined {
    const parts = this.dropParts;
    const same = this.holderOf(value);
    if (!parts.source.dataSource) return givenList(items).find(same);
    // An empty text is no value, as the data source counts it: nothing to ask for.
    if (isEmptyKey(value)) return undefined;
    if (parts.chosen !== undefined && same(parts.chosen)) return parts.chosen;
    const near = parts.source.findLoaded(value, (item) => this.itemValue(item), (a, b) => this.sameValue(a as V, b as V));
    if (near !== undefined) return near;
    // Known from an earlier request, here or in another list over the same source.
    const known = parts.source.known(value);
    if (known?.item !== undefined) return known.item;
    if (known?.state !== 'found' && known?.state !== 'missing') this.lookUp(value);
    return undefined;
  }

  protected override editableChanged(editable: boolean): void {
    if (!editable && this.opened) this.close();
  }

  /** The user chose `item`: it is the value, and the popup closes. Without `refocus`, focus goes on where it was going. */
  protected choose(item: T, event: Event, refocus = true): void {
    if (!this.editable) return;
    this.dropParts.chosen = item;
    this.commit(this.itemValue(item) as V | null, event);
    if (refocus) this.close();
    else this.dropParts.popup?.close('focus');
  }

  /** Escape on the closed field empties it where it has a clear button. Returns whether the key was that. */
  protected clearByKey(e: KeyboardEvent): boolean {
    if (e.key !== 'Escape' || !this.peekProperty('clearButton') || this.isEmptyValue(this.peekValue()) || this.peekProperty('readOnly') || this.dropParts.state === 'loading') return false;
    e.preventDefault();
    e.stopPropagation();
    this.commit(null, e);
    return true;
  }

  private get dropParts(): Parts<T> {
    const self = this as unknown as { [PARTS]?: Parts<T> };
    if (!self[PARTS]) {
      const textPart = part<HTMLSpanElement>(this.controlPart, 'span', 'mx-drop-down__text');
      self[PARTS] = {
        textPart,
        valuePart: part<HTMLSpanElement>(textPart, 'span', 'mx-drop-down__value'),
        waitPart: null,
        drawnPart: null,
        popup: null,
        source: new DataItems<T>(),
        chosen: undefined,
        lookup: 0,
        state: 'shown',
        spinner: null,
        stopLanguage: null,
        opened: new Emitter(),
        closed: new Emitter(),
      };
    }
    return self[PARTS]!;
  }

  /** Asks the data source for the item of `value` (`again`: after its request failed); the field shows the answer. */
  private lookUp(value: V, again = false): void {
    const parts = this.dropParts;
    const lookup = ++parts.lookup;
    const asked = again ? parts.source.retry(value) : parts.source.find(value, (item) => this.itemValue(item));
    void asked.then((item) => {
      if (lookup !== parts.lookup || this.isDisposed) return;
      if (item !== undefined) parts.chosen = item;
      this.setProperty('chosenTick', lookup);
    });
  }

  /** What the field shows for `value` and its text. */
  private valueLook(items: readonly T[], value: V | null, valueText: string): { item?: T; text: string; state: ValueState } {
    const item = this.itemOfValue(items, value);
    if (item !== undefined) return { item, text: this.itemText(item), state: 'shown' };
    if (isEmptyKey(value)) return { text: '', state: 'shown' };
    const parts = this.dropParts;
    if (!parts.source.dataSource) return { text: String(value), state: 'shown' };
    const known = parts.source.known(value);
    if (known?.state === 'found') return { text: known.text ?? valueText, state: 'shown' };
    if (known?.state === 'missing') return { text: valueText || String(value), state: known.failed ? 'failed' : 'missing' };
    return valueText ? { text: valueText, state: 'shown' } : { text: '', state: 'loading' };
  }

  private renderSource(): void {
    const parts = this.dropParts;
    const source = this.peekProperty<data.DataSource<T, unknown> | null>('dataSource');
    if (source) {
      parts.source.setDataSource(source, this.loadsSource);
      parts.source.textOf = (item) => this.itemText(item);
    } else {
      parts.source.setArray([]);
    }
    this.setProperty('chosenTick', -1);
  }

  private sourceChanged(): void {
    const parts = this.dropParts;
    if (!parts.source.dataSource) return;
    if (parts.popup?.isOpen) this.sourceRowsChanged();
    // The value's item may be among the rows that came in.
    if (parts.chosen === undefined && this.peekValue() !== null) this.setProperty('chosenTick', parts.lookup + 0.5);
  }

  private listen(): void {
    const parts = this.dropParts;
    this.controlPart.motif.on('keydown', (_, e) => this.fieldKeyDown(e));
    // The keys leave with the focus, wherever code sends it: the popup closes too.
    this.motif.on('focusout', (_, e: FocusEvent) => {
      if (e.relatedTarget && !focusGoesInto(this, e)) parts.popup?.close('focus');
    });
    // The box's buttons (the clear button, the buttons given) do their own work.
    const onButton = (e: Event) => this.boxButtons.some((button) => button.motif.isEventFrom(e));
    // A click anywhere else in the box toggles the list; focus stays on the field.
    this.boxPart.motif.on('mousedown', (_, e) => {
      // A press on the field itself, not on its text, focuses it as any press does.
      if (onButton(e) || (this.controlPart.motif.isEventFrom(e) && !parts.textPart.motif.isEventFrom(e))) return;
      e.preventDefault();
      this.focus();
    });
    this.boxPart.motif.on('click', (_, e) => {
      if (onButton(e)) return;
      if (parts.popup?.isOpen) this.close();
      else this.open();
    });
  }

  private createPopup(): Popup {
    const parts = this.dropParts;
    const popup = new Popup();
    popup.matchWidth = this.peekProperty('matchWidth') !== false;
    popup.class.add('mx-drop-down__popup');
    this.controls.add(popup);
    this.fillPopup(popup);
    popup.onClosed((reason) => {
      this.setProperty('opened', false);
      mark(this, 'data-open', false);
      put(this.controlPart, 'aria-expanded', 'false');
      this.popupClosed();
      parts.closed.fire(reason);
    });
    return popup;
  }

  /** The value in the field: what shows it changes only when it does, the marks and the title as they are. */
  private renderField(tick: string, items: readonly T[], value: V | null, valueText: string, placeholder: string, template: Template<T>): void {
    const parts = this.dropParts;
    const { item, text, state } = this.valueLook(items, value, valueText);
    const shown = [tick, item, text, state, placeholder, template];
    const same = parts.fieldShown?.length === shown.length && shown.every((v, i) => Object.is(v, parts.fieldShown![i]));
    parts.fieldShown = shown;
    if (same) return;
    parts.state = state;
    const loading = state === 'loading';
    const empty = item === undefined && !text && !loading;
    mark(parts.textPart, 'data-placeholder', empty);
    mark(parts.textPart, 'data-missing', state === 'missing' || state === 'failed');
    mark(this, 'data-loading', loading);
    flag(this.controlPart, 'aria-busy', loading);
    if (state !== 'shown') this.followLanguage();
    // The kit's parts stay and are written in place; what the app's template drew goes with a part of its own, and its
    // cleanup, given to that part, runs as the core disposes it. The new item is drawn in a new part.
    const drawn = !loading && item !== undefined && !!template;
    if (loading && !parts.waitPart) parts.waitPart = part<HTMLSpanElement>(parts.textPart, 'span', 'mx-sr-only');
    if (parts.waitPart) {
      if (loading) writeText(parts.waitPart, uiLocale.strings.loading);
      kept(parts.waitPart, loading);
    }
    if (loading) this.addSpinner();
    const before = parts.drawnPart;
    parts.drawnPart = drawn ? partBefore<HTMLSpanElement>(parts.textPart, before, 'span', 'mx-drop-down__drawn') : null;
    removePart(before);
    if (parts.drawnPart) {
      const release = template!(item as T, parts.drawnPart);
      if (typeof release === 'function') parts.drawnPart.motif.setDisposable(release);
    }
    writeText(parts.valuePart, loading || drawn ? '' : empty ? placeholder : text);
    kept(parts.valuePart, !loading && !drawn);
    if (state === 'missing' || state === 'failed') put(parts.textPart, 'title', state === 'failed' ? uiLocale.strings.loadFailed : uiLocale.strings.notInList);
    else put(parts.textPart, 'title', null);
    mark(this, 'data-placeholder', !!placeholder);
    this.valueShown();
  }

  /** The texts of the wait and of a missing key are the kit's: the field draws them again when its language changes. */
  private followLanguage(): void {
    const parts = this.dropParts;
    if (parts.stopLanguage) return;
    const changed = uiLocale.onChanged(() => {
      if (!this.isDisposed && parts.state !== 'shown') this.setProperty('refreshed', (this.peekProperty<number>('refreshed') ?? 0) + 1);
    });
    parts.stopLanguage = () => changed.dispose();
  }

  /** The spinner in the arrow's place while the value's item is requested; made the first time it is needed. */
  private addSpinner(): void {
    const parts = this.dropParts;
    if (parts.spinner) return;
    parts.spinner = part<HTMLSpanElement>(this.area('actions'), 'span', 'mx-drop-down__spinner');
    parts.spinner.attr.add({ 'aria-hidden': 'true' });
  }

  private renderClear(): void {
    this.showClearButton(
      !!this.peekProperty('clearButton'),
      (e) => {
        if (this.dropParts.state !== 'loading') this.commit(null, e);
      },
      'mx-drop-down__clear',
    );
  }
}
