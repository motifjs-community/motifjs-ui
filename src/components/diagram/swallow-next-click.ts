import type { ComponentBase } from '@motifx/core';
import { onWindow } from '../../core/window-events';

/** The click that ends a drag is not a click on what lies under the pointer: it is swallowed before anything hears it. */
export function swallowNextClick(surface: ComponentBase): void {
  const swallow = (e: MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
  };
  const stop = onWindow(surface, 'click', swallow, true);
  // The click comes in the turn of the release; a release with no click must not leave the next click swallowed.
  setTimeout(stop, 0);
}

/** For a drag Escape ended while the button is still down: the click of its release is swallowed too. */
export function swallowClickOnRelease(surface: ComponentBase): void {
  const stops: (() => void)[] = [];
  const released = () => {
    for (const stop of stops) stop();
    swallowNextClick(surface);
  };
  stops.push(onWindow(surface, 'pointerup', released, true), onWindow(surface, 'pointercancel', released, true));
}
