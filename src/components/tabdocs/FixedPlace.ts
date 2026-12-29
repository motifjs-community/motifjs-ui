import type { Component } from '@motifx/core';
import { loose } from '../../core/draw-parts';
import { everyFrame, isInPage, onLayout, pageOf, rectOf } from '../../core/measure';
import { css } from '../../core/part-writes';
import { onWindow } from '../../core/window-events';
import type { TabDocumentManager } from './TabDocumentManager';

/** How many frames the place holds still before it is no longer read: a slide may start slowly. */
const STILL_FRAMES = 30;

/**
 * Keeps the manager's fixed parts (the floating windows, the drop marks, the dock guides) placed in the viewport. A
 * box around the manager that is moved, filtered or contained (a page that slides in, a drawer) holds them instead of
 * the viewport: how far its sides are from the viewport's is written on the manager, and the parts take it as their
 * margin. It is read when a window opens or a drag starts, and while there is one, again after what may have moved it.
 */
export class FixedPlace {
  private readonly probe: Component<HTMLDivElement>;
  private users = 0;
  private stops: (() => void)[] = [];
  private stopReading: (() => void) | null = null;
  private written = '';

  constructor(private readonly manager: TabDocumentManager) {
    this.probe = loose<HTMLDivElement>('div', 'mx-tabdocs__fixed');
    this.probe.attr.add({ 'aria-hidden': 'true' });
  }

  /** Reads the place now and follows it for a window or a drag. Returns what ends that. */
  follow(): () => void {
    const m = this.manager;
    if (!this.probe.parent) m.controls.add(this.probe);
    if (isInPage(m)) this.write(this.read());
    if (++this.users === 1) this.listen();
    return () => {
      if (--this.users) return;
      for (const stop of this.stops.splice(0)) stop();
      this.stopReading?.();
    };
  }

  private listen(): void {
    const m = this.manager;
    // What moves in the manager moves nothing around it.
    const ended = (e: Event) => {
      if (!m.motif.isEventFrom(e)) this.readOn();
    };
    this.stops.push(
      onLayout(m, 'page', this.readOn),
      onLayout(m, 'size', this.readOn),
      onLayout(m, 'scroll', this.readOn, { except: m }),
      onWindow(m, 'transitionend', ended),
      onWindow(m, 'animationend', ended),
    );
  }

  /** Read at every frame until it holds still: the parts stay where they are while a page slides in under them. */
  private readonly readOn = (): void => {
    this.stopReading?.();
    let last = '';
    let still = 0;
    this.stopReading = everyFrame(this.manager, this.read, (now) => {
      still = now === last ? still + 1 : 0;
      last = now;
      this.write(now);
      if (still === STILL_FRAMES) return false;
    });
  };

  /** The margin that brings the fixed parts back to the viewport; '' when nothing is laid out. */
  private readonly read = (): string => {
    const box = rectOf(this.probe);
    if (!box.width) return '';
    const page = pageOf(this.manager);
    return [-box.top, box.right - page.width, box.bottom - page.height, -box.left].map((side) => `${Math.abs(side) < 1 ? 0 : Math.round(side * 100) / 100}px`).join(' ');
  };

  private readonly write = (margin: string): void => {
    // Placed by the viewport from the start, nothing is written.
    if (!margin || (!this.written && margin === '0px 0px 0px 0px')) return;
    this.written = margin;
    css(this.manager, '--_fixed-margin', margin);
  };
}
