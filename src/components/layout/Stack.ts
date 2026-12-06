import type { Bind, ComponentBase, IBaseProp } from '@motifx/core';
import { Control } from '../../core/control';
import { boxOf, canMeasure, measure, onLayout, rectOf, styleOf } from '../../core/measure';
import { css, mark, put } from '../../core/part-writes';
import { BreakpointFollow, isPerBreakpoint, type Breakpoint, type Responsive } from '../../core/responsive';
import { ChildSettings } from './ChildSettings';
import type { LayoutOrientation } from './layout-orientation';
import type { LayoutSpace } from './layout-space';
import { setPadding } from './set-padding';
import { setSpace } from './set-space';
import type { StackAlign } from './stack-align';
import type { StackJustify } from './stack-justify';
import type { StackProps } from './stack-props';

const OWN = ['orientation', 'gap', 'padding', 'align', 'justify', 'wrap', 'reverse', 'inline'] as const;

const LOOK = ['orientation', 'align', 'justify', 'wrap', 'reverse', 'inline'] as const;

const CHILDREN = Symbol('mx.stack');

const BREAKPOINTS = Symbol('mx.stack.breakpoints');

const FIT = Symbol('mx.stack.fit');

/** The props that take values per breakpoint. */
const RESPONSIVE = ['orientation', 'gap', 'padding', 'align', 'justify', 'wrap', 'reverse'] as const;

/** The room of a row that wraps, and whether its children fit on one line in it. */
interface FitRead {
  room: number;
  fits: boolean;
}

/**
 * A row on the controls' line that wraps: whether its children fit on one line now, the room they last ran out of, and
 * the watches of its room and its children's sizes.
 */
interface LineFit {
  fits: boolean;
  tight: number;
  stops: (() => void)[];
  children: Map<ComponentBase, () => void>;
  read: () => FitRead | null;
  write: (seen: FitRead | null) => void;
}

/**
 * Children in a row or a column with a gap between them, aligned across the direction and spread
 * along it, with optional wrapping. A child that sets `grow` takes the free space. Every prop but `inline`, and `grow`,
 * also takes values per breakpoint of the room the stack is laid out in (`orientation={{ xs: 'vertical', md: 'horizontal' }}`).
 * A row of controls aligns on the controls' line with `align="control"`: a button next to a field with a label sits
 * on the field's box, not on its label. With `wrap` too it stays on that line while its children fit on one line, and
 * wraps when they do not.
 *
 * @example
 * <Stack orientation="horizontal" gap="sm" align="control">
 *   <TextBox label="Search" grow />
 *   <Button text="Go" />
 * </Stack>
 *
 * const bar = new Stack({ orientation: 'horizontal', justify: 'end' });
 * bar.controls.add(new Button({ text: 'Cancel' }), new Button({ text: 'OK', tone: 'accent' }));
 */
export class Stack extends Control<HTMLDivElement, StackProps> {
  constructor(props?: IBaseProp<StackProps>) {
    super('div', props);
    const own = (this.props ?? {}) as StackProps;
    this.class.add('mx-stack');
    for (const name of LOOK) this.observeProperty(name, () => this.renderLook());
    this.observeProperty<Responsive<LayoutSpace>>('gap', (gap) => setSpace(this, '--_gap', this.at(gap)));
    this.observeProperty<Responsive<LayoutSpace>>('padding', (padding) => setPadding(this, this.at(padding)));
    for (const name of OWN) if (own[name] !== undefined) this.bindProperty(name, own[name]);
    void this.settings;
    if (this.childs?.length) this.controls.add(...this.childs);
  }

  get orientation(): Responsive<LayoutOrientation> {
    return this.getProperty<Responsive<LayoutOrientation> | undefined>('orientation') ?? 'vertical';
  }
  set orientation(value: Bind<Responsive<LayoutOrientation>>) {
    this.assignProperty('orientation', value);
  }
  get gap(): Responsive<LayoutSpace> | undefined {
    return this.getProperty<Responsive<LayoutSpace> | undefined>('gap');
  }
  set gap(value: Bind<Responsive<LayoutSpace> | undefined>) {
    this.assignProperty('gap', value);
  }
  get padding(): Responsive<LayoutSpace> | undefined {
    return this.getProperty<Responsive<LayoutSpace> | undefined>('padding');
  }
  set padding(value: Bind<Responsive<LayoutSpace> | undefined>) {
    this.assignProperty('padding', value);
  }
  get align(): Responsive<StackAlign> {
    return this.getProperty<Responsive<StackAlign> | undefined>('align') ?? 'stretch';
  }
  set align(value: Bind<Responsive<StackAlign>>) {
    this.assignProperty('align', value);
  }
  get justify(): Responsive<StackJustify> {
    return this.getProperty<Responsive<StackJustify> | undefined>('justify') ?? 'start';
  }
  set justify(value: Bind<Responsive<StackJustify>>) {
    this.assignProperty('justify', value);
  }
  get wrap(): Responsive<boolean> {
    return this.getProperty<Responsive<boolean> | undefined>('wrap') ?? false;
  }
  set wrap(value: Bind<Responsive<boolean>>) {
    this.assignProperty('wrap', value);
  }
  get reverse(): Responsive<boolean> {
    return this.getProperty<Responsive<boolean> | undefined>('reverse') ?? false;
  }
  set reverse(value: Bind<Responsive<boolean>>) {
    this.assignProperty('reverse', value);
  }
  get inline(): boolean {
    return !!this.getProperty<boolean>('inline');
  }
  set inline(value: Bind<boolean>) {
    this.assignProperty('inline', value, Boolean);
  }

  /**
   * The breakpoint of the room the stack is laid out in, by which its values per breakpoint are picked. Reactive.
   */
  get breakpoint(): Breakpoint {
    return this.breakpoints.breakpoint;
  }

  /** The `grow` of a child, from its props or as set with {@link setGrow}. */
  growOf(child: ComponentBase): Responsive<boolean | number> {
    return (this.settings.get(child, 'grow') as Responsive<boolean | number> | undefined) ?? false;
  }

  /** Sets a child's `grow` programmatically: a value, or a tracked function. */
  setGrow(child: ComponentBase, grow: Bind<Responsive<boolean | number>>): void {
    this.settings.set(child, 'grow', grow);
  }

  private get settings(): ChildSettings {
    const self = this as unknown as { [CHILDREN]?: ChildSettings };
    if (self[CHILDREN]) return self[CHILDREN];
    self[CHILDREN] = new ChildSettings(this, ['grow'], {
      changed: (child) => this.placeChild(child),
      left: (child) => {
        css(child, 'flex-grow', '');
        mark(child, 'data-mx-grow', false);
        this.lineFit.children.get(child)?.();
        this.lineFit.children.delete(child);
        this.fitAgain(true);
        this.renderColumns();
      },
    });
    return self[CHILDREN].addPresent();
  }

  private placeChild(child: ComponentBase): void {
    const amount = this.growAmount(child);
    css(child, 'flex-grow', amount ? String(amount) : '');
    mark(child, 'data-mx-grow', !!amount);
    this.followChild(child);
    this.fitAgain(true);
    this.renderColumns();
  }

  private growAmount(child: ComponentBase): number {
    const grow = this.at(this.settings.get(child, 'grow') as Responsive<boolean | number> | undefined);
    return grow === true ? 1 : typeof grow === 'number' && grow > 0 ? grow : 0;
  }

  /** How a row stands on the controls' line: always, while its children fit on one line (it wraps when they do not), or never. */
  private lineMode(): 'always' | 'fit' | 'never' {
    if (
      this.at(this.peekProperty<Responsive<StackAlign>>('align')) !== 'control' ||
      this.at(this.peekProperty<Responsive<LayoutOrientation>>('orientation')) !== 'horizontal' ||
      this.at(this.peekProperty<Responsive<boolean>>('reverse'))
    )
      return 'never';
    return this.at(this.peekProperty<Responsive<boolean>>('wrap')) ? 'fit' : 'always';
  }

  private get lineFit(): LineFit {
    const self = this as unknown as { [FIT]?: LineFit };
    return (self[FIT] ??= { fits: false, tight: 0, stops: [], children: new Map(), read: () => this.readFit(), write: (seen) => this.drawFit(seen) });
  }

  /** On the controls' line or not; a row that wraps follows its room and its children's sizes while it is there. */
  private renderLine(): void {
    const mode = this.lineMode();
    const fit = this.lineFit;
    if (mode === 'fit' && !fit.stops.length) {
      fit.stops.push(
        onLayout(this, 'size', () => this.fitAgain()),
        onLayout(this, 'look', () => this.fitAgain(true)),
      );
      for (const child of this.settings.children) this.followChild(child);
    } else if (mode !== 'fit' && fit.stops.length) {
      for (const stop of [...fit.stops, ...fit.children.values()]) stop();
      fit.stops = [];
      fit.children.clear();
      fit.fits = false;
      fit.tight = 0;
    }
    mark(this, 'data-line', mode === 'always' || (mode === 'fit' && fit.fits));
    this.renderColumns(mode);
  }

  private followChild(child: ComponentBase): void {
    const fit = this.lineFit;
    if (fit.stops.length && !fit.children.has(child)) fit.children.set(child, onLayout(child, 'size', () => this.fitAgain(), { owner: this }));
  }

  /**
   * A row that wraps measures again whether its children fit on one line, in the next frame. `anew`: what it holds
   * changed, so the room they last ran out of counts no more.
   */
  private fitAgain(anew = false): void {
    if (this.lineMode() !== 'fit') return;
    const fit = this.lineFit;
    if (anew) fit.tight = 0;
    measure(this, fit.read, fit.write);
  }

  /**
   * The room of a row that wraps and whether its children fit on one line in it: on the line, when none runs out of
   * the room; wrapping, when they are all on one line.
   */
  private readFit(): FitRead | null {
    if (this.lineMode() !== 'fit' || !canMeasure(this)) return null;
    const box = boxOf(this);
    if (!box.width) return null;
    const pad = styleOf(this, ['padding-left', 'padding-right']);
    const start = box.left + box.clientLeft + (parseFloat(pad['padding-left']) || 0);
    const end = box.left + box.clientLeft + box.clientWidth - (parseFloat(pad['padding-right']) || 0);
    const room = end - start;
    const rects = this.partsOf(this)
      .map((part) => rectOf(part))
      .filter((r) => r.width > 0 && r.height > 0);
    if (this.lineFit.fits) return { room, fits: rects.every((r) => r.left >= start - 0.5 && r.right <= end + 0.5) };
    // On one line the children have a height in common. A child alone on its line may have been made narrower to it:
    // it fits when it leaves room.
    const fits = rects.length > 1 ? Math.max(...rects.map((r) => r.top)) < Math.min(...rects.map((r) => r.bottom)) : rects.length === 1 && rects[0].width < room - 0.5;
    return { room, fits };
  }

  /** The children shown that have an element of their own, through the lists and branches between. */
  private partsOf(holder: ComponentBase): ComponentBase[] {
    return holder.controls.items.filter((child) => child.isVisible).flatMap((child) => (child.element instanceof HTMLElement ? [child] : this.partsOf(child)));
  }

  /**
   * On the line until a child runs out of the room, then wrapping; back on it once the children fit on one line, in
   * more room than they last ran out of, so a row whose children fit one way and not the other does not flip each frame.
   */
  private drawFit(seen: FitRead | null): void {
    const fit = this.lineFit;
    if (!seen || this.lineMode() !== 'fit' || seen.fits === fit.fits) return;
    if (fit.fits) fit.tight = seen.room;
    else if (seen.room <= fit.tight + 0.5) return;
    fit.fits = seen.fits;
    mark(this, 'data-line', fit.fits);
    this.renderColumns('fit');
  }

  /**
   * A row on the controls' line is a grid, one column per child shown: there a child that grows takes the free space
   * by its column, as its `grow` gives. A column gives way when the row is short of room, as a row's children do; in a
   * row that wraps it never does, the row wraps instead.
   */
  private renderColumns(mode = this.lineMode()): void {
    const onLine = mode === 'always' || (mode === 'fit' && this.lineFit.fits);
    const grows = onLine ? this.settings.children.filter((child) => child.isVisible).map((child) => this.growAmount(child)) : [];
    const least = mode === 'fit' ? 'max-content' : '0';
    css(this, 'grid-template-columns', grows.some((n) => n > 0) ? grows.map((n) => `minmax(${least}, ${n ? `${n}fr` : 'auto'})`).join(' ') : '');
  }

  protected override childVisibleChanged(): void {
    this.fitAgain(true);
    this.renderColumns();
  }

  private renderLook(): void {
    put(this, 'data-orientation', this.at(this.peekProperty<Responsive<LayoutOrientation>>('orientation')) ?? 'vertical');
    put(this, 'data-align', this.at(this.peekProperty<Responsive<StackAlign>>('align')) ?? 'stretch');
    put(this, 'data-justify', this.at(this.peekProperty<Responsive<StackJustify>>('justify')) ?? 'start');
    mark(this, 'data-wrap', !!this.at(this.peekProperty<Responsive<boolean>>('wrap')));
    mark(this, 'data-reverse', !!this.at(this.peekProperty<Responsive<boolean>>('reverse')));
    mark(this, 'data-inline', !!this.peekProperty('inline'));
    this.renderLine();
  }

  /** A value at the stack's breakpoint now: one per breakpoint starts following its width. */
  private at<T>(value: Responsive<T> | undefined): T | undefined {
    return isPerBreakpoint(value) ? this.breakpoints.pick(value) : value;
  }

  private get breakpoints(): BreakpointFollow {
    const self = this as unknown as { [BREAKPOINTS]?: BreakpointFollow };
    return (self[BREAKPOINTS] ??= new BreakpointFollow(this, () => this.redraw()));
  }

  /** The breakpoint changed: every value given per breakpoint again. */
  private redraw(): void {
    if (RESPONSIVE.some((name) => isPerBreakpoint(this.peekProperty(name)))) {
      this.renderLook();
      setSpace(this, '--_gap', this.at(this.peekProperty<Responsive<LayoutSpace>>('gap')));
      setPadding(this, this.at(this.peekProperty<Responsive<LayoutSpace>>('padding')));
    }
    for (const child of this.settings.children) this.placeChild(child);
  }
}
