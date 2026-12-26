import { Component } from '@motifx/core';
import { afterEach, describe, expect, it } from 'vitest';
import { mount } from '../../tests/helpers';
import { holdText } from './text-hold';

const root = () => document.documentElement;
/** Whether a selection started on `target` goes on. */
const selects = (target: EventTarget) => target.dispatchEvent(new Event('selectstart', { bubbles: true, cancelable: true }));

function part() {
  const p = mount(new Component<HTMLDivElement>('div'));
  p.element.textContent = 'Some text';
  return p;
}

afterEach(() => {
  document.dispatchEvent(new Event('pointerup'));
  document.body.innerHTML = '';
});

describe('holdText', () => {
  it('while a drag runs nothing is selected outside the inputs, and the page selects again when it ends', () => {
    const p = part();
    const input = document.createElement('input');
    document.body.append(input);
    holdText(p, true);
    expect(root().hasAttribute('data-mx-text-hold')).toBe(true);
    expect(selects(p.element)).toBe(false);
    expect(selects(input)).toBe(true);
    holdText(p, false);
    expect(root().hasAttribute('data-mx-text-hold')).toBe(false);
    expect(selects(p.element)).toBe(true);
  });

  it('drops the selection the press started, and keeps one in an input', () => {
    const p = part();
    const selection = document.getSelection()!;
    selection.selectAllChildren(p.element);
    expect(selection.isCollapsed).toBe(false);
    holdText(p, true);
    expect(selection.isCollapsed).toBe(true);
    holdText(p, false);

    const editor = document.createElement('div');
    editor.setAttribute('contenteditable', '');
    editor.textContent = 'Typed';
    document.body.append(editor);
    selection.selectAllChildren(editor);
    holdText(p, true);
    expect(selection.isCollapsed).toBe(false);
    holdText(p, false);
  });

  it('drags at once end the hold with the last, and the same state again changes nothing', () => {
    const a = part();
    const b = part();
    holdText(a, true);
    holdText(a, true);
    holdText(b, true);
    holdText(a, false);
    expect(root().hasAttribute('data-mx-text-hold')).toBe(true);
    holdText(a, false);
    expect(root().hasAttribute('data-mx-text-hold')).toBe(true);
    holdText(b, false);
    expect(root().hasAttribute('data-mx-text-hold')).toBe(false);
  });

  it('letting go of the pointer ends every hold, so a part taken away mid-drag does not keep it', () => {
    const a = part();
    const b = part();
    holdText(a, true);
    holdText(b, true);
    a.dispose();
    document.dispatchEvent(new Event('pointerup'));
    expect(root().hasAttribute('data-mx-text-hold')).toBe(false);
    expect(selects(b.element)).toBe(true);
    // The drag that ends after it changes nothing, and a new one holds again.
    holdText(b, false);
    holdText(b, true);
    expect(root().hasAttribute('data-mx-text-hold')).toBe(true);
    holdText(b, false);
  });
});
