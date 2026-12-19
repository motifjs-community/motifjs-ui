import { reactive, type Component } from '@motifx/core';
import { afterEach, describe, expect, it } from 'vitest';
import { mountHost, settled } from '../../../tests/helpers';
import { uiLocale } from '../../core/ui-locale';
import { HtmlEditor } from './HtmlEditor';

const hosts: Component[] = [];

afterEach(async () => {
  for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
  document.body.innerHTML = '';
  await uiLocale.use('en');
});

async function place(editor: HtmlEditor): Promise<HTMLElement> {
  hosts.push(mountHost(editor));
  await settled();
  return surfaceOf(editor);
}

const surfaceOf = (editor: HtmlEditor) => editor.element.querySelector<HTMLElement>('.mx-html-editor__surface')!;

/** Focuses the text and puts the page's caret in a text of it (the first text node holding `text`), at `offset`. */
function caretIn(surface: HTMLElement, text: string, offset: number, end = offset): void {
  surface.focus();
  const walker = document.createTreeWalker(surface, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if ((node as Text).data.includes(text)) {
      const at = (node as Text).data.indexOf(text);
      window.getSelection()!.setBaseAndExtent(node, at + offset, node, at + end);
      document.dispatchEvent(new Event('selectionchange'));
      return;
    }
  }
  throw new Error(`No text "${text}"`);
}

/** jsdom has no clipboard: a stand-in of `clipboardData`. */
function clipboard(data: Record<string, string> = {}) {
  return {
    files: [] as File[],
    getData: (type: string) => data[type] ?? '',
    setData: (type: string, value: string) => void (data[type] = value),
  };
}

function clipboardEvent(type: string, clipboardData: ReturnType<typeof clipboard>): Event {
  const e = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(e, 'clipboardData', { value: clipboardData });
  return e;
}

function input(surface: HTMLElement, inputType: string, data: string | null = null): boolean {
  const e = new InputEvent('beforeinput', { inputType, data, bubbles: true, cancelable: true });
  surface.dispatchEvent(e);
  return e.defaultPrevented;
}

describe('HtmlEditor', () => {
  it('shows its value as blocks and gives back the HTML it writes, without what it cannot show', async () => {
    const editor = new HtmlEditor({ label: 'Text', value: '<h2 onclick="x()">Title</h2><script>alert(1)</script><p>One <b>two</b> <a href="javascript:x()">three</a></p>' });
    const surface = await place(editor);
    expect(surface.querySelector('h2')!.textContent).toBe('Title');
    expect(surface.querySelector('script')).toBeNull();
    expect(editor.value).toBe('<h2 onclick="x()">Title</h2><script>alert(1)</script><p>One <b>two</b> <a href="javascript:x()">three</a></p>');
    expect(surface.getAttribute('role')).toBe('textbox');
    expect(surface.getAttribute('aria-multiline')).toBe('true');
    expect(surface.getAttribute('contenteditable')).toBe('true');
    caretIn(surface, 'Title', 5);
    input(surface, 'insertText', '!');
    await settled();
    expect(editor.value).toBe('<h2>Title!</h2>\n<p>One <strong>two</strong> three</p>');
  });

  it('types, splits and joins blocks, and writes the model', async () => {
    const s = reactive({ html: '<p>Hello</p>' });
    const editor = new HtmlEditor({ label: 'Text', value: () => s.html });
    editor.onValueChanged((e) => (s.html = e.value));
    const surface = await place(editor);
    caretIn(surface, 'Hello', 5);
    expect(input(surface, 'insertText', ' world')).toBe(true);
    await settled();
    expect(s.html).toBe('<p>Hello world</p>');
    caretIn(surface, 'Hello world', 5);
    input(surface, 'insertParagraph');
    await settled();
    expect(s.html).toBe('<p>Hello</p>\n<p>&nbsp;world</p>');
    caretIn(surface, 'world', 0);
    input(surface, 'deleteContentBackward');
    input(surface, 'deleteContentBackward');
    await settled();
    expect(s.html).toBe('<p>Helloworld</p>');
  });

  it('runs commands on the selection, and undoes and redoes them', async () => {
    const editor = new HtmlEditor({ value: '<p>alpha beta</p>' });
    const surface = await place(editor);
    caretIn(surface, 'alpha', 0, 5);
    editor.execute('bold');
    await settled();
    expect(editor.value).toBe('<p><strong>alpha</strong> beta</p>');
    editor.execute('bulletList');
    await settled();
    expect(editor.value).toBe('<ul><li><strong>alpha</strong> beta</li></ul>');
    expect(editor.canExecute('undo')).toBe(true);
    editor.execute('undo');
    await settled();
    expect(editor.value).toBe('<p><strong>alpha</strong> beta</p>');
    editor.execute('redo');
    await settled();
    expect(editor.value).toBe('<ul><li><strong>alpha</strong> beta</li></ul>');
    editor.execute('heading2');
    await settled();
    expect(editor.value).toBe('<ul><li><h2><strong>alpha</strong> beta</h2></li></ul>');
  });

  it('takes the keys of its commands', async () => {
    const editor = new HtmlEditor({ value: '<p>alpha</p>' });
    const surface = await place(editor);
    caretIn(surface, 'alpha', 0, 5);
    surface.dispatchEvent(new KeyboardEvent('keydown', { key: 'i', ctrlKey: true, bubbles: true, cancelable: true }));
    await settled();
    expect(editor.value).toBe('<p><em>alpha</em></p>');
  });

  it('changes nothing while read-only', async () => {
    const editor = new HtmlEditor({ value: '<p>fixed</p>', readOnly: true });
    const surface = await place(editor);
    expect(surface.getAttribute('contenteditable')).toBe('false');
    caretIn(surface, 'fixed', 5);
    expect(input(surface, 'insertText', 'x')).toBe(true);
    await settled();
    expect(editor.value).toBe('<p>fixed</p>');
  });

  it('pastes HTML as it can show it, and copies the selection as its own HTML', async () => {
    const editor = new HtmlEditor({ value: '<p>ab</p>' });
    const surface = await place(editor);
    caretIn(surface, 'ab', 1);
    surface.dispatchEvent(clipboardEvent('paste', clipboard({ 'text/html': '<span style="font-weight:700">X</span><img src="x" onerror="alert(1)">' })));
    await settled();
    expect(editor.value).toBe('<p>a<strong>X</strong><img src="x" alt="">b</p>');
    caretIn(surface, 'X', 0, 1);
    const copied = clipboard();
    surface.dispatchEvent(clipboardEvent('copy', copied));
    expect(copied.getData('text/html')).toBe('<p><strong>X</strong></p>');
    expect(copied.getData('text/plain')).toBe('X');
  });

  it('is empty as an empty paragraph, with its placeholder, and required', async () => {
    const editor = new HtmlEditor({ value: '', placeholder: 'Write', required: true });
    const surface = await place(editor);
    expect(surface.hasAttribute('data-empty')).toBe(true);
    expect(surface.getAttribute('data-placeholder')).toBe('Write');
    expect(await editor.validate()).toBe(false);
    editor.value = '<p>x</p>';
    await settled();
    expect(surface.hasAttribute('data-empty')).toBe(false);
    expect(await editor.validate()).toBe(true);
  });

  it('has a toolbar in the kit language, and none when told', async () => {
    const editor = new HtmlEditor({ value: '<p>x</p>' });
    await place(editor);
    const bar = editor.element.querySelector('.mx-html-editor__toolbar')!;
    expect(bar.getAttribute('role')).toBe('toolbar');
    expect(bar.getAttribute('aria-label')).toBe('Formatting');
    await uiLocale.use('tr');
    await settled();
    expect(bar.getAttribute('aria-label')).toBe('Biçimlendirme');
    editor.toolbar = false;
    await settled();
    expect(editor.element.querySelector('.mx-html-editor__toolbar')).toBeNull();
  });

  it('shows the HTML source to edit as text', async () => {
    const editor = new HtmlEditor({ value: '<p>one</p><p>two</p>' });
    await place(editor);
    editor.sourceView = true;
    await settled();
    const source = editor.element.querySelector<HTMLTextAreaElement>('.mx-html-editor__source')!;
    expect(source.value).toBe('<p>one</p>\n<p>two</p>');
    source.value = '<p>three</p>';
    source.dispatchEvent(new Event('input', { bubbles: true }));
    await settled();
    expect(editor.value).toBe('<p>three</p>');
  });

  it("keeps following the app's sourceView when the user switches it from the toolbar", async () => {
    const s = reactive({ source: false });
    const editor = new HtmlEditor({ value: '<p>x</p>', sourceView: () => s.source });
    await place(editor);
    editor.execute('source');
    await settled();
    expect(editor.sourceView).toBe(true);
    s.source = true;
    await settled();
    s.source = false;
    await settled();
    expect(editor.sourceView).toBe(false);
  });

  it('moves between cells with Tab, and adds a row after the last cell', async () => {
    const editor = new HtmlEditor({ value: '<table><tbody><tr><td>a</td><td>b</td></tr></tbody></table>' });
    const surface = await place(editor);
    caretIn(surface, 'b', 1);
    surface.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
    await settled();
    expect(editor.value).toBe('<table><tbody><tr><td>a</td><td>b</td></tr><tr><td></td><td></td></tr></tbody></table>');
  });

  it('draws a table in a cell with how each is drawn, and types in it', async () => {
    const value =
      '<table style="width: 600px; border-spacing: 0; margin-left: auto; margin-right: auto"><tbody><tr>' +
      '<td style="background-color: #f4f4f4; padding: 20px 0; vertical-align: middle"><p>a</p><table><tbody><tr><td style="border-bottom: 1px solid #dddddd">x</td><td>y</td></tr></tbody></table></td>' +
      '</tr></tbody></table>';
    const editor = new HtmlEditor({ value });
    const surface = await place(editor);
    const outer = surface.querySelector<HTMLElement>(':scope > table')!;
    const inner = outer.querySelector<HTMLElement>('td table')!;
    const cell = outer.querySelector<HTMLElement>('td')!;
    expect(inner).not.toBeNull();
    expect([outer.style.width, outer.style.marginLeft, outer.style.borderSpacing, outer.style.borderCollapse]).toEqual(['600px', 'auto', '0px', 'separate']);
    expect([cell.style.backgroundColor, cell.style.padding, cell.style.verticalAlign]).toEqual(['rgb(244, 244, 244)', '20px 0px', 'middle']);
    expect(inner.querySelector<HTMLElement>('td')!.style.borderBottom).toBe('1px solid rgb(221, 221, 221)');
    caretIn(surface, 'y', 1);
    input(surface, 'insertText', '!');
    await settled();
    expect(editor.value).toBe(value.replace('<td>y</td>', '<td>y!</td>'));
    // Told to, it writes the old attributes beside each style, for mail programs that take little CSS.
    editor.tableAttributes = true;
    input(surface, 'insertText', '?');
    await settled();
    expect(editor.value.startsWith('<table width="600" align="center" cellspacing="0" style="width: 600px; border-spacing: 0;')).toBe(true);
    expect(editor.value).toContain('<td bgcolor="#f4f4f4" valign="middle" style="background-color: #f4f4f4; padding: 20px 0; vertical-align: middle">');
  });

  it('on a dark theme shows the text\'s colors as they read on it, in the page alone, and as written with adaptColors off', async () => {
    const value = '<p><span style="color: #5f5f5f">grey</span> and <span style="background-color: #ffd43b">marked</span></p>\n<table><tbody><tr><td style="background-color: #ffffff">cell</td></tr></tbody></table>';
    const editor = new HtmlEditor({ value });
    const surface = await place(editor);
    const grey = () => [...surface.querySelectorAll<HTMLElement>('span')].find((span) => span.textContent === 'grey')!;
    const marked = () => [...surface.querySelectorAll<HTMLElement>('span')].find((span) => span.textContent === 'marked')!;
    const cell = () => surface.querySelector<HTMLElement>('td')!;
    expect([grey().style.color, marked().style.color, cell().style.color]).toEqual(['rgb(95, 95, 95)', '', '']);
    // The theme turns dark: its text is light on a dark background.
    surface.style.backgroundColor = 'rgb(30, 30, 30)';
    surface.style.color = 'rgb(230, 230, 230)';
    document.documentElement.setAttribute('data-theme', 'dark');
    try {
      await settled();
      expect(grey().style.color).not.toBe('rgb(95, 95, 95)');
      expect(marked().style.color).not.toBe('');
      expect(marked().style.backgroundColor).toBe('rgb(255, 212, 59)');
      expect(cell().style.color).not.toBe('');
      expect(editor.value).toBe(value);
      editor.adaptColors = false;
      await settled();
      expect([grey().style.color, marked().style.color, cell().style.color]).toEqual(['rgb(95, 95, 95)', '', '']);
    } finally {
      document.documentElement.removeAttribute('data-theme');
    }
  });

  it('shows them for the color a background is coming to while its transition runs', async () => {
    const editor = new HtmlEditor({ value: '<p><span style="color: #5f5f5f">grey</span></p>' });
    const surface = await place(editor);
    const grey = surface.querySelector<HTMLElement>('span')!;
    // The theme turns dark, its background still light at the start of its transition (jsdom runs none: a stand-in).
    surface.style.backgroundColor = 'rgb(245, 245, 245)';
    surface.style.color = 'rgb(230, 230, 230)';
    const transition = (transitionProperty: string, frame: object) => ({ transitionProperty, effect: { getKeyframes: () => [{}, frame] } });
    surface.getAnimations = () => [transition('opacity', { opacity: '1' }), transition('background-color', { backgroundColor: 'rgb(30, 30, 30)' })] as unknown as Animation[];
    document.documentElement.setAttribute('data-theme', 'dark');
    try {
      await settled();
      expect(grey.style.color).not.toBe('rgb(95, 95, 95)');
    } finally {
      document.documentElement.removeAttribute('data-theme');
    }
  });

  it('moves between the cells of a table in a cell with Tab, and adds a row to that table after its last cell', async () => {
    const editor = new HtmlEditor({ value: '<table><tbody><tr><td><table><tbody><tr><td>x</td><td>y</td></tr></tbody></table></td><td>b</td></tr></tbody></table>' });
    const surface = await place(editor);
    caretIn(surface, 'x', 1);
    surface.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
    await settled();
    input(surface, 'insertText', 'Y');
    await settled();
    expect(editor.value).toBe('<table><tbody><tr><td><table><tbody><tr><td>x</td><td>Y</td></tr></tbody></table></td><td>b</td></tr></tbody></table>');
    surface.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
    await settled();
    expect(editor.value).toBe('<table><tbody><tr><td><table><tbody><tr><td>x</td><td>Y</td></tr><tr><td></td><td></td></tr></tbody></table></td><td>b</td></tr></tbody></table>');
  });

  it('reads what an input method wrote when its composition ends', async () => {
    const editor = new HtmlEditor({ value: '<p>ka</p>' });
    const surface = await place(editor);
    caretIn(surface, 'ka', 2);
    surface.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    const node = surface.querySelector('p')!.firstChild as Text;
    node.data = 'ka日本';
    surface.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '日本' }));
    await new Promise((r) => setTimeout(r, 5));
    await settled();
    expect(editor.value).toBe('<p>ka日本</p>');
  });

  it('shows a ribbon instead of the toolbar when told, and the toolbar again', async () => {
    const editor = new HtmlEditor({ value: '<p>x</p>', ribbon: true });
    await place(editor);
    expect(editor.element.querySelector('.mx-html-editor__ribbon')).not.toBeNull();
    expect(editor.element.querySelector('.mx-html-editor__toolbar')).toBeNull();
    expect(editor.ribbonPart).not.toBeNull();
    expect(editor.toolbarPart).toBeNull();
    expect(editor.element.hasAttribute('data-ribbon')).toBe(true);
    editor.ribbon = false;
    await settled();
    expect(editor.element.querySelector('.mx-html-editor__ribbon')).toBeNull();
    expect(editor.element.querySelector('.mx-html-editor__toolbar')).not.toBeNull();
    expect(editor.ribbonPart).toBeNull();
  });

  it('selects an image on a click, and resizes it by a handle in one edit', async () => {
    const editor = new HtmlEditor({ value: '<p>a<img src="x.png" alt="X" width="200" height="100">b</p>' });
    const surface = await place(editor);
    const img = surface.querySelector('img')!;
    const rect = (left: number, top: number, width: number, height: number) => () =>
      ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => ({}) }) as DOMRect;
    img.getBoundingClientRect = rect(10, 10, 200, 100);
    surface.getBoundingClientRect = rect(0, 0, 600, 300);
    surface.focus();
    img.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await settled();
    const handles = editor.element.querySelectorAll<HTMLElement>('.mx-html-editor__handle');
    expect(handles).toHaveLength(4);
    expect(img.hasAttribute('data-selected')).toBe(true);
    const handle = [...handles].find((h) => h.dataset.corner === 'end-end')!;
    const pointer = (type: string, x: number) =>
      handle.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, button: 0, clientX: x, clientY: 110, isPrimary: true }));
    pointer('pointerdown', 210);
    pointer('pointermove', 270);
    expect(img.style.inlineSize).toBe('260px');
    pointer('pointerup', 270);
    await settled();
    expect(editor.value).toBe('<p>a<img src="x.png" alt="X" width="260">b</p>');
    editor.execute('undo');
    await settled();
    expect(editor.value).toBe('<p>a<img src="x.png" alt="X" width="200" height="100">b</p>');
  });
});
