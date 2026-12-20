import { Component } from '@motifx/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { placeBeside } from './place-popup';
import { Popup } from './Popup';

vi.mock('./place-popup', () => ({ placeBeside: vi.fn() }));

const frame = () => new Promise((resolve) => setTimeout(resolve, 40));

afterEach(() => {
  document.body.innerHTML = '';
  vi.mocked(placeBeside).mockClear();
});

function openPopup() {
  const anchor = new Component<HTMLButtonElement>('button');
  anchor.build();
  document.body.append(anchor.element);
  const popup = new Popup();
  popup.build();
  document.body.append(popup.element);
  const list = document.createElement('div');
  popup.element.append(list);
  popup.open(anchor);
  vi.mocked(placeBeside).mockClear();
  return { popup, list };
}

describe('Popup', () => {
  it('stays where it is when its own content scrolls', async () => {
    const { popup, list } = openPopup();
    popup.element.dispatchEvent(new Event('scroll'));
    list.dispatchEvent(new Event('scroll'));
    await frame();
    expect(placeBeside).not.toHaveBeenCalled();
    popup.close();
  });

  it('opens at a point of its anchor and keeps the point there', () => {
    const { popup } = openPopup();
    const anchor = new Component<HTMLDivElement>('div');
    anchor.build();
    document.body.append(anchor.element);
    anchor.element.getBoundingClientRect = () => new DOMRect(100, 50, 300, 30);
    popup.open(anchor, { at: { x: 340, y: 60 } });
    expect(vi.mocked(placeBeside).mock.lastCall?.[4]).toEqual({ x: 240, y: 10 });
    popup.place();
    expect(vi.mocked(placeBeside).mock.lastCall?.[4]).toEqual({ x: 240, y: 10 });
    // Opened beside the anchor again, it forgets the point.
    popup.open(anchor);
    expect(vi.mocked(placeBeside).mock.lastCall?.[4]).toBe(null);
    popup.close();
  });

  it('follows its anchor when the page scrolls', async () => {
    const { popup } = openPopup();
    document.dispatchEvent(new Event('scroll'));
    await frame();
    expect(placeBeside).toHaveBeenCalled();
    popup.close();
  });
});
