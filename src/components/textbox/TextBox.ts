import { Emitter, type Bind, type Event as MotifEvent, type IBaseProp, type ComponentBase, type Component } from '@motifx/core';
import type { EnterKeyHint } from '../../core/enter-key-hint';
import type { InputMode } from '../../core/input-mode';
import { uiLocale } from '../../core/ui-locale';
import type { EnterKeyEventArgs } from '../../parts/field/enter-key-event-args';
import { Field } from '../../parts/field/Field';
import { InputMask } from '../../parts/mask/InputMask';
import type { MaskChar } from '../../parts/mask/mask-char';
import type { ValidationRule } from '../../parts/validation/validation-rule';
import type { TextBoxProps } from './text-box-props';
import type { TextBoxType } from './text-box-type';
import { onLanguage } from '../../core/on-language';
import { clearParts, glyphPart, loose, part, removePart } from '../../core/draw-parts';
import { mark, put } from '../../core/part-writes';

const OWN = [
  'type',
  'placeholder',
  'maxLength',
  'minLength',
  'showCounter',
  'clearButton',
  'passwordReveal',
  'updateOn',
  'selectOnFocus',
  'align',
  'inputMode',
  'enterKeyHint',
  'autocomplete',
  'spellcheck',
  'name',
  // The characters before the mask that uses them.
  'maskChars',
  'maskPlaceholder',
  'maskValue',
  'showMask',
  'mask',
] as const;

const MASKING = ['mask', 'maskChars', 'maskPlaceholder', 'showMask'] as const;

/** Types the browser lets a script move the caret in; a mask needs that. */
const CARET_TYPES = ['text', 'search', 'tel', 'url', 'password'];

const PARTS = Symbol('mx.textbox');

interface Parts {
  mask: InputMask | null;
  reveal: Component<HTMLButtonElement> | null;
  stopRevealLabel: (() => void) | null;
  revealed: boolean;
  /** The text was selected on focus: the mouseup of the same click must not undo it. */
  keepSelection: boolean;
  enter: Emitter<EnterKeyEventArgs<string>>;
}

/**
 * A single-line text field with a label, a placeholder, a clear button, a password reveal button, a
 * character counter, a mask (`(000) 000 00 00`) and validation. `x-model` provides two-way binding.
 *
 * @example
 * <TextBox label="&Email" type="email" required x-model={() => this.form.email} />
 * <TextBox label="Phone" mask="(000) 000 00 00" x-model={() => this.form.phone} />
 *
 * const name = new TextBox({ label: 'Name', clearButton: true });
 * this.panel.controls.add(name);
 * name.value = 'Ada';
 */
export class TextBox extends Field<string, TextBoxProps> {
  constructor(props?: IBaseProp<TextBoxProps>) {
    super(props);
    const own = (this.props ?? {}) as TextBoxProps;
    this.class.add('mx-text-box');

    this.observeProperty('type', () => this.renderType());
    this.observeProperty('passwordReveal', () => this.renderType());
    this.observeProperty('placeholder', () => this.renderPlaceholder());
    this.observeProperty('maxLength', () => this.renderMaxLength());
    this.observeProperty('showCounter', () => this.renderCounter());
    this.observeProperty('clearButton', () => this.renderClear());
    this.observeProperty<string>('align', (align) => put(this, 'data-align', align ?? 'start'));
    this.observeProperty<string>('inputMode', (mode) => this.setAttribute('inputmode', mode));
    this.observeProperty<string>('enterKeyHint', (hint) => this.setAttribute('enterkeyhint', hint));
    this.observeProperty<string>('autocomplete', (value) => this.setAttribute('autocomplete', value));
    this.observeProperty<boolean>('spellcheck', (on) => this.setAttribute('spellcheck', on === undefined ? undefined : String(on)));
    this.observeProperty<string>('name', (name) => this.setAttribute('name', name));
    for (const name of MASKING) this.observeProperty(name, () => this.renderMask());
    this.observeProperty('maskValue', () => this.renderMask());

    for (const name of OWN) if (own[name] !== undefined) this.bindProperty(name, own[name]);
    if (own.onEnter) this.onEnter(own.onEnter);

    this.listen();
    this.motif.setDisposable(() => {
      const parts = this.textParts;
      parts.mask?.destroy();
      parts.stopRevealLabel?.();
      parts.enter.dispose();
    });
  }

  get type(): TextBoxType {
    return this.getProperty<TextBoxType | undefined>('type') ?? 'text';
  }
  set type(value: Bind<TextBoxType>) {
    this.assignProperty('type', value);
  }
  get placeholder(): string {
    return this.getProperty<string | undefined>('placeholder') ?? '';
  }
  set placeholder(value: Bind<string>) {
    this.assignProperty('placeholder', value);
  }
  get maxLength(): number | null {
    return this.getProperty<number | undefined>('maxLength') ?? null;
  }
  set maxLength(value: Bind<number | null>) {
    this.assignProperty('maxLength', value);
  }
  get minLength(): number | null {
    return this.getProperty<number | undefined>('minLength') ?? null;
  }
  set minLength(value: Bind<number | null>) {
    this.assignProperty('minLength', value);
  }
  get showCounter(): boolean {
    return !!this.getProperty<boolean>('showCounter');
  }
  set showCounter(value: Bind<boolean>) {
    this.assignProperty('showCounter', value, Boolean);
  }
  get clearButton(): boolean {
    return !!this.getProperty<boolean>('clearButton');
  }
  set clearButton(value: Bind<boolean>) {
    this.assignProperty('clearButton', value, Boolean);
  }
  get passwordReveal(): boolean {
    return this.getProperty<boolean | undefined>('passwordReveal') !== false;
  }
  set passwordReveal(value: Bind<boolean>) {
    this.assignProperty('passwordReveal', value, Boolean);
  }
  get updateOn(): 'input' | 'change' {
    return this.getProperty<'input' | 'change' | undefined>('updateOn') ?? 'input';
  }
  set updateOn(value: Bind<'input' | 'change'>) {
    this.assignProperty('updateOn', value);
  }
  get selectOnFocus(): boolean {
    return !!this.getProperty<boolean>('selectOnFocus');
  }
  set selectOnFocus(value: Bind<boolean>) {
    this.assignProperty('selectOnFocus', value, Boolean);
  }
  get align(): 'start' | 'center' | 'end' {
    return this.getProperty<'start' | 'center' | 'end' | undefined>('align') ?? 'start';
  }
  set align(value: Bind<'start' | 'center' | 'end'>) {
    this.assignProperty('align', value);
  }
  get inputMode(): InputMode | null {
    return this.getProperty<InputMode | undefined>('inputMode') ?? null;
  }
  set inputMode(value: Bind<InputMode | null>) {
    this.assignProperty('inputMode', value);
  }
  get enterKeyHint(): EnterKeyHint | null {
    return this.getProperty<EnterKeyHint | undefined>('enterKeyHint') ?? null;
  }
  set enterKeyHint(value: Bind<EnterKeyHint | null>) {
    this.assignProperty('enterKeyHint', value);
  }
  get autocomplete(): string {
    return this.getProperty<string | undefined>('autocomplete') ?? '';
  }
  set autocomplete(value: Bind<string>) {
    this.assignProperty('autocomplete', value);
  }
  get spellcheck(): boolean | null {
    return this.getProperty<boolean | undefined>('spellcheck') ?? null;
  }
  set spellcheck(value: Bind<boolean>) {
    this.assignProperty('spellcheck', value, Boolean);
  }
  get name(): string {
    return this.getProperty<string | undefined>('name') ?? '';
  }
  set name(value: Bind<string>) {
    this.assignProperty('name', value);
  }
  get mask(): string {
    return this.getProperty<string | undefined>('mask') ?? '';
  }
  set mask(value: Bind<string>) {
    this.assignProperty('mask', value);
  }
  get maskChars(): Readonly<Record<string, MaskChar>> {
    return this.getProperty<Readonly<Record<string, MaskChar>> | undefined>('maskChars') ?? {};
  }
  set maskChars(value: Bind<Readonly<Record<string, MaskChar>>>) {
    this.assignProperty('maskChars', value);
  }
  get maskPlaceholder(): string {
    return this.getProperty<string | undefined>('maskPlaceholder') ?? '_';
  }
  set maskPlaceholder(value: Bind<string>) {
    this.assignProperty('maskPlaceholder', value);
  }
  get maskValue(): 'raw' | 'formatted' {
    return this.getProperty<'raw' | 'formatted' | undefined>('maskValue') ?? 'raw';
  }
  set maskValue(value: Bind<'raw' | 'formatted'>) {
    this.assignProperty('maskValue', value);
  }
  get showMask(): 'always' | 'focus' {
    return this.getProperty<'always' | 'focus' | undefined>('showMask') ?? 'focus';
  }
  set showMask(value: Bind<'always' | 'focus'>) {
    this.assignProperty('showMask', value);
  }

  /** Indicates that every position of the mask is filled. This is `true` without a mask. */
  get maskComplete(): boolean {
    return this.textParts.mask?.complete ?? true;
  }

  /** The text input as a component: write its attributes with `put` and call its methods through `attr`. */
  get inputPart(): ComponentBase<HTMLInputElement> {
    return this.controlPart as ComponentBase<HTMLInputElement>;
  }

  get onEnter(): MotifEvent<EnterKeyEventArgs<string>> {
    return this.textParts.enter.event;
  }

  /** Selects all text. The selection is made a moment later, not before the call returns. */
  select(): void {
    this.controlPart.attr.add({ select: true });
  }

  /** Clears the field, as the clear button does. */
  clear(): void {
    this.commit('');
  }

  /**
   * Puts `text` in the field as if the user typed it in place of what was there: the input shows it (in the shape of the
   * mask, if there is one), the caret goes to its end, and the value follows as typing commits it (`updateOn`).
   */
  typeText(text: string): void {
    if (this.peekProperty('readOnly')) return;
    const mask = this.textParts.mask;
    // A mask shows the text and puts the caret after what was typed itself.
    if (mask) mask.setFormatted(text);
    else this.inputPart.attr.add({ value: text, setSelectionRange: [text.length, text.length] });
    this.inputChanged();
  }

  protected override get controlTag(): string {
    return 'input';
  }

  protected createControl(): ComponentBase {
    const input = loose<HTMLInputElement>('input', 'mx-field__input');
    input.attr.add({ type: 'text' });
    return input;
  }

  protected emptyValue(): string {
    return '';
  }

  protected override normalizeValue(value: string): string {
    const text = value == null ? '' : String(value);
    const mask = this.textParts.mask;
    return mask ? mask.conform(text, this.peekProperty('maskValue') === 'formatted') : text;
  }

  protected renderValue(value: string): void {
    const mask = this.textParts.mask;
    if (mask && this.peekProperty('maskValue') === 'formatted') mask.setFormatted(value);
    else if (mask) mask.setRaw(value);
    // browser object read: allowed exception
    else if (this.inputPart.element.value !== value) this.controlPart.attr.add({ value });
    this.renderCounter();
  }

  protected override builtInRules(): ValidationRule<string>[] {
    const rules = super.builtInRules();
    const mask = this.textParts.mask;
    const min = this.peekProperty<number>('minLength');
    const max = mask ? undefined : this.peekProperty<number>('maxLength');
    if (min || max) rules.push({ type: 'length', min: min || undefined, max: max || undefined });
    const type = this.peekProperty<TextBoxType>('type');
    if (type === 'email' || type === 'url') rules.push({ type });
    if (mask) rules.push({ type: 'custom', check: () => mask.complete, message: () => uiLocale.strings.incomplete });
    return rules;
  }

  private get textParts(): Parts {
    const self = this as unknown as { [PARTS]?: Parts };
    return (self[PARTS] ??= {
      mask: null,
      reveal: null,
      stopRevealLabel: null,
      revealed: false,
      keepSelection: false,
      enter: new Emitter(),
    });
  }

  /** What the input holds, as the value. */
  private readInput(): string {
    const mask = this.textParts.mask;
    // browser object read: allowed exception
    if (!mask) return this.inputPart.element.value;
    return this.peekProperty('maskValue') === 'formatted' ? mask.formatted : mask.raw;
  }

  /** What the user typed is in the input: the counter follows, and the value too unless it waits for `change`. */
  private inputChanged(e?: Event): void {
    this.renderCounter();
    if (this.peekProperty('updateOn') !== 'change') this.commit(this.readInput(), e);
  }

  private listen(): void {
    this.controlPart.motif.on('input', (_, e) => this.inputChanged(e));
    this.controlPart.motif.on('change', (_, e) => this.commit(this.readInput(), e));
    this.controlPart.motif.on('keydown', (_, e) => this.keyDown(e));
    this.controlPart.motif.on('focus', () => this.gotFocus());
    this.controlPart.motif.on('blur', () => (this.textParts.keepSelection = false));
    this.controlPart.motif.on('mouseup', (_, e) => {
      if (!this.textParts.keepSelection) return;
      this.textParts.keepSelection = false;
      e.preventDefault();
    });
  }

  private keyDown(e: KeyboardEvent): void {
    this.textParts.keepSelection = false;
    if (e.key === 'Enter' && !e.isComposing) {
      this.commit(this.readInput(), e);
      this.textParts.enter.fire({ value: this.peekValue(), source: this, event: e });
    } else if (e.key === 'Escape' && this.peekProperty('clearButton') && !this.peekProperty('readOnly') && !this.isEmptyValue(this.peekValue())) {
      e.preventDefault();
      e.stopPropagation();
      this.commit('', e);
    }
  }

  private gotFocus(): void {
    if (!this.peekProperty('selectOnFocus')) return;
    this.controlPart.attr.add({ select: true });
    this.textParts.keepSelection = true;
  }

  private setAttribute(name: string, value: string | undefined): void {
    put(this.controlPart, name, value);
  }

  /** A placeholder, or a mask always shown, is in the empty box: a floating label stays over it. */
  private renderPlaceholder(): void {
    const text = this.peekProperty<string>('placeholder');
    this.setAttribute('placeholder', text);
    mark(this, 'data-placeholder', !!text || (!!this.textParts.mask && this.peekProperty('showMask') === 'always'));
  }

  private renderMaxLength(): void {
    const max = this.peekProperty<number>('maxLength');
    this.setAttribute('maxlength', max && !this.textParts.mask ? String(max) : undefined);
    this.renderCounter();
  }

  private renderCounter(): void {
    if (!this.peekProperty('showCounter')) {
      this.setCounter('');
      return;
    }
    const length = this.readInput().length;
    const max = this.peekProperty<number>('maxLength');
    this.setCounter(max ? `${length}/${max}` : String(length));
  }

  private renderType(): void {
    const parts = this.textParts;
    const type = this.peekProperty<TextBoxType>('type') ?? 'text';
    const password = type === 'password';
    const reveal = password && this.peekProperty('passwordReveal') !== false;
    if (!reveal) parts.revealed = false;
    let shown: string = password && parts.revealed ? 'text' : type;
    if (parts.mask && !CARET_TYPES.includes(shown)) shown = 'text';
    put(this.controlPart, 'type', shown);
    this.renderReveal(reveal);
  }

  private renderReveal(on: boolean): void {
    const parts = this.textParts;
    if (!on) {
      parts.stopRevealLabel?.();
      removePart(parts.reveal);
      parts.reveal = parts.stopRevealLabel = null;
      return;
    }
    if (!parts.reveal) {
      const reveal = part<HTMLButtonElement>(this.area('tools'), 'button', 'mx-field__button mx-text-box__reveal');
      reveal.attr.add({ type: 'button' });
      reveal.motif.on('click', () => this.toggleReveal());
      parts.stopRevealLabel = onLanguage(this, () => put(reveal, 'aria-label', uiLocale.strings.showPassword));
      parts.reveal = reveal;
    }
    put(parts.reveal, 'aria-pressed', String(parts.revealed));
    clearParts(parts.reveal);
    glyphPart(parts.reveal, parts.revealed ? 'eye-closed' : 'eye-open');
  }

  private toggleReveal(): void {
    const parts = this.textParts;
    // browser object read: allowed exception
    const { selectionStart, selectionEnd } = this.inputPart.element;
    parts.revealed = !parts.revealed;
    this.renderType();
    if (selectionStart !== null) this.controlPart.attr.add({ setSelectionRange: [selectionStart, selectionEnd] });
  }

  private renderClear(): void {
    this.showClearButton(!!this.peekProperty('clearButton'), (e) => this.commit('', e), 'mx-text-box__clear');
  }

  private renderMask(): void {
    const parts = this.textParts;
    const pattern = this.peekProperty<string>('mask');
    if (!pattern) {
      if (!parts.mask) return;
      parts.mask.destroy();
      parts.mask = null;
      this.controlPart.attr.add({ value: this.peekValue() });
    } else {
      const options = {
        mask: pattern,
        chars: this.peekProperty<Readonly<Record<string, MaskChar>>>('maskChars'),
        placeholder: this.peekProperty<string>('maskPlaceholder'),
        showMask: this.peekProperty<'always' | 'focus'>('showMask'),
      };
      if (parts.mask) parts.mask.update(options);
      else parts.mask = new InputMask(this.inputPart, options);
      this.renderValue(this.peekValue());
    }
    this.renderType();
    this.renderPlaceholder();
    this.renderMaxLength();
    // The value takes the shape of the new mask.
    const shaped = this.readInput();
    if (shaped !== this.peekValue()) {
      this.changeProperty('value', shaped);
      this.bindings.writeModel(shaped);
    }
  }
}
