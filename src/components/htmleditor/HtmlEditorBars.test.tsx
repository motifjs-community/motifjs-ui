import type { Component } from '@motifx/core';
import { afterEach, describe, expect, it } from 'vitest';
import { mountHost, settled } from '../../../tests/helpers';
import { uiLocale } from '../../core/ui-locale';
import { HtmlEditor } from './HtmlEditor';

// The bars of the editor while its text is edited: the state is drawn with every key and every move of the caret, and
// a bar is written only when something it shows changed.

const hosts: Component[] = [];

afterEach(async () => {
  for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
  document.body.innerHTML = '';
  await uiLocale.use('en');
});

async function place(editor: HtmlEditor): Promise<HTMLElement> {
  hosts.push(mountHost(editor));
  await settled();
  return editor.element.querySelector<HTMLElement>('.mx-html-editor__surface')!;
}

/** Puts the caret in `text`, `offset` characters in; with `end`, selects from there to `end` characters in. */
function caret(surface: HTMLElement, text: string, offset: number, end = offset): void {
  surface.focus();
  const walker = document.createTreeWalker(surface, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const at = (node as Text).data.indexOf(text);
    if (at < 0) continue;
    window.getSelection()!.setBaseAndExtent(node, at + offset, node, at + end);
    document.dispatchEvent(new Event('selectionchange'));
    return;
  }
  throw new Error(`No text "${text}"`);
}

function type(surface: HTMLElement, data: string): void {
  surface.dispatchEvent(new InputEvent('beforeinput', { inputType: 'insertText', data, bubbles: true, cancelable: true }));
}

/** Counts what changes inside `bar` from now on. */
function changesOf(bar: Element): () => number {
  let count = 0;
  const watch = new MutationObserver((list) => (count += list.length));
  watch.observe(bar, { childList: true, subtree: true, attributes: true, characterData: true });
  return () => count + watch.takeRecords().length;
}

const button = (bar: Element, name: string): HTMLButtonElement => bar.querySelector<HTMLButtonElement>(`button[aria-label="${name}"], button[title="${name}"]`)!;
const pressed = (bar: Element, name: string): string | null => button(bar, name).getAttribute('aria-pressed');

describe('HtmlEditor: its bars while the text is edited', () => {
  for (const ribbon of [false, true]) {
    const kind = ribbon ? 'ribbon' : 'toolbar';

    it(`writes nothing on the ${kind} for a key or a move of the caret that changes nothing it shows`, async () => {
      const editor = new HtmlEditor({ label: 'Text', ribbon, value: '<p>hello <strong>bold</strong> world</p>' });
      const surface = await place(editor);
      const bar = editor.element.querySelector(`.mx-html-editor__${kind}`)!;
      caret(surface, 'hello', 5);
      // The first change turns Undo on: a change of the bar, before the count starts.
      type(surface, 'a');
      await settled();
      expect(editor.value).toBe('<p>helloa <strong>bold</strong> world</p>');

      const changes = changesOf(bar);
      type(surface, 'b');
      await settled();
      caret(surface, 'hello', 2);
      await settled();
      caret(surface, 'world', 3);
      await settled();
      expect(editor.value).toBe('<p>helloab <strong>bold</strong> world</p>');
      expect(changes()).toBe(0);
    });

    it(`still shows on the ${kind} what the caret moved into`, async () => {
      const editor = new HtmlEditor({ label: 'Text', ribbon, value: '<p>hello <strong>bold</strong> world</p>' });
      const surface = await place(editor);
      const bar = editor.element.querySelector(`.mx-html-editor__${kind}`)!;
      caret(surface, 'hello', 2);
      await settled();
      expect(pressed(bar, 'Bold')).toBe('false');
      caret(surface, 'bold', 2);
      await settled();
      expect(pressed(bar, 'Bold')).toBe('true');
      caret(surface, 'world', 2);
      await settled();
      expect(pressed(bar, 'Bold')).toBe('false');
    });

    it(`shows on a toggle of the ${kind} the state of the selection, not its own last click`, async () => {
      const editor = new HtmlEditor({ label: 'Text', ribbon, value: '<p>hello world</p>' });
      const surface = await place(editor);
      const bar = editor.element.querySelector(`.mx-html-editor__${kind}`)!;
      caret(surface, 'hello', 0, 5);
      await settled();
      button(bar, 'Bold').click();
      await settled();
      expect(editor.value).toBe('<p><strong>hello</strong> world</p>');
      expect(pressed(bar, 'Bold')).toBe('true');
      // Taken off by another way (the keys, undo, a command from code): the toggle follows.
      editor.execute('bold');
      await settled();
      expect(editor.value).toBe('<p>hello world</p>');
      expect(pressed(bar, 'Bold')).toBe('false');
      editor.execute('bulletList');
      await settled();
      expect(pressed(bar, 'Bulleted list')).toBe('true');
      editor.execute('undo');
      await settled();
      expect(editor.value).toBe('<p>hello world</p>');
      expect(pressed(bar, 'Bulleted list')).toBe('false');
    });
  }

  it('marks in the gallery of the ribbon the block style the caret is in', async () => {
    const editor = new HtmlEditor({ label: 'Text', ribbon: true, value: '<h2>title</h2><p>hello</p>' });
    const surface = await place(editor);
    const bar = editor.element.querySelector('.mx-html-editor__ribbon')!;
    const chosen = () => Array.from(bar.querySelectorAll('.mx-ribbon-menu__gallery-row .mx-ribbon-menu__tile[aria-pressed="true"]'), (tile) => tile.getAttribute('aria-label'));
    caret(surface, 'title', 2);
    await settled();
    expect(chosen()).toEqual(['Heading 2']);
    caret(surface, 'hello', 2);
    await settled();
    expect(chosen()).toEqual(['Paragraph']);
    editor.execute('heading1');
    await settled();
    expect(chosen()).toEqual(['Heading 1']);
  });
});
