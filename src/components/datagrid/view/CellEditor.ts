import { Component, ComponentBase, read, untracked } from '@motifx/core';
import { data } from '@motifx-community/data';
import { part } from '../../../core/draw-parts';
import { focusFirstIn } from '../../../core/focus';
import { CheckBox } from '../../checkbox/CheckBox';
import { ComboBox } from '../../combobox/ComboBox';
import { DateBox } from '../../datebox/DateBox';
import { DropDown } from '../../dropdown/DropDown';
import type { DropDownItem } from '../../dropdown/drop-down-item';
import { Lookup } from '../../lookup/Lookup';
import { NumberBox } from '../../numberbox/NumberBox';
import { parseNumber } from '../../numberbox/number-text';
import { TagBox } from '../../tagbox/TagBox';
import { TextBox } from '../../textbox/TextBox';
import { Field } from '../../../parts/field/Field';
import type { EditorContext } from '../editor-context';
import type { GridColumn } from '../grid-column';
import type { ListOption } from '../list-option';
import { emptyCell, listValues } from '../../../parts/table/cell-list';
import { dateLike } from '../../../parts/table/date-like';
import { isDateType } from '../../../parts/table/date-type';
import type { GridModel } from '../model/GridModel';
import { optionOf } from '../../../parts/table/option-of';
import { sameValue } from '../../../parts/table/same-value';
import type { EditorHost } from './editor-host';
import type { EditorKind } from './editor-kind';
import type { EditorValue } from '../../../parts/table/editor-value';
import { readField } from '../model/read-field';

type Options = Record<string, unknown>;

/** The largest position `setSelectionRange` takes: past any text, so a caret put there goes to the end. */
const TEXT_END = 2 ** 32 - 1;

/**
 * The editor of the cell in edit mode: a kit field drawn without its frame inside the cell (a
 * `TextBox`, a `NumberBox`, a `DateBox`, a `CheckBox` or a `DropDown`, by the column type; a
 * `DropDown`, `ComboBox` or `Lookup` over the items of a lookup column; a `TagBox` for a list of values,
 * `multiple`), or the column's own `editor`. Only one exists at a time in the cells; it is created when editing starts and disposed when
 * it ends. The edit form makes one per field, with its frame and label (`form`: the field props the
 * form gives). `prepare` sees the kit field's props first and may change them, or say no (`false`).
 */
export class CellEditor<T> {
  readonly kind: EditorKind;
  /** The part placed in the cell. */
  readonly box: Component<HTMLDivElement>;
  /** The edit was called off before the editor was created. */
  readonly cancelled: boolean = false;
  private readonly field: Field<any> | null = null;
  /** A custom editor's content, when it is a component. */
  private content: ComponentBase | null = null;
  private custom: unknown;
  private customText: string | undefined;
  /** A `list` column whose options are still loading. */
  private loadingOptions = false;
  /** The text typed to start editing is in the input. */
  private typedIn = false;
  /** The lookup editor's own data source, on the adapter of the column's source. */
  private ownSource: data.DataSource<any, any> | null = null;
  private disposed = false;

  constructor(
    private readonly model: GridModel<T>,
    readonly column: GridColumn<T>,
    /** The row itself. */
    private readonly row: T,
    /** The values entered in the row when the editor is created. */
    private readonly entered: data.RowCheckContext<T>,
    private readonly value: unknown,
    private readonly initialText: string | undefined,
    private readonly host: EditorHost,
    owner: ComponentBase,
    prepare: (options: Options) => boolean = () => true,
    private readonly form: Options | null = null,
  ) {
    this.custom = value;
    const type = column.type;
    this.kind = column.editor ? 'custom' : column.multiple ? 'tags' : column.lookup ? 'lookup' : type === 'number' || type === 'boolean' || type === 'list' ? type : isDateType(type) ? 'date' : 'text';
    const box = new Component<HTMLDivElement>('div');
    this.box = box;
    owner.controls.add(box);
    box.class.add('mx-data-grid__editor');
    box.attr.add({ 'data-kind': this.kind });
    if (column.editor) {
      if (!prepare({})) {
        this.cancelled = true;
        return;
      }
      const ctx: EditorContext<T> = {
        row,
        values: entered.values,
        getValue: entered.getValue,
        column,
        lookup: column.lookup,
        value,
        initialText,
        setValue: (v, text) => {
          this.custom = v;
          this.customText = text;
        },
        commit: () => host.commit(),
        cancel: () => host.cancel(),
      };
      const content = column.editor(ctx);
      if (content instanceof Field) {
        content.value = value;
        if (form) for (const [name, given] of Object.entries(form)) if (name in content && given !== undefined) (content as unknown as Options)[name] = given;
      } else if (form && content instanceof ComponentBase) {
        part<HTMLSpanElement>(box, 'span', 'mx-data-grid__form-label').setText(String(read(form.label as string | (() => string)) ?? ''));
      }
      this.field = content instanceof Field ? content : null;
      if (content instanceof ComponentBase) {
        this.content = content;
        box.controls.add(content);
      }
    } else {
      const options = this.kind === 'lookup' ? this.lookupOptions() : this.kind === 'tags' ? this.tagsOptions() : this.options();
      if (!prepare(options)) {
        this.cancelled = true;
        this.ownSource?.dispose();
        return;
      }
      this.field = this.kind === 'lookup' ? this.createLookup(options) : this.kind === 'tags' ? this.createTags(options) : this.createField(options);
      box.controls.add(this.field);
    }
    if (!form) this.field?.attr.add({ 'data-in-cell': '' });
  }

  /** The editor component: the kit field, or a custom editor's content. */
  get editor(): ComponentBase | null {
    return this.field ?? this.content;
  }

  /** The part that takes the keys: the input, the check box, the list's field. */
  get inputPart(): ComponentBase | null {
    return this.field?.focusPart ?? null;
  }

  /** A lookup's list is open. */
  get listOpen(): boolean {
    return !!(this.field as unknown as { opened?: boolean } | null)?.opened;
  }

  /** Text is typed in a list's `TagBox` (Escape takes it away first). */
  get typing(): boolean {
    return this.kind === 'tags' && !!(this.inputPart?.element as HTMLInputElement | undefined)?.value;
  }

  /** Focuses the editor; the text is selected, or the caret goes after what was typed to start editing (a lookup's list opens and searches it). */
  focus() {
    const field = this.field;
    if (!field) {
      focusFirstIn(this.box, 'any', { preventScroll: true });
      return;
    }
    field.focus();
    const typed = this.initialText !== undefined && !this.typedIn;
    if (this.kind === 'tags') {
      this.typedIn = true;
      if (typed && this.initialText) (field as TagBox<unknown, unknown>).typeText(this.initialText);
      return;
    }
    if (this.kind === 'lookup') {
      this.typedIn = true;
      if (!typed || !this.initialText) return;
      if (field instanceof DropDown) field.open(this.initialText);
      else if (field instanceof ComboBox) field.typeText(this.initialText);
      return;
    }
    if (this.kind !== 'text' && this.kind !== 'number') return;
    if (typed && field instanceof NumberBox) field.typeText(this.initialText!);
    this.typedIn = true;
    if (!typed && this.model.settings.get('selectTextOnEditStart')) (field as TextBox | NumberBox).select();
    else this.inputPart!.attr.add({ setSelectionRange: [TEXT_END, TEXT_END] });
  }

  /** Reads the value; a number or a date that cannot be read is reported, not kept. */
  read(): EditorValue {
    const field = this.field;
    switch (this.kind) {
      case 'custom':
        return { ok: true, value: field ? field.value : this.custom };
      case 'boolean':
        return { ok: true, value: !!field!.value };
      case 'list':
        return { ok: true, value: this.loadingOptions ? this.value : (field!.value ?? null) };
      case 'lookup':
        return { ok: true, value: field!.value ?? null };
      case 'tags': {
        if (this.loadingOptions) return { ok: true, value: this.value };
        const list = (field!.value as readonly unknown[] | null) ?? [];
        // No values left where there were none keeps the cell as it was (`null` stays `null`).
        return { ok: true, value: emptyCell(list) && emptyCell(this.value) ? this.value : [...list] };
      }
      case 'date': {
        const box = field as DateBox;
        if (box.unfinished) return { ok: false, message: this.model.text('invalidDate') };
        return { ok: true, value: dateLike(box.value, this.value, this.column.type === 'datetime') };
      }
      case 'number': {
        const n = parseNumber((field as NumberBox).inputText, this.model.formatter.locale);
        if (n !== null && Number.isNaN(n)) return { ok: false, message: this.model.text('gridInvalidNumber') };
        return { ok: true, value: n };
      }
      default: {
        const text = (field as TextBox).value;
        return { ok: true, value: text === '' && data.isEmpty(this.value) ? this.value : text };
      }
    }
  }

  /** What the editor chose for its value, to show for that key: the lookup item (the items of a list of keys), or the text a custom editor gave. */
  chosen(): unknown {
    if (this.kind === 'custom') return this.customText;
    if (this.kind === 'tags') return this.column.lookup ? (this.field as TagBox<unknown, unknown>).selectedItems : undefined;
    const field = this.field as unknown as { selectedItem?: unknown } | null;
    return this.kind === 'lookup' ? field?.selectedItem : undefined;
  }

  /**
   * Whether a key belongs to the editor rather than to the grid: arrows and Home/End inside text,
   * the arrows of a list, Space, and everything in a custom editor but Tab, Enter and Escape.
   */
  ownsKey(e: KeyboardEvent): boolean {
    switch (e.key) {
      case 'ArrowLeft':
      case 'ArrowRight':
      case 'Home':
      case 'End':
        return this.kind !== 'boolean';
      case 'ArrowUp':
      case 'ArrowDown':
        return this.kind === 'list' || this.kind === 'lookup' || this.kind === 'tags' || this.kind === 'custom';
      case 'Enter':
        return false;
      case ' ':
        return true;
      default:
        return this.kind === 'custom' && e.key !== 'Tab' && e.key !== 'Escape';
    }
  }

  dispose() {
    this.disposed = true;
    void this.box.dispose();
    this.ownSource?.dispose();
  }

  private options(): Options {
    const own = this.cellOptions();
    if (!this.form) return own;
    // In the form: framed, with the spin buttons; no alignment of the cell.
    delete own.showSpinButtons;
    delete own.align;
    return { ...own, ...this.form };
  }

  private cellOptions(): Options {
    const col = this.column;
    const label = readField(col, 'title') ?? '';
    const align = this.model.columns.align(col.field);
    const value = this.value;
    const common = { label, labelMode: 'hidden' as const };
    switch (this.kind) {
      case 'number':
        return { ...common, value: typeof value === 'number' ? value : null, showSpinButtons: false, locale: this.model.formatter.locale, align };
      case 'date':
        return { ...common, value: data.toDate(value), locale: this.model.formatter.locale, type: col.type === 'datetime' ? 'datetime' : 'date' };
      case 'boolean':
        return { ...common, value: !!value };
      case 'list':
        return { label, labelMode: 'hidden', value: value ?? null };
      default:
        return { ...common, value: this.initialText ?? (data.isEmpty(value) ? '' : String(value)), align, spellcheck: false, autocomplete: 'off' };
    }
  }

  private createField(options: Options): Field<any> {
    switch (this.kind) {
      case 'number':
        return new NumberBox(options);
      case 'date':
        return new DateBox(options);
      case 'boolean':
        return new CheckBox(options);
      case 'list':
        return this.createList(options);
      default:
        return new TextBox(options);
    }
  }

  private createList(options: Options): Field<any> {
    const list = new DropDown<DropDownItem, unknown>(options);
    this.withChoices(list, (choices) => {
      const items: DropDownItem[] = choices.map(optionOf).map((o) => ({ value: o.value, text: o.label }));
      if (!this.model.isRequired(this.column)) items.unshift({ value: null, text: this.model.text('gridEmptyOption') });
      list.items = items;
      const typed = this.initialText;
      if (!typed) return;
      const collator = this.model.formatter.collator;
      const match = items.find((item) => item.value !== null && collator.compare(String(item.text).slice(0, typed.length), typed) === 0);
      if (match && !sameValue(match.value, list.value)) list.value = match.value;
    });
    return list;
  }

  /** Gives a `list` column's choices to its field: those of a function once they come, the field read-only meanwhile. */
  private withChoices(field: Field<any>, fill: (choices: readonly ListOption[]) => void) {
    const source = this.column.options;
    if (typeof source !== 'function') {
      fill(source ?? []);
      return;
    }
    this.loadingOptions = true;
    field.readOnly = true;
    void Promise.resolve()
      .then(() => untracked(() => source(this.row, this.entered)))
      .catch(() => [] as readonly ListOption[])
      .then((choices) => {
        if (field.isDisposed) return;
        this.loadingOptions = false;
        field.readOnly = false;
        fill(choices);
      });
  }

  /**
   * The props of a list's `TagBox` (`multiple`): a lookup's items, as its own editor has them; a `list` column's
   * choices; or, for the other types, no items: a typed text is read as the column type and becomes a value.
   */
  private tagsOptions(): Options {
    const col = this.column;
    let options: Options;
    if (col.lookup) {
      options = this.lookupOptions();
      delete options.searchEnabled;
    } else {
      options = { label: readField(col, 'title') ?? '', labelMode: 'hidden', textField: 'text', valueField: 'value' };
      if (col.type === 'list') {
        if (Array.isArray(col.options)) options.items = choiceItems(col.options);
      } else {
        const one = { ...col, multiple: false };
        const formatter = this.model.formatter;
        Object.assign(options, {
          items: [],
          acceptCustomValue: true,
          showDropDownButton: false,
          openOnFieldClick: false,
          // No list to open while typing.
          minSearchLength: Number.MAX_SAFE_INTEGER,
          customValue: (text: string) => {
            const read = formatter.parse(one, text, undefined);
            return read.ok && !data.isEmpty(read.value) ? read.value : null;
          },
        });
      }
      Object.assign(options, this.form);
    }
    options.value = listValues(this.value);
    return options;
  }

  /** A list's `TagBox`: a pick adds or takes away a value and the list stays open; Enter on an empty input, Tab or leaving keeps the values. */
  private createTags(options: Options): Field<any> {
    const col = this.column;
    const box = new TagBox<any, unknown>(options);
    if (!col.lookup && col.type === 'list' && typeof col.options === 'function') this.withChoices(box, (choices) => (box.items = choiceItems(choices)));
    return box;
  }

  /**
   * The props of a lookup's editor: its items narrowed for the row (`lookup.filter`), from the
   * array, or from a data source of its own over the column's adapter (so its search never changes
   * a source the page shows elsewhere), with search, the clear button and `editorOptions`.
   */
  private lookupOptions(): Options {
    const col = this.column;
    const lookup = col.lookup!;
    const lookups = this.model.lookups;
    const items = lookups.items(col);
    const source = readField(lookup, 'dataSource');
    const search = lookups.search(col, this.row, this.entered);
    const options: Options = {
      label: readField(col, 'title') ?? '',
      labelMode: 'hidden',
      value: data.isEmpty(this.value) ? null : this.value,
      textField: (item: unknown) => lookups.textOf(col, item),
      clearButton: lookup.allowClearing ?? false,
      searchEnabled: true,
    };
    // The editor reads the column's cache: the same rule for keys.
    if (lookup.normalizeKey) options.normalizeKey = lookup.normalizeKey;
    if (Array.isArray(source)) {
      const test = search.filter ? data.createRowFilter<object>(search.filter, { locale: search.locale }) : null;
      options.items = test ? source.filter((item) => item !== null && typeof item === 'object' && test(item as object)) : source;
      options.valueField = lookup.valueField ?? ((item: unknown) => items!.valueOf(item));
    } else if (source) {
      const keys = (source as data.DataSource<any, any>).adapter.keys.fields;
      options.valueField = lookup.valueField ?? (keys?.length === 1 ? keys[0] : (item: unknown) => items!.valueOf(item));
      options.searchEnabled = !!search.searchFields?.length;
      this.ownSource = new data.DataSource<any, any>({
        adapter: (source as data.DataSource<any, any>).adapter,
        loadMode: 'blocks',
        pageSize: Math.max(1, Math.floor(lookup.pageSize ?? 50)),
        filter: search.filter,
        searchFields: search.searchFields?.length ? search.searchFields : undefined,
        params: (source as data.DataSource<any, any>).params,
      });
      options.dataSource = this.ownSource;
    }
    Object.assign(options, lookup.editorOptions, this.form);
    return options;
  }

  /** The lookup's editor: a `DropDown` (default), a `ComboBox` (it searches as it is typed in, so it needs a field to search) or a `Lookup`. A pick commits the cell. */
  private createLookup(options: Options): Field<any> {
    const kind = this.column.lookup!.editor ?? 'dropdown';
    const canType = !this.ownSource || options.searchEnabled !== false;
    let field: Field<any>;
    if (kind === 'combobox' && canType) {
      const props = { ...options };
      delete props.searchEnabled;
      field = new ComboBox<any, unknown>(props);
    } else if (kind === 'lookup') field = new Lookup<any, unknown>(options);
    else field = new DropDown<any, unknown>(options);
    // Picking an item is the whole edit: the cell keeps it, unless something else (Tab) already moved on.
    field.onValueChanged((e) => {
      if (e.byUser) queueMicrotask(() => !this.disposed && this.host.commit());
    });
    return field;
  }
}

/** A list's choices as `TagBox` items. */
function choiceItems(choices: readonly ListOption[]): { value: unknown; text: string }[] {
  return choices.map(optionOf).map((o) => ({ value: o.value, text: o.label }));
}
