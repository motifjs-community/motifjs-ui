import { createSignal, untracked, type ComponentBase } from '@motifx/core';
import { boxOf, holderOf, measure, mediaOf, onLayout, styleOf } from './measure';

/** The widths a layout changes at, narrowest first: `xs` is narrower than the design system's `breakpoint.sm`. */
export const BREAKPOINTS = ['xs', 'sm', 'md', 'lg', 'xl'] as const;

export type Breakpoint = (typeof BREAKPOINTS)[number];

/** Values per breakpoint: each holds from its width up to the next one given (`{ xs: 1, md: 2 }`). */
export type PerBreakpoint<T> = { readonly [B in Breakpoint]?: T };

/** One value at every width, or values per breakpoint of the room the container is laid out in. */
export type Responsive<T> = T | PerBreakpoint<T>;

const NAMES = new Set<string>(BREAKPOINTS);

/** The lengths of sm, md, lg and xl, in this kit's layout tokens (the design system's `breakpoint` scale by default). */
const TOKENS = ['--mx-layout-breakpoint-sm', '--mx-layout-breakpoint-md', '--mx-layout-breakpoint-lg', '--mx-layout-breakpoint-xl'] as const;

/** The design system's widths, until a window has read its own. */
const FALLBACK: readonly number[] = [560, 768, 1024, 1440];

/** Whether `value` gives values per breakpoint: a plain object whose keys are all breakpoints. */
export function isPerBreakpoint<T>(value: Responsive<T> | null | undefined): value is PerBreakpoint<T> {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.getPrototypeOf(value) !== Object.prototype) return false;
  const keys = Object.keys(value);
  return keys.length > 0 && keys.every((key) => NAMES.has(key));
}

/** The value at `breakpoint`: its own, else that of the widest narrower breakpoint given, else `undefined`. */
export function valueAt<T>(value: Responsive<T> | undefined, breakpoint: Breakpoint): T | undefined {
  if (!isPerBreakpoint(value)) return value as T | undefined;
  for (let i = BREAKPOINTS.indexOf(breakpoint); i >= 0; i--) {
    const at = value[BREAKPOINTS[i]];
    if (at !== undefined) return at;
  }
  return undefined;
}

/** The breakpoint of `width` on a scale: the lengths of sm, md, lg and xl. */
export function breakpointOf(width: number, scale: readonly number[] = FALLBACK): Breakpoint {
  let at = 0;
  for (let i = 0; i < scale.length; i++) if (width >= scale[i]) at = i + 1;
  return BREAKPOINTS[at];
}

interface WidthRead {
  scale: number[];
  width: number;
}

/**
 * The breakpoint of the room a layout container is laid out in, for the props and child settings it takes per
 * breakpoint: the content box of its parent (past parents with no element of their own), its own without one. The
 * room, not the container itself: a sidebar docked at the side of a wide page is narrow but sits in a wide page, and a
 * container sized by its content would otherwise change its own breakpoint by changing its layout. Nothing is followed
 * until a value per breakpoint is picked; from then on the room's size and the look are watched, and `changed` runs each
 * time the breakpoint changes, to apply those values again. Until it is first measured, the breakpoint is the
 * window's: a container usually spans most of it, so the first frame is mostly right already. The widths are this
 * kit's `layout.breakpoint` tokens, read again when the look changes; a room out of sight keeps its breakpoint until it
 * is laid out again.
 */
export class BreakpointFollow {
  /** Measured; read in a binding, it is read again when it changes. */
  private readonly current = createSignal<Breakpoint | null>(null);
  private guessed: Breakpoint | null = null;
  private width = 0;
  private scale: readonly number[] = FALLBACK;
  private following = false;
  private room: ComponentBase | null = null;
  private stopRoom: (() => void) | null = null;

  constructor(
    private readonly owner: ComponentBase,
    private readonly changed: () => void,
  ) {}

  /** The breakpoint now. Reactive: read in a binding, it is read again when it changes. */
  get breakpoint(): Breakpoint {
    return this.current.value ?? (this.guessed ??= this.windowBreakpoint());
  }

  /** `value` at the breakpoint now. A value per breakpoint starts the following. */
  pick<T>(value: Responsive<T> | undefined): T | undefined {
    if (!isPerBreakpoint(value)) return value as T | undefined;
    this.follow();
    return valueAt(value, this.breakpoint);
  }

  private follow(): void {
    if (this.following || this.owner.isDisposed) return;
    this.following = true;
    this.watchRoom();
    // In the next round already: placed in the page by then, the first frame drawn has the measured breakpoint, before
    // the core tells it is mounted.
    measure(this.owner, this.read, this.took);
    // Once it is first in a page, and after each change of the look.
    onLayout(this.owner, 'look', () => {
      this.watchRoom();
      measure(this.owner, this.read, this.took);
    });
  }

  /** The room it is laid out in now: its parent's content box, past parents with no element of their own. */
  private roomNow(): ComponentBase {
    const parent = this.owner.parent;
    return (parent && holderOf(parent)) ?? this.owner;
  }

  private watchRoom(): void {
    const room = this.roomNow();
    if (room === this.room) return;
    this.stopRoom?.();
    this.room = room;
    this.stopRoom = onLayout(
      room,
      'size',
      (size) => {
        // Hidden, it is 0 wide: the layout stays as it is until it is shown.
        if (size.width <= 0) return;
        this.width = size.width;
        this.decide();
      },
      { owner: this.owner, box: 'content' },
    );
  }

  private readonly read = (): WidthRead => {
    const values = styleOf(this.owner, TOKENS);
    const room = this.roomNow();
    const pad = styleOf(room, ['padding-left', 'padding-right']);
    const width = boxOf(room).clientWidth - (pixels(pad['padding-left']) ?? 0) - (pixels(pad['padding-right']) ?? 0);
    return { scale: TOKENS.map((name, i) => pixels(values[name]) ?? FALLBACK[i]), width };
  };

  private readonly took = (read: WidthRead): void => {
    this.watchRoom();
    this.scale = read.scale;
    if (read.width > 0) this.width = read.width;
    this.decide();
  };

  private decide(): void {
    if (this.width <= 0 || this.owner.isDisposed) return;
    const next = breakpointOf(this.width, this.scale);
    const was = untracked(() => this.breakpoint);
    this.current.value = next;
    if (next !== was) this.changed();
  }

  private windowBreakpoint(): Breakpoint {
    let at = 0;
    for (let i = 0; i < FALLBACK.length; i++) if (mediaOf(this.owner, `(min-width: ${FALLBACK[i]}px)`)) at = i + 1;
    return BREAKPOINTS[at];
  }
}

/** A length the tokens give in pixels; `null` for anything else. */
function pixels(value: string): number | null {
  const match = /^(-?\d*\.?\d+)px$/.exec(value);
  return match ? Number(match[1]) : null;
}
