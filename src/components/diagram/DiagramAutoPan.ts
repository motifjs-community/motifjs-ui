import type { ComponentBase } from '@motifx/core';
import { framesPassed } from '../../core/frames-passed';
import { everyFrame } from '../../core/measure';
import type { DiagramAutoPanHost } from './diagram-auto-pan-host';
import type { DiagramPoint } from './diagram-point';

/** How near an edge of the surface the pointer pans the view, and the most it pans in a frame of a 60 Hz screen, in pixels. */
const ZONE = 32;
const MOST = 14;

/** Pans the view while a drag holds the pointer near an edge of the surface, or past it: faster the farther in it is. */
export class DiagramAutoPan {
  private readonly surface: ComponentBase;
  private readonly host: DiagramAutoPanHost;
  private readonly panned: () => void;
  private origin: DiagramPoint = { x: 0, y: 0 };
  private pointer: DiagramPoint | null = null;
  private stopFrames: (() => void) | null = null;

  constructor(surface: ComponentBase, host: DiagramAutoPanHost, panned: () => void) {
    this.surface = surface;
    this.host = host;
    this.panned = panned;
  }

  /** Follows the pointer of a drag, a point of the page; `origin` is where the inside of the surface starts. */
  follow(pointer: DiagramPoint, origin: DiagramPoint): void {
    this.pointer = pointer;
    this.origin = origin;
    if (this.stopFrames) return;
    const passed = framesPassed();
    this.stopFrames = everyFrame(
      this.surface,
      () => null,
      () => this.step(passed()),
    );
  }

  stop(): void {
    this.pointer = null;
    this.stopFrames?.();
    this.stopFrames = null;
  }

  private step(frames: number): void {
    if (!this.pointer) return;
    const room = this.host.room();
    const x = this.pointer.x - this.origin.x;
    const y = this.pointer.y - this.origin.y;
    const dx = speed(x, room.width) * frames;
    const dy = speed(y, room.height) * frames;
    if (!dx && !dy) return;
    const v = this.host.viewport();
    this.host.move({ x: v.x - dx, y: v.y - dy, zoom: v.zoom });
    this.panned();
  }
}

/** How fast a position near an end of `length` pans: negative near the start, positive near the end. */
function speed(at: number, length: number): number {
  if (length <= ZONE * 2) return 0;
  if (at < ZONE) return -Math.min(MOST, ((ZONE - at) / ZONE) * MOST);
  if (at > length - ZONE) return Math.min(MOST, ((at - (length - ZONE)) / ZONE) * MOST);
  return 0;
}
