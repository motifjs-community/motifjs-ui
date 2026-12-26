import { Component } from '@motifx/core';
import { afterEach, describe, expect, it } from 'vitest';
import { mount, settled } from '../../tests/helpers';
import { measureNow } from './measure';
import { scrollContain } from './scroll-contain';

/** A box of 100px whose content is `content` px tall. */
function box(content: number) {
  const part = mount(new Component<HTMLDivElement>('div'));
  const el = part.element;
  Object.defineProperty(el, 'clientHeight', { configurable: true, get: () => 100 });
  Object.defineProperty(el, 'clientWidth', { configurable: true, get: () => 100 });
  Object.defineProperty(el, 'scrollWidth', { configurable: true, get: () => 100 });
  const size = { content };
  Object.defineProperty(el, 'scrollHeight', { configurable: true, get: () => size.content });
  scrollContain(part);
  return { part, el, size };
}

const enter = (el: HTMLElement, type = 'pointerenter') => el.dispatchEvent(new Event(type, { bubbles: type !== 'pointerenter' }));

afterEach(() => {
  document.body.innerHTML = '';
});

describe('scrollContain', () => {
  it('marks the box with data-scrolls only while its content overflows it, read when the pointer comes in', async () => {
    const { part, el, size } = box(400);
    await settled();
    enter(el);
    measureNow(part);
    expect(el.hasAttribute('data-scrolls')).toBe(true);
    // The content shrinks to fit: a press reads it again.
    size.content = 100;
    enter(el, 'pointerup');
    measureNow(part);
    expect(el.hasAttribute('data-scrolls')).toBe(false);
  });

  it('a box that grows with its content never takes it', async () => {
    const { part, el } = box(100);
    await settled();
    enter(el);
    enter(el, 'wheel');
    measureNow(part);
    expect(el.hasAttribute('data-scrolls')).toBe(false);
  });
});
