import type { Bind, ComponentBase, IBaseProp } from '@motifx/core';
import { Control } from '../../core/control';
import { css, put } from '../../core/part-writes';
import { BreakpointFollow, isPerBreakpoint, type Breakpoint, type Responsive } from '../../core/responsive';
import { ChildSettings } from './ChildSettings';
import type { Dock } from './dock';
import type { DockChildProps } from './dock-child-props';
import type { DockPanelProps } from './dock-panel-props';
import type { LayoutSpace } from './layout-space';
import { setPadding } from './set-padding';
import { spaceValue } from './space-value';

const OWN = ['gap', 'padding'] as const;

const SETTINGS = ['dock', 'left', 'top', 'right', 'bottom'] as const;

const DOCKS = new Set<Dock>(['top', 'bottom', 'start', 'end', 'fill', 'float']);

const ANCHORS = [
  ['left', 'left'],
  ['top', 'inset-block-start'],
  ['right', 'right'],
  ['bottom', 'inset-block-end'],
] as const;

/** The margin that holds the gap: on the side of a docked child that faces the rest. */
const FACING: Partial<Record<Dock, string>> = {
  top: 'margin-block-end',
  bottom: 'margin-block-start',
  start: 'margin-inline-end',
  end: 'margin-inline-start',
};

const CHILDREN = Symbol('mx.dock-panel');

const BREAKPOINTS = Symbol('mx.dock-panel.breakpoints');

function length(value: unknown): string {
  if (typeof value === 'number') return `${value}px`;
  return typeof value === 'string' ? value : '';
}

/**
 * Children docked to its edges in the order they appear (`top`, `bottom`, `start`, `end`), with
 * a `fill` child taking the remaining space and `float` children placed over the rest by their own
 * anchors. Each child declares its position in its own `dock` prop, whatever kind of component it is.
 * It is laid out with CSS grid, so nothing runs when the size changes.
 *
 * @example
 * <DockPanel style="block-size: 100vh">
 *   <Toolbar dock="top" />
 *   <Panel dock="start" scrollable>…</Panel>
 *   <Panel dock="bottom">Ready</Panel>
 *   <Panel scrollable>…</Panel>
 * </DockPanel>
 *
 * const shell = new DockPanel();
 * shell.controls.add(new Panel({ dock: 'top', text: 'Header' }));
 * shell.setDock(sidebar, 'end');
 */
export class DockPanel extends Control<HTMLDivElement, DockPanelProps> {
  constructor(props?: IBaseProp<DockPanelProps>) {
    super('div', props);
    const own = (this.props ?? {}) as DockPanelProps;
    this.class.add('mx-dock-panel');
    this.observeProperty('gap', () => this.arrange());
    this.observeProperty<Responsive<LayoutSpace>>('padding', (padding) => setPadding(this, this.at(padding)));
    for (const name of OWN) if (own[name] !== undefined) this.bindProperty(name, own[name]);
    void this.settings;
    if (this.childs?.length) this.controls.add(...this.childs);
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


  /**
   * The breakpoint of the room the panel is laid out in, by which its values per breakpoint are picked. Reactive.
   */
  get breakpoint(): Breakpoint {
    return this.breakpoints.breakpoint;
  }

  /** The dock position of a child at the panel's breakpoint now, from its props or as set with {@link setDock}. */
  dockOf(child: ComponentBase): Dock {
    const dock = this.at(this.settings.get(child, 'dock') as Responsive<Dock> | undefined);
    return dock && DOCKS.has(dock) ? dock : 'fill';
  }

  /** Docks a child programmatically: a value, or a tracked function. */
  setDock(child: ComponentBase, dock: Bind<Responsive<Dock>>): void {
    this.settings.set(child, 'dock', dock);
  }

  /** Sets the anchors of a `float` child programmatically. Each is a value or a function, and omitted fields do not change. */
  setAnchors(child: ComponentBase, anchors: Omit<DockChildProps, 'dock'>): void {
    for (const [name] of ANCHORS) if (anchors[name] !== undefined) this.settings.set(child, name, anchors[name]);
  }

  private get settings(): ChildSettings {
    const self = this as unknown as { [CHILDREN]?: ChildSettings };
    if (self[CHILDREN]) return self[CHILDREN];
    self[CHILDREN] = new ChildSettings(this, SETTINGS, {
      changed: () => this.arrange(),
      left: (child) => {
        this.clear(child);
        this.arrange();
      },
    });
    return self[CHILDREN].addPresent();
  }

  /** Gives every child its grid area: each docked one takes an edge of what the ones before it left. */
  private arrange(): void {
    const children = this.settings.children;
    const docks = children.map((child) => this.dockOf(child));
    const count = (dock: Dock) => docks.filter((d) => d === dock).length;
    const [tops, bottoms, starts, ends] = [count('top'), count('bottom'), count('start'), count('end')];
    const tracks = (before: number, after: number) => [...Array<string>(before).fill('auto'), 'minmax(0, 1fr)', ...Array<string>(after).fill('auto')].join(' ');
    css(this, 'grid-template-rows', tracks(tops, bottoms));
    css(this, 'grid-template-columns', tracks(starts, ends));

    const gap = spaceValue(this.at(this.peekProperty<Responsive<LayoutSpace>>('gap')));
    let [t, b, s, e] = [0, 0, 0, 0];
    children.forEach((child, i) => {
      const dock = docks[i];
      put(child, 'data-mx-edges', this.edgesOf(dock, dock === 'fill' ? [tops, ends, bottoms, starts] : [t, e, b, s]));
      const across = (from: number, to: number) => `${from + 1} / ${-(to + 1)}`;
      let row = '';
      let column = '';
      if (dock === 'top') [row, column] = [`${t + 1} / ${++t + 1}`, across(s, e)];
      else if (dock === 'bottom') [row, column] = [`${-(b + 2)} / ${-(++b)}`, across(s, e)];
      else if (dock === 'start') [row, column] = [across(t, b), `${s + 1} / ${++s + 1}`];
      else if (dock === 'end') [row, column] = [across(t, b), `${-(e + 2)} / ${-(++e)}`];
      else if (dock === 'fill') [row, column] = [across(tops, bottoms), across(starts, ends)];
      put(child, 'data-mx-dock', dock);
      this.write(child, 'grid-row', row);
      this.write(child, 'grid-column', column);
      for (const [side, margin] of Object.entries(FACING)) this.write(child, margin, side === dock ? gap : '');
      for (const [name, css] of ANCHORS) this.write(child, css, dock === 'float' ? length(this.at(this.settings.get(child, name))) : '');
    });
  }

  /**
   * The edges of the panel a child reaches, for a `flush` one: its own and those beside it (a `fill` child's all four),
   * but where one docked before it stands between (`taken`: how many do, at the top, the end, the bottom and the start).
   */
  private edgesOf(dock: Dock, taken: readonly number[]): string | null {
    if (dock === 'float') return null;
    const far = { top: 'bottom', bottom: 'top', start: 'end', end: 'start', fill: '' }[dock];
    return (['top', 'end', 'bottom', 'start'] as const).filter((side, i) => side !== far && !taken[i]).join(' ') || null;
  }

  private clear(child: ComponentBase): void {
    put(child, 'data-mx-dock', null);
    put(child, 'data-mx-edges', null);
    for (const name of ['grid-row', 'grid-column', ...Object.values(FACING), ...ANCHORS.map(([, css]) => css)]) this.write(child, name, '');
  }

  private write(child: ComponentBase, name: string, value: string): void {
    css(child, name, value);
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
    this.arrange();
  }
}
