import type { Bind, Component, ComponentBase, IBaseProp } from '@motifx/core';
import { expression } from '@motifx-community/data';
import { clearParts, loose, part, partBefore, textPart } from '../../core/draw-parts';
import { holdsFocus } from '../../core/focus';
import { boxOf, isInPage, measure, onLayout, onLookChange, styleOf, type Box } from '../../core/measure';
import { windowOf } from '../../core/page-documents';
import { callNow, css, kept, mark, put, text as writeText } from '../../core/part-writes';
import { uiLocale } from '../../core/ui-locale';
import type { UiStrings } from '../../core/ui-strings';
import { onLanguage } from '../../core/on-language';
import { Field } from '../../parts/field/Field';
import { OptionList } from '../../parts/list/OptionList';
import { Popup } from '../../parts/popup/Popup';
import type { ValidationRule } from '../../parts/validation/validation-rule';
import type { ExpressionEditorProps } from './expression-editor-props';

const OWN = ['schema', 'template', 'multiline', 'rows', 'expect', 'functions', 'placeholder', 'suggest'] as const;

const PADDING = ['padding-block-start', 'padding-inline-end', 'padding-block-end', 'padding-inline-start'] as const;

/** The English words the problems name, by the text of the kit that says them in its language. */
const WORDS: Record<string, keyof UiStrings> = {
  'a value': 'expressionWordValue',
  'a name': 'expressionWordName',
  'an operator': 'expressionWordOperator',
  'an operator or the end': 'expressionWordOperatorOrEnd',
  'a day or a moment': 'expressionWordTemporal',
  'a short function': 'expressionWordLambda',
};

const PARTS = Symbol('mx.expression-editor');

type Completion = expression.Completion;

/** Where the text lies in the box, read in one round: the colored copy is laid exactly under it. */
interface Place {
  box: Box;
  control: Box;
  padding: Record<(typeof PADDING)[number], string>;
}

interface Parts {
  /** The colored copy of the text, under it: its pieces and the problems' lines. */
  layer: Component<HTMLDivElement>;
  /** The copy's lines, moved with the text's scroll. */
  lines: Component<HTMLDivElement>;
  /** The piece that starts at each offset of the text: a popup opens at one. */
  pieces: Map<number, ComponentBase>;
  /** An empty part at the start of the word the list completes. */
  marker: ComponentBase | null;
  /** Where the word the list completes starts; -1 while the list is closed. */
  wordAt: number;
  popup: Popup | null;
  list: OptionList<Completion> | null;
  detail: Component<HTMLDivElement> | null;
  completion: expression.CompletionResult | null;
  help: Popup | null;
  helpText: Component<HTMLDivElement> | null;
  /** What the box above the caret shows, so it is drawn again only when that changes. */
  helpShown: string;
  tree: expression.Tree | null;
  problems: readonly expression.Problem[];
  type: expression.Type | null;
  /** The text is being typed: the input handler reads and draws it once. */
  typing: boolean;
  /** The editor writes the text itself (a word chosen): what it writes offers no words. */
  writing: boolean;
  readPlace: () => Place | null;
  writePlace: (place: Place | null) => void;
}

const capital = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);

/** A part that shows code: it runs left to right on every page. */
function codePart<E extends HTMLElement>(parent: ComponentBase, tag: string, className: string): Component<E> {
  const drawn = part<E>(parent, tag, className);
  put(drawn, 'dir', 'ltr');
  return drawn;
}

/** A span of the text a line can be drawn under: one of no length is the character after it, or before it at the end. */
function lineSpan(at: expression.Span, length: number): expression.Span | null {
  const from = Math.max(0, Math.min(at[0], length));
  const to = Math.max(from, Math.min(at[1], length));
  if (to > from) return [from, to];
  if (from < length) return [from, from + 1];
  return from > 0 ? [from - 1, from] : null;
}

/**
 * The words the problems name, in the kit's language (`list or a day or a moment`, `1 to 3`); the types and the names
 * of the language stay as they are written.
 */
function localWords(value: string): string {
  let m = /^(\d+) or more$/.exec(value);
  if (m) return uiLocale.text('expressionWordOrMore', { count: m[1] });
  m = /^(\d+) to (\d+)$/.exec(value);
  if (m) return uiLocale.text('expressionWordBetween', { low: m[1], high: m[2] });
  // Joined with `or`: the longest words known first, as `a day or a moment` is one.
  const pieces = value.split(' or ');
  const said: string[] = [];
  for (let at = 0; at < pieces.length; ) {
    let taken = 1;
    for (let n = pieces.length - at; n > 1; n--) {
      if (WORDS[pieces.slice(at, at + n).join(' or ')]) {
        taken = n;
        break;
      }
    }
    const words = pieces.slice(at, at + taken).join(' or ');
    said.push(WORDS[words] ? uiLocale.text(WORDS[words]) : words);
    at += taken;
  }
  return said.join(` ${uiLocale.text('expressionWordOr')} `);
}

/**
 * The text of a problem of an expression in the kit's language, with what it names: for a list of problems an app shows
 * itself, as `ExpressionEditor.problemText` does.
 */
export function expressionProblemText(problem: expression.Problem): string {
  const params: Record<string, string | number> = {};
  for (const [name, value] of Object.entries(problem.params)) params[name] = typeof value === 'string' ? localWords(value) : value;
  const key = `expressionProblem${capital(problem.code)}` as keyof UiStrings;
  return key in uiLocale.strings ? uiLocale.text(key, params) : problem.message;
}

/** A function's parameters as they are written: `?` after one that may be left out, `...` before one that takes the rest. */
const paramText = (param: expression.FunctionParam) => `${param.rest ? '...' : ''}${param.name}${param.optional ? '?' : ''}`;

/**
 * A field for an expression of the data layer's language, or for a template with `{{ … }}` expressions in it. Its
 * text is colored by what each piece is, and its problems are underlined as it is typed: those of the writing, and
 * with a `schema`, those of the names, the fields and the types. The words that may be written at the caret come in a
 * list (Ctrl+Space shows it any time), the call the caret is in and the problem there in a box above it. The value is
 * the text; `tree` and `problems` are what it reads as.
 *
 * @example
 * <ExpressionEditor label="&Condition" schema={{ item: '{ total: number, status: text }' }} expect="boolean" x-model={() => this.rule.when} />
 *
 * const subject = new ExpressionEditor({ label: 'Subject', template: true, schema });
 * subject.value = 'Order {{ item.id }} is late';
 */
export class ExpressionEditor extends Field<string, ExpressionEditorProps> {
  constructor(props?: IBaseProp<ExpressionEditorProps>) {
    super(props);
    const own = (this.props ?? {}) as ExpressionEditorProps;
    this.class.add('mx-expression-editor');

    this.observeProperty<string>('placeholder', (text) => {
      put(this.controlPart, 'placeholder', text);
      mark(this, 'data-placeholder', !!text);
    });
    this.observeProperty('multiline', () => this.renderLines());
    this.observeProperty('rows', () => this.renderLines());
    for (const name of ['schema', 'template', 'expect', 'functions'] as const) this.observeProperty(name, () => this.renderValue(this.peekValue()));
    this.observeProperty('template', () => this.renderDirection());
    for (const name of OWN) if (own[name] !== undefined) this.bindProperty(name, own[name]);

    this.listen();
    this.renderLines();
    const parts = this.editorParts;
    this.motif.setDisposable(onLookChange(this, () => this.place()));
    this.motif.setDisposable(onLayout(this.controlPart, 'size', () => this.place(), { owner: this }));
    // In the kit's language again: the box above the caret.
    onLanguage(this, () => {
      parts.helpShown = '';
      if (parts.help?.isOpen) this.showHelp();
    });
  }

  get schema(): expression.Schema | null {
    return this.getProperty<expression.Schema | undefined>('schema') ?? null;
  }
  set schema(value: Bind<expression.Schema | null>) {
    this.assignProperty('schema', value);
  }
  get template(): boolean {
    return !!this.getProperty<boolean>('template');
  }
  set template(value: Bind<boolean>) {
    this.assignProperty('template', value, Boolean);
  }
  get multiline(): boolean {
    return !!this.getProperty<boolean>('multiline');
  }
  set multiline(value: Bind<boolean>) {
    this.assignProperty('multiline', value, Boolean);
  }
  get rows(): number {
    const rows = Math.floor(Number(this.getProperty<number | undefined>('rows')));
    return rows > 0 ? rows : 3;
  }
  set rows(value: Bind<number>) {
    this.assignProperty('rows', value);
  }
  get expect(): expression.Type | string | null {
    return this.getProperty<expression.Type | string | undefined>('expect') ?? null;
  }
  set expect(value: Bind<expression.Type | string | null>) {
    this.assignProperty('expect', value);
  }
  get functions(): readonly expression.Function[] {
    return this.getProperty<readonly expression.Function[] | undefined>('functions') ?? [];
  }
  set functions(value: Bind<readonly expression.Function[]>) {
    this.assignProperty('functions', value);
  }
  get placeholder(): string {
    return this.getProperty<string | undefined>('placeholder') ?? '';
  }
  set placeholder(value: Bind<string>) {
    this.assignProperty('placeholder', value);
  }
  get suggest(): boolean {
    return this.getProperty<boolean | undefined>('suggest') !== false;
  }
  set suggest(value: Bind<boolean>) {
    this.assignProperty('suggest', value, Boolean);
  }

  /** What the text reads as; `null` while it does not read, or is empty. */
  get tree(): expression.Tree | null {
    return this.getProperty<expression.Tree | null | undefined>('tree') ?? null;
  }

  /** The problems of the text, errors and warnings, where they are: those of the writing, and with a `schema`, of the checking. */
  get problems(): readonly expression.Problem[] {
    return this.getProperty<readonly expression.Problem[] | undefined>('problems') ?? [];
  }

  /** The type of the value the expression gives, with a `schema`; `null` without one, or while it does not read. */
  get resultType(): expression.Type | null {
    return this.getProperty<expression.Type | null | undefined>('resultType') ?? null;
  }

  /** The `<textarea>` as a component: write its attributes with `put` and call its methods through `attr`. */
  get textAreaPart(): ComponentBase<HTMLTextAreaElement> {
    return this.controlPart as ComponentBase<HTMLTextAreaElement>;
  }

  /** Where the selection starts in the text; the caret when nothing is selected. */
  get selectionStart(): number {
    return this.textAreaPart.element.selectionStart;
  }

  /** Where the selection ends in the text; the caret when nothing is selected. */
  get selectionEnd(): number {
    return this.textAreaPart.element.selectionEnd;
  }

  /** Selects from `start` to `end`, or puts the caret at `start` alone, at once. */
  setSelectionRange(start: number, end = start): void {
    callNow(this.controlPart, 'setSelectionRange', start, end);
  }

  /** Selects all text. */
  select(): void {
    this.controlPart.attr.add({ select: true });
  }

  /** Writes `text` over the selection, or at the caret, as typing it would (a name picked from a list of the page, say). */
  insertText(text: string): void {
    if (this.peekProperty('readOnly') || !this.isEnabled) return;
    this.focus();
    this.writeText(this.selectionStart, this.selectionEnd, text);
  }

  /** Shows the words that may be written at the caret, as Ctrl+Space does. */
  showSuggestions(): void {
    this.focus();
    this.offer(true);
  }

  closeSuggestions(): void {
    this.editorParts.popup?.close('code');
  }

  /** The text of a problem in the kit's language, with what it names. */
  problemText(problem: expression.Problem): string {
    return expressionProblemText(problem);
  }

  /** What a function does, in the kit's language for those of the library; an application's function says it itself. */
  functionText(fn: expression.Function): string {
    const key = `expressionFunction${capital(fn.name)}` as keyof UiStrings;
    return expression.functions.includes(fn) && key in uiLocale.strings ? uiLocale.text(key) : fn.description;
  }

  protected override get controlTag(): string {
    return 'textarea';
  }

  protected createControl(): ComponentBase {
    const area = loose<HTMLTextAreaElement>('textarea', 'mx-field__input mx-expression-editor__input');
    area.attr.add({ rows: '1', spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', 'aria-autocomplete': 'list' });
    return area;
  }

  protected emptyValue(): string {
    return '';
  }

  protected override normalizeValue(value: string): string {
    return value == null ? '' : String(value);
  }

  protected renderValue(value: string): void {
    const parts = this.editorParts;
    // Typed: the input handler reads the text and draws it once.
    if (parts.typing) return;
    if (this.textAreaPart.element.value !== value) this.controlPart.attr.add({ value });
    this.read(value);
    this.draw();
  }

  protected override builtInRules(): ValidationRule<string>[] {
    const rules = super.builtInRules();
    rules.push({
      type: 'custom',
      check: () => !this.firstError(),
      message: () => {
        const error = this.firstError();
        return error ? this.problemText(error) : '';
      },
    });
    return rules;
  }

  private firstError(): expression.Problem | undefined {
    return this.editorParts.problems.find((found) => found.severity === 'error');
  }

  private get editorParts(): Parts {
    const self = this as unknown as { [PARTS]?: Parts };
    return (self[PARTS] ??= this.createEditorParts());
  }

  private createEditorParts(): Parts {
    // Before the text in the box: drawn under it.
    const layer = partBefore<HTMLDivElement>(this.boxPart, this.controlPart, 'div', 'mx-expression-editor__layer');
    put(layer, 'aria-hidden', 'true');
    const lines = part<HTMLDivElement>(layer, 'div', 'mx-expression-editor__lines');
    const parts: Parts = {
      layer,
      lines,
      pieces: new Map(),
      marker: null,
      wordAt: -1,
      popup: null,
      list: null,
      detail: null,
      completion: null,
      help: null,
      helpText: null,
      helpShown: '',
      tree: null,
      problems: [],
      type: null,
      typing: false,
      writing: false,
      readPlace: () => {
        if (!isInPage(this.controlPart)) return null;
        return { box: boxOf(this.boxPart), control: boxOf(this.controlPart), padding: styleOf(this.controlPart, PADDING) };
      },
      writePlace: (place) => this.drawPlace(place),
    };
    return parts;
  }

  private get typedText(): string {
    return this.textAreaPart.element.value;
  }

  private get caret(): number {
    return this.textAreaPart.element.selectionEnd;
  }

  private get options(): expression.CompleteOptions {
    return { template: !!this.peekProperty('template'), functions: this.peekProperty<readonly expression.Function[]>('functions') ?? [] };
  }

  /** Reads the text: its tree, and its problems, those of the checking too with a schema. */
  private read(text: string): void {
    const parts = this.editorParts;
    let tree: expression.Tree | null = null;
    let problems: readonly expression.Problem[] = [];
    let type: expression.Type | null = null;
    if (text.trim()) {
      const options = this.options;
      const found = options.template ? expression.parseTemplate(text) : expression.parse(text);
      tree = found.tree;
      problems = found.problems;
      const schema = this.peekProperty<expression.Schema | null>('schema');
      if (tree && schema) {
        const expect = this.peekProperty<expression.Type | string | null>('expect') ?? undefined;
        const checked = expression.check(tree, schema, { expect, functions: options.functions });
        problems = checked.problems;
        type = checked.type;
      }
    }
    parts.tree = tree;
    parts.problems = problems;
    parts.type = type;
    this.setProperty('tree', tree);
    this.setProperty('problems', problems);
    this.setProperty('resultType', type);
    mark(this, 'data-problems', problems.some((found) => found.severity === 'error'));
  }

  /** Draws the colored copy of the text: a part for each piece, cut where a problem's line starts or ends. */
  private draw(): void {
    const parts = this.editorParts;
    const text = this.typedText;
    const pieces = expression.tokens(text, { template: !!this.peekProperty('template') });
    const lines: { span: expression.Span; severity: 'error' | 'warning' }[] = [];
    for (const found of parts.problems) {
      const span = lineSpan(found.at, text.length);
      if (span) lines.push({ span, severity: found.severity });
    }
    const cuts = new Set([0, text.length]);
    for (const piece of pieces) cuts.add(piece.at[0]).add(piece.at[1]);
    for (const line of lines) cuts.add(line.span[0]).add(line.span[1]);
    if (parts.wordAt >= 0 && parts.wordAt <= text.length) cuts.add(parts.wordAt);
    const at = [...cuts].sort((a, b) => a - b);
    clearParts(parts.lines);
    parts.pieces.clear();
    parts.marker = null;
    let next = 0;
    for (let k = 0; k < at.length; k++) {
      const from = at[k];
      if (from === parts.wordAt) parts.marker = part(parts.lines, 'span', 'mx-expression-editor__caret');
      const to = at[k + 1];
      if (to === undefined) break;
      while (next < pieces.length && pieces[next].at[1] <= from) next++;
      const piece = next < pieces.length && pieces[next].at[0] <= from ? pieces[next] : null;
      let severity: 'error' | 'warning' | null = null;
      for (const line of lines) {
        if (line.span[0] <= from && line.span[1] >= to && severity !== 'error') severity = line.severity;
      }
      const value = text.slice(from, to);
      if (!piece && !severity) {
        textPart(parts.lines, value);
        continue;
      }
      const drawn = part<HTMLSpanElement>(parts.lines, 'span', 'mx-expression-editor__piece');
      if (piece) put(drawn, 'data-kind', piece.kind);
      if (severity) put(drawn, 'data-problem', severity);
      writeText(drawn, value);
      if (piece && piece.at[0] === from) parts.pieces.set(from, drawn);
    }
    this.place();
  }

  /** Lays the copy under the text again, in the window's next round: its place, its size and its scroll. */
  private place(): void {
    const parts = this.editorParts;
    measure(this, parts.readPlace, parts.writePlace);
  }

  private drawPlace(place: Place | null): void {
    if (!place) return;
    const parts = this.editorParts;
    const { box, control, padding } = place;
    // The room inside the text's borders, without its scroll bars, from the box's own inner edge.
    const left = control.left + control.clientLeft - box.left - box.clientLeft;
    const top = control.top + control.clientTop - box.top - box.clientTop;
    // The copy's start is the box's; its scroll is the text's, which may run the other way.
    const start = box.rtl ? box.clientWidth - left - control.clientWidth : left;
    css(parts.layer, 'inset-block-start', `${top}px`);
    css(parts.layer, 'inset-inline-start', `${start}px`);
    css(parts.layer, 'inline-size', `${control.clientWidth}px`);
    css(parts.layer, 'block-size', `${control.clientHeight}px`);
    for (const name of PADDING) css(parts.layer, name, padding[name]);
    css(parts.lines, 'translate', `${control.rtl ? control.scrollStart : -control.scrollStart}px ${-control.scrollTop}px`);
  }

  /** An expression is code and runs left to right on every page; a template's text takes the way of its own words. */
  private renderDirection(): void {
    const way = this.peekProperty('template') ? 'auto' : 'ltr';
    put(this.controlPart, 'dir', way);
    put(this.editorParts.layer, 'dir', way);
    this.place();
  }

  private renderLines(): void {
    const on = !!this.peekProperty('multiline');
    put(this.controlPart, 'rows', on ? String(this.rows) : '1');
    put(this.controlPart, 'wrap', on ? 'soft' : 'off');
    put(this.controlPart, 'aria-multiline', String(on));
    mark(this, 'data-multiline', on);
    this.place();
  }

  private listen(): void {
    const control = this.controlPart;
    control.motif.on('input', (_, e) => this.typed(e as InputEvent));
    control.motif.on('keydown', (_, e) => this.keyDown(e));
    control.motif.on('keyup', (_, e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(e.key)) this.followCaret();
    });
    control.motif.on('click', () => this.followCaret());
    control.motif.on('focus', () => this.followCaret());
    control.motif.on('scroll', () => this.place());
    control.motif.on('blur', () => {
      const parts = this.editorParts;
      parts.popup?.close('focus');
      parts.help?.close('focus');
    });
  }

  /** The user typed (or the editor wrote) the text: read, drawn, and the words for the caret offered or not. */
  private typed(e?: InputEvent): void {
    const parts = this.editorParts;
    let text = this.typedText;
    // One line takes no line breaks: a pasted one becomes a space.
    if (!this.peekProperty('multiline') && /[\r\n]/.test(text)) {
      const caret = this.caret;
      text = text.replace(/[\r\n]/g, ' ');
      this.controlPart.attr.add({ value: text });
      callNow(this.controlPart, 'setSelectionRange', caret, caret);
    }
    parts.typing = true;
    try {
      this.commit(text, e);
    } finally {
      parts.typing = false;
    }
    this.read(text);
    const kind = e?.inputType ?? '';
    const open = !!parts.popup?.isOpen;
    const word = kind === 'insertText' && !!e?.data && /[\p{L}\p{N}_.]$/u.test(e.data);
    const back = open && kind.startsWith('delete') && !!parts.completion && this.caret > parts.completion.at[0];
    if (!parts.writing && this.peekProperty('suggest') !== false && (word || back)) this.offer(false);
    else {
      this.closeList();
      this.draw();
    }
    this.showHelp();
  }

  /**
   * Offers the words for the caret: the list opens at the word, or closes when there are none. Typed, a word already
   * written out whole is not offered again.
   */
  private offer(asked: boolean): void {
    const parts = this.editorParts;
    if (this.peekProperty('readOnly') || !this.isEnabled) return;
    const text = this.typedText;
    const caret = this.caret;
    const found = expression.complete(text, caret, this.peekProperty<expression.Schema | null>('schema') ?? {}, this.options);
    let items = found?.items ?? [];
    if (found && !asked && items.length === 1 && items[0].label === text.slice(found.at[0], found.at[1])) items = [];
    if (!found || !items.length) {
      this.closeList();
      this.draw();
      return;
    }
    parts.completion = { at: found.at, items };
    parts.wordAt = found.at[0];
    this.draw();
    const popup = (parts.popup ??= this.createList());
    const list = parts.list!;
    list.setItems(items);
    list.setActive(0);
    popup.open(parts.marker ?? this.boxPart, { toggle: this.boxPart, returnFocus: this.controlPart });
    put(this.controlPart, 'aria-controls', list.id);
    this.pointAt();
  }

  private closeList(): void {
    this.editorParts.popup?.close('code');
  }

  private createList(): Popup {
    const parts = this.editorParts;
    const popup = new Popup();
    popup.matchWidth = false;
    popup.class.add('mx-expression-editor__popup');
    this.controls.add(popup);
    const list = new OptionList<Completion>();
    list.textOf = (item) => item.label;
    list.draw = (item, host) => {
      writeText(codePart(host, 'span', 'mx-expression-editor__option-label'), item.label);
      const type = item.fn ? `(${item.fn.params.map(paramText).join(', ')})` : (item.type ?? '');
      if (type) writeText(codePart(host, 'span', 'mx-expression-editor__option-type'), type);
    };
    list.onChosen((e) => this.choose(e.item));
    // The pointer moves the highlight: what it says follows.
    list.motif.on('pointermove', () => this.pointAt());
    popup.controls.add(list);
    const detail = part<HTMLDivElement>(popup, 'div', 'mx-expression-editor__detail');
    kept(detail, false);
    parts.list = list;
    parts.detail = detail;
    onLanguage(popup, () => put(list, 'aria-label', uiLocale.strings.expressionEditorSuggestions));
    popup.onClosed(() => {
      parts.wordAt = -1;
      parts.completion = null;
      put(this.controlPart, 'aria-controls', null);
      put(this.controlPart, 'aria-activedescendant', null);
    });
    return popup;
  }

  /** The highlighted word: the text points at it, and what it is shows under the list. */
  private pointAt(): void {
    const parts = this.editorParts;
    const list = parts.list;
    const item = list && parts.popup?.isOpen && list.activeIndex >= 0 ? list.activeItem : undefined;
    put(this.controlPart, 'aria-activedescendant', item && list ? list.idOf(list.activeIndex) : null);
    const detail = parts.detail;
    if (!detail) return;
    clearParts(detail);
    if (!item?.fn) {
      kept(detail, false);
      return;
    }
    writeText(codePart(detail, 'div', 'mx-expression-editor__signature'), `${item.fn.name}(${item.fn.params.map(paramText).join(', ')})`);
    writeText(part(detail, 'div', 'mx-expression-editor__description'), this.functionText(item.fn));
    kept(detail, true);
  }

  /** Writes the chosen word over the one at the caret. */
  private choose(item: Completion): void {
    const found = this.editorParts.completion;
    this.closeList();
    if (found) this.writeText(found.at[0], found.at[1], item.insert);
  }

  /** Writes `insert` over `from`–`to` as typing would, so the browser's undo takes it back; where it cannot, at once. */
  private writeText(from: number, to: number, insert: string): void {
    const parts = this.editorParts;
    callNow(this.controlPart, 'setSelectionRange', from, to);
    const doc = windowOf(this)?.document;
    let typed = false;
    parts.writing = true;
    try {
      typed = !!doc && typeof doc.execCommand === 'function' && doc.execCommand('insertText', false, insert);
    } catch {
      typed = false;
    } finally {
      parts.writing = false;
    }
    if (typed) return;
    callNow(this.controlPart, 'setRangeText', insert, from, to, 'end');
    parts.writing = true;
    try {
      this.typed();
    } finally {
      parts.writing = false;
    }
  }

  private keyDown(e: KeyboardEvent): void {
    const parts = this.editorParts;
    const open = !!parts.popup?.isOpen;
    if (e.key === ' ' && e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      this.offer(true);
      return;
    }
    if (open) {
      const list = parts.list!;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        parts.popup!.close('escape');
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        const item = list.activeIndex >= 0 ? list.activeItem : undefined;
        if (item && !e.shiftKey) {
          e.preventDefault();
          this.choose(item);
          return;
        }
        this.closeList();
      } else if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp'].includes(e.key) && !e.altKey) {
        if (list.handleKey(e)) this.pointAt();
        return;
      }
    }
    if (e.key === 'Escape' && parts.help?.isOpen) {
      e.preventDefault();
      e.stopPropagation();
      parts.help.close('escape');
      return;
    }
    // One line: Enter breaks nothing.
    if (e.key === 'Enter' && !this.peekProperty('multiline')) e.preventDefault();
  }

  /** The caret moved: the list closes when it left the word, and the box above it follows. */
  private followCaret(): void {
    const parts = this.editorParts;
    const found = parts.completion;
    if (found && parts.popup?.isOpen) {
      const caret = this.caret;
      if (caret < found.at[0] || /[^\p{L}\p{N}_]/u.test(this.typedText.slice(found.at[0], caret))) this.closeList();
    }
    this.showHelp();
  }

  /** The box above the caret: the call the caret is in, with the argument it is at, and the problem there. */
  private showHelp(): void {
    const parts = this.editorParts;
    if (!holdsFocus(this.controlPart) || !this.isEnabled) {
      parts.help?.close('code');
      return;
    }
    const caret = this.caret;
    const call = expression.signatureAt(this.typedText, caret, this.options);
    const fn = call?.fn;
    // A text that only ends too soon is still being typed: its line says so, the box does not.
    const found = parts.problems.find((p) => p.code !== 'unexpectedEnd' && p.at[0] <= caret && caret <= Math.max(p.at[1], p.at[0] + 1));
    if (!fn && !found) {
      parts.helpShown = '';
      parts.help?.close('code');
      return;
    }
    const help = (parts.help ??= this.createHelp());
    const shown = JSON.stringify([fn?.name, call?.argument, found?.code, found?.at, found && this.problemText(found)]);
    if (shown !== parts.helpShown) {
      parts.helpShown = shown;
      const box = parts.helpText!;
      clearParts(box);
      if (fn && call) {
        const line = codePart<HTMLDivElement>(box, 'div', 'mx-expression-editor__signature');
        textPart(line, `${fn.name}(`);
        const last = fn.params.length - 1;
        fn.params.forEach((param, k) => {
          if (k > 0) textPart(line, ', ');
          const drawn = part<HTMLSpanElement>(line, 'span', 'mx-expression-editor__param');
          writeText(drawn, paramText(param));
          mark(drawn, 'data-current', call.argument === k || (k === last && !!param.rest && call.argument > k));
        });
        textPart(line, ')');
        writeText(part(box, 'div', 'mx-expression-editor__description'), this.functionText(fn));
      }
      if (found) {
        const said = part<HTMLDivElement>(box, 'div', 'mx-expression-editor__help-problem');
        put(said, 'data-severity', found.severity);
        writeText(said, this.problemText(found));
      }
    }
    const anchor = (call && parts.pieces.get(call.at[0])) || (found && parts.pieces.get(found.at[0])) || this.boxPart;
    help.open(anchor, { toggle: this.boxPart, returnFocus: this.controlPart });
  }

  private createHelp(): Popup {
    const parts = this.editorParts;
    const help = new Popup();
    help.placement = 'top-start';
    help.matchWidth = false;
    help.class.add('mx-expression-editor__help');
    this.controls.add(help);
    const box = part<HTMLDivElement>(help, 'div', 'mx-expression-editor__help-text');
    put(box, 'role', 'status');
    parts.helpText = box;
    help.onClosed(() => (parts.helpShown = ''));
    return help;
  }
}
