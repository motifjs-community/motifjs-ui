import type { Bind, ComponentBase, IBaseProp } from '@motifx/core';
import { Control } from '../../core/control';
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

/** The props that take values per breakpoint. */
const RESPONSIVE = ['orientation', 'gap', 'padding', 'align', 'justify', 'wrap', 'reverse'] as const;

/**
 * Children in a row or a column with a gap between them, aligned across the direction and spread
 * along it, with optional wrapping. A child that sets `grow` takes the free space. Every prop but `inline`, and `grow`,
 * also takes values per breakpoint of the room the stack is laid out in (`orientation={{ xs: 'vertical', md: 'horizontal' }}`).
 * A row of controls aligns on the controls' line with `align="control"`: a button next to a field with a label sits
 * on the field's box, not on its label.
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
        this.renderColumns();
      },
    });
    return self[CHILDREN].addPresent();
  }

  private placeChild(child: ComponentBase): void {
    const amount = this.growAmount(child);
    css(child, 'flex-grow', amount ? String(amount) : '');
    mark(child, 'data-mx-grow', !!amount);
    this.renderColumns();
  }

  private growAmount(child: ComponentBase): number {
    const grow = this.at(this.settings.get(child, 'grow') as Responsive<boolean | number> | undefined);
    return grow === true ? 1 : typeof grow === 'number' && grow > 0 ? grow : 0;
  }

  /**
   * A row on the controls' line is a grid, one column per child shown: there a child that grows takes the free space
   * by its column, as its `grow` gives.
   */
  private renderColumns(): void {
    const onLine =
      this.at(this.peekProperty<Responsive<StackAlign>>('align')) === 'control' &&
      this.at(this.peekProperty<Responsive<LayoutOrientation>>('orientation')) === 'horizontal' &&
      !this.at(this.peekProperty<Responsive<boolean>>('wrap')) &&
      !this.at(this.peekProperty<Responsive<boolean>>('reverse'));
    const grows = onLine ? this.settings.children.filter((child) => child.isVisible).map((child) => this.growAmount(child)) : [];
    css(this, 'grid-template-columns', grows.some((n) => n > 0) ? grows.map((n) => `minmax(0, ${n ? `${n}fr` : 'auto'})`).join(' ') : '');
  }

  protected override childVisibleChanged(): void {
    this.renderColumns();
  }

  private renderLook(): void {
    put(this, 'data-orientation', this.at(this.peekProperty<Responsive<LayoutOrientation>>('orientation')) ?? 'vertical');
    put(this, 'data-align', this.at(this.peekProperty<Responsive<StackAlign>>('align')) ?? 'stretch');
    put(this, 'data-justify', this.at(this.peekProperty<Responsive<StackJustify>>('justify')) ?? 'start');
    mark(this, 'data-wrap', !!this.at(this.peekProperty<Responsive<boolean>>('wrap')));
    mark(this, 'data-reverse', !!this.at(this.peekProperty<Responsive<boolean>>('reverse')));
    mark(this, 'data-inline', !!this.peekProperty('inline'));
    this.renderColumns();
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
