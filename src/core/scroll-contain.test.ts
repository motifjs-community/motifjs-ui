import { Component } from '@motifx/core';
import { afterEach, describe, expect, it } from 'vitest';
import { mount, settled } from '../../tests/helpers';
import { measureNow } from './measure';
import { scrollContain } from './scroll-contain';

/** A box of 100px whose content is `content` px tall and `wide` px wide. */
function box(content: number, wide = 100) {
  const part = mount(new Component<HTMLDivElement>('div'));
  const el = part.element;
  Object.defineProperty(el, 'clientHeight', { configurable: true, get: () => 100 });
  Object.defineProperty(el, 'clientWidth', { configurable: true, get: () => 100 });
  Object.defineProperty(el, 'scrollWidth', { configurable: true, get: () => size.wide });
  const size = { content, wide };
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
    expect(el.getAttribute('data-scrolls')).toBe('y');
    // The content shrinks to fit: a press reads it again.
    size.content = 100;
    enter(el, 'pointerup');
    measureNow(part);
    expect(el.hasAttribute('data-scrolls')).toBe(false);
  });

  it('names the ways the content overflows', async () => {
    const { part, el, size } = box(100, 400);
    await settled();
    enter(el);
    measureNow(part);
    expect(el.getAttribute('data-scrolls')).toBe('x');
    size.content = 400;
    enter(el, 'pointerup');
    measureNow(part);
    expect(el.getAttribute('data-scrolls')).toBe('x y');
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
