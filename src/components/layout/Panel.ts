import type { Bind, IBaseProp } from '@motifx/core';
import { Control } from '../../core/control';
import { put } from '../../core/part-writes';
import { BreakpointFollow, isPerBreakpoint, type Breakpoint, type Responsive } from '../../core/responsive';
import type { LayoutSpace } from './layout-space';
import type { PanelProps } from './panel-props';
import type { PanelScroll } from './panel-scroll';
import type { PanelVariant } from './panel-variant';
import { setPadding } from './set-padding';

const OWN = ['scrollable', 'padding', 'variant'] as const;

const BREAKPOINTS = Symbol('mx.panel.breakpoints');

function scrollOf(value: PanelScroll | undefined): 'vertical' | 'horizontal' | 'both' | null {
  if (value === true) return 'both';
  return value || null;
}

/**
 * A plain container with padding, an optional frame and its own scrolling. A scrolling panel is a
 * Tab stop, so the keyboard can scroll it. `text` names it, which makes it a region landmark.
 *
 * @example
 * <Panel scrollable="vertical" padding="md" variant="outline" text="Messages">…</Panel>
 *
 * const panel = new Panel({ padding: 'sm' });
 * panel.controls.add(new Button({ text: 'Later' }));
 */
export class Panel extends Control<HTMLDivElement, PanelProps> {
  constructor(props?: IBaseProp<PanelProps>) {
    super('div', props);
    const own = (this.props ?? {}) as PanelProps;
    this.class.add('mx-panel');
    this.observeProperty<string>('text', (text) => this.renderName(text));
    this.observeProperty('scrollable', () => this.renderScroll());
    this.observeProperty<Responsive<LayoutSpace>>('padding', (padding) => setPadding(this, this.at(padding)));
    this.observeProperty<PanelVariant>('variant', (variant) => put(this, 'data-variant', variant ?? 'plain'));
    for (const name of OWN) if (own[name] !== undefined) this.bindProperty(name, own[name]);
    if (this.childs?.length) this.controls.add(...this.childs);
  }

  get scrollable(): PanelScroll {
    return this.getProperty<PanelScroll | undefined>('scrollable') ?? false;
  }
  set scrollable(value: Bind<PanelScroll>) {
    this.assignProperty('scrollable', value);
  }
  get padding(): Responsive<LayoutSpace> | undefined {
    return this.getProperty<Responsive<LayoutSpace> | undefined>('padding');
  }
  set padding(value: Bind<Responsive<LayoutSpace> | undefined>) {
    this.assignProperty('padding', value);
  }
  /**
   * The breakpoint of the room the panel is laid out in, by which its values per breakpoint are picked. Reactive.
   */
  get breakpoint(): Breakpoint {
    return this.breakpoints.breakpoint;
  }
  get variant(): PanelVariant {
    return this.getProperty<PanelVariant | undefined>('variant') ?? 'plain';
  }
  set variant(value: Bind<PanelVariant>) {
    this.assignProperty('variant', value);
  }

  override get focusPart(): Control | null {
    return scrollOf(this.peekProperty<PanelScroll>('scrollable')) ? this : null;
  }

  protected override applyProperty(name: string, value: unknown): void {
    // Only a scrolling panel is a Tab stop; renderScroll decides its tabindex.
    if (name === 'tabStop') this.renderScroll();
    else super.applyProperty(name, value);
  }

  /** A value at the panel's breakpoint now: one per breakpoint starts following its width. */
  private at<T>(value: Responsive<T> | undefined): T | undefined {
    return isPerBreakpoint(value) ? this.breakpoints.pick(value) : value;
  }

  private get breakpoints(): BreakpointFollow {
    const self = this as unknown as { [BREAKPOINTS]?: BreakpointFollow };
    return (self[BREAKPOINTS] ??= new BreakpointFollow(this, () => this.redraw()));
  }

  /** The breakpoint changed: every value given per breakpoint again. */
  private redraw(): void {
    setPadding(this, this.at(this.peekProperty<Responsive<LayoutSpace>>('padding')));
  }

  private renderName(text: string | undefined): void {
    if (text) {
      put(this, 'role', 'region');
      put(this, 'aria-label', text);
    } else {
      put(this, 'role', null);
      put(this, 'aria-label', null);
    }
  }

  private renderScroll(): void {
    const scroll = scrollOf(this.peekProperty<PanelScroll>('scrollable'));
    if (scroll) {
      put(this, 'data-scroll', scroll);
      put(this, 'tabindex', String(this.peekProperty('tabStop') === false ? -1 : 0));
    } else {
      put(this, 'data-scroll', null);
      put(this, 'tabindex', null);
    }
  }
}
