import type { ComponentBase } from '@motifx/core';
import { deepActiveElement, elementOf } from './focus';
import { isRescuingFocus } from './focus-guard';
import { onDocument } from './window-events';

/**
 * Follows where the user puts focus while work goes on that ends by moving it (a check that asks a server), in the
 * document `from` is in. Returns what ends the watch and tells whether the user moved focus meanwhile and it is still
 * there: the work leaves it alone then. Only a move that comes with a key or a press counts: a menu that closes and
 * gives focus back, or the guard that moves it off a control that went away, is no choice of the user.
 */
export function watchFocusMoves(from: ComponentBase): () => boolean {
  const el = elementOf(from);
  const before = deepActiveElement(el);
  let acted = false;
  let moved = false;
  const act = () => {
    acted = true;
  };
  const stops = [
    onDocument(from, 'keydown', act, true),
    onDocument(from, 'pointerdown', act, true),
    onDocument(from, 'focusin', () => {
      if (acted && !isRescuingFocus()) moved = true;
    }, true),
  ];
  return () => {
    for (const stop of stops.splice(0)) stop();
    const now = deepActiveElement(el);
    return moved && !!now && now !== before;
  };
}
