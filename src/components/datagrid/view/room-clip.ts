import type { ComponentBase } from '@motifx/core';
import { css } from '../../../core/part-writes';

/**
 * Draws no more of a part of the body (a row, the edit form, details) than `room`, the height the rows after it were placed
 * for; `null` draws it whole. Its content grows at once (a longer text, a message, items added), the rows after it move with
 * the next round, once its new size is measured: drawn whole meanwhile, it would lie over them for a frame. What lies past
 * `room` is left undrawn until they have moved. The clip leaves its size alone, so the size watch sees how tall it grew.
 */
export function clipToRoom(part: ComponentBase, room: number | null): void {
  css(part, 'clip-path', room === null ? '' : `inset(-100vmax -100vmax max(0px, calc(100% - ${Math.max(0, room)}px)) -100vmax)`);
}
