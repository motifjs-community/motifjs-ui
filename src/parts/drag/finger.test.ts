import { Component } from '@motifx/core';
import { describe, expect, it } from 'vitest';
import { heldLong } from './held-long';
import { keepFinger, keepPress } from './keep-finger';

describe('a finger that drags', () => {
  it('was held long by the clock of the events, also when the timer of the long press is late', () => {
    const at = (timeStamp: number) => Object.defineProperty(new Event('pointermove'), 'timeStamp', { value: timeStamp });
    expect(heldLong(1000, at(1499), 500)).toBe(false);
    expect(heldLong(1000, at(1500), 500)).toBe(true);
  });

  it('keeps the page from scrolling only while something is dragged', () => {
    const part = new Component<HTMLDivElement>('div');
    let dragging = false;
    const stop = keepFinger(part, () => dragging);
    const move = () => {
      const e = new Event('touchmove', { bubbles: true, cancelable: true });
      part.element.dispatchEvent(e);
      return e.defaultPrevented;
    };
    expect(move()).toBe(false);
    dragging = true;
    expect(move()).toBe(true);
    stop();
    expect(move()).toBe(false);
  });

  it('keeps it also when what was pressed has left the page', () => {
    const pressed = document.body.appendChild(document.createElement('span'));
    let stop!: () => void;
    pressed.addEventListener('pointerdown', (e) => (stop = keepPress(e as PointerEvent, () => true)), { once: true });
    pressed.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    pressed.remove();
    const move = () => {
      const e = new Event('touchmove', { bubbles: true, cancelable: true });
      pressed.dispatchEvent(e);
      return e.defaultPrevented;
    };
    expect(move()).toBe(true);
    stop();
    expect(move()).toBe(false);
  });
});
