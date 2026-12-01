import type { Component } from '@motifx/core';
import { afterEach, describe, expect, it } from 'vitest';
import { mountHost, settled } from '../../../tests/helpers';
import { uiLocale } from '../../core/ui-locale';
import type { MenuItem } from '../../parts/menu/menu-item';
import type { RibbonMenu } from '../ribbonmenu/RibbonMenu';
import type { RibbonCommand } from '../ribbonmenu/ribbon-command';
import type { RibbonGroup } from '../ribbonmenu/ribbon-group';
import type { RibbonTab } from '../ribbonmenu/ribbon-tab';
import type { Toolbar } from '../toolbar/Toolbar';
import type { ToolbarItem } from '../toolbar/toolbar-item';
import { HtmlEditor } from './HtmlEditor';

// The color, the background, the font and the size of text in the editor itself: drawn, given by the commands and
// by the bars, asked for in the color dialog, and left out by an editor that keeps none.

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

/** Focuses the text and selects `text` in it (from `offset` to `end` of it), or puts the caret at `offset`. */
function select(surface: HTMLElement, text: string, offset = 0, end = text.length): void {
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

function type(surface: HTMLElement, data: string): void {
  surface.dispatchEvent(new InputEvent('beforeinput', { inputType: 'insertText', data, bubbles: true, cancelable: true }));
}

function paste(surface: HTMLElement, html: string): void {
  const e = new Event('paste', { bubbles: true, cancelable: true });
  Object.defineProperty(e, 'clipboardData', { value: { files: [], getData: (kind: string) => (kind === 'text/html' ? html : '') } });
  surface.dispatchEvent(e);
}

const toolbarItem = (editor: HtmlEditor, key: string): ToolbarItem => (editor.toolbarPart as Toolbar).items.find((item) => item.key === key)!;
const menuOf = (item: { menu?: unknown }): MenuItem[] => item.menu as MenuItem[];
const press = (item: ToolbarItem | MenuItem): void => (item.click as (e: unknown) => void)({});
const dialog = (): HTMLElement | null => document.querySelector<HTMLElement>('.mx-html-editor__dialog');

describe('HtmlEditor: the styles of text', () => {
  it('draws the color, the background, the font and the size the HTML carries', async () => {
    const editor = new HtmlEditor({ label: 'Text', value: '<p>a <span style="color: red; background-color: yellow; font-family: Georgia, serif; font-size: 14pt">styled</span> b</p>' });
    const surface = await place(editor);
    const span = surface.querySelector<HTMLElement>('p > span')!;
    expect(span.textContent).toBe('styled');
    expect(span.style.color).toBe('rgb(255, 0, 0)');
    expect(span.style.backgroundColor).toBe('rgb(255, 255, 0)');
    expect(span.style.fontFamily).toBe('Georgia, serif');
    expect(span.style.fontSize).toBe('14pt');
  });

  it('gives a color to the selection with execute, tells it, and takes it off again', async () => {
    const editor = new HtmlEditor({ label: 'Text', value: '<p>hello world</p>' });
    const surface = await place(editor);
    select(surface, 'world');
    expect(editor.commandValue('textColor')).toBeNull();
    editor.execute('textColor', 'rgb(192, 0, 0)');
    await settled();
    expect(editor.value).toBe('<p>hello <span style="color: #c00000">world</span></p>');
    expect(surface.querySelector<HTMLElement>('p > span')!.style.color).toBe('rgb(192, 0, 0)');
    expect(editor.commandValue('textColor')).toBe('#c00000');
    editor.execute('textColor', null);
    await settled();
    expect(editor.value).toBe('<p>hello world</p>');
    expect(surface.querySelector('p > span')).toBeNull();
  });

  it('gives the four styles one after the other, and writes them in one span', async () => {
    const editor = new HtmlEditor({ label: 'Text', value: '<p>hello</p>' });
    const surface = await place(editor);
    select(surface, 'hello');
    editor.execute('fontFamily', '"Times New Roman", serif');
    editor.execute('fontSize', '18pt');
    editor.execute('backColor', 'yellow');
    editor.execute('textColor', '#00f');
    await settled();
    expect(editor.value).toBe(`<p><span style="color: #0000ff; background-color: #ffff00; font-family: 'Times New Roman', serif; font-size: 18pt">hello</span></p>`);
    expect(editor.commandValue('fontFamily')).toBe("'Times New Roman', serif");
    expect(editor.commandValue('fontSize')).toBe('18pt');
  });

  it('gives a style at a caret to what is typed next', async () => {
    const editor = new HtmlEditor({ label: 'Text', value: '<p>ab</p>' });
    const surface = await place(editor);
    select(surface, 'ab', 2, 2);
    editor.execute('fontSize', '24pt');
    expect(editor.commandValue('fontSize')).toBe('24pt');
    type(surface, 'c');
    await settled();
    expect(editor.value).toBe('<p>ab<span style="font-size: 24pt">c</span></p>');
  });

  it('does nothing with a value that is none of its kind', async () => {
    const editor = new HtmlEditor({ label: 'Text', value: '<p>hello</p>' });
    const surface = await place(editor);
    select(surface, 'hello');
    editor.execute('textColor', 'url(javascript:alert(1))');
    editor.execute('fontFamily', '<script>');
    editor.execute('fontSize', '-4px');
    await settled();
    expect(editor.value).toBe('<p>hello</p>');
  });

  it('takes a style back with undo, in one step', async () => {
    const editor = new HtmlEditor({ label: 'Text', value: '<p>hello</p>' });
    const surface = await place(editor);
    select(surface, 'hello');
    editor.execute('backColor', '#ffff00');
    await settled();
    expect(editor.value).toBe('<p><span style="background-color: #ffff00">hello</span></p>');
    editor.execute('undo');
    await settled();
    expect(editor.value).toBe('<p>hello</p>');
    editor.execute('redo');
    await settled();
    expect(editor.value).toBe('<p><span style="background-color: #ffff00">hello</span></p>');
  });

  it('keeps the styles of pasted HTML, and clears them with the formatting', async () => {
    const editor = new HtmlEditor({ label: 'Text', value: '<p>x</p>' });
    const surface = await place(editor);
    select(surface, 'x', 1, 1);
    paste(surface, '<span style="color:#1F497D;font-family:Calibri,sans-serif;font-size:11pt">pasted</span>');
    await settled();
    expect(editor.value).toBe('<p>x<span style="color: #1f497d; font-family: Calibri, sans-serif; font-size: 11pt">pasted</span></p>');
    editor.selectAll();
    editor.execute('clearFormat');
    await settled();
    expect(editor.value).toBe('<p>xpasted</p>');
  });

  it('shows the font and the size of the selection in the toolbar’s lists, and gives the one chosen', async () => {
    const editor = new HtmlEditor({ label: 'Text', value: '<p><span style="font-family: Georgia, serif; font-size: 12pt">hello</span> plain</p>' });
    const surface = await place(editor);
    const font = toolbarItem(editor, 'fontFamily');
    const size = toolbarItem(editor, 'fontSize');
    select(surface, 'hello');
    await settled();
    expect(font.text).toBe('Georgia');
    expect(size.text).toBe('12pt');
    expect(menuOf(font).map((item) => item.text)).toEqual(['Default font', 'Arial', 'Courier New', 'Georgia', 'Tahoma', 'Times New Roman', 'Trebuchet MS', 'Verdana']);
    expect(menuOf(font).filter((item) => item.checked).map((item) => item.text)).toEqual(['Georgia']);
    expect(menuOf(size).filter((item) => item.checked).map((item) => item.text)).toEqual(['12pt']);

    press(menuOf(font).find((item) => item.text === 'Verdana')!);
    press(menuOf(size).find((item) => item.text === '20pt')!);
    await settled();
    expect(editor.value).toBe('<p><span style="font-family: Verdana, Geneva, sans-serif; font-size: 20pt">hello</span> plain</p>');
    expect(font.text).toBe('Verdana');

    // The first choice takes the style off.
    press(menuOf(font)[0]);
    await settled();
    expect(editor.value).toBe('<p><span style="font-size: 20pt">hello</span> plain</p>');
    expect(font.text).toBe('Font');
    expect(menuOf(font).filter((item) => item.checked).map((item) => item.text)).toEqual(['Default font']);
  });

  it('shows a font that is not in the list by its name, and no choice for a selection of several', async () => {
    const editor = new HtmlEditor({ label: 'Text', value: '<p><span style="font-family: Calibri, sans-serif">one</span><span style="font-family: Georgia, serif">two</span></p>' });
    const surface = await place(editor);
    const font = toolbarItem(editor, 'fontFamily');
    select(surface, 'one');
    await settled();
    expect(font.text).toBe('Calibri');
    expect(menuOf(font).some((item) => item.checked)).toBe(false);
    editor.selectAll();
    await settled();
    expect(editor.commandValue('fontFamily')).toBeUndefined();
    expect(font.text).toBe('Font');
    expect(menuOf(font).some((item) => item.checked)).toBe(false);
  });

  it('offers the fonts, the sizes and the colors the app gives', async () => {
    const editor = new HtmlEditor({ label: 'Text', value: '<p>hello</p>', fonts: ['Inter, sans-serif', 'not;a;font', "'IBM Plex Mono', monospace"], fontSizes: ['12px', '0', '2em'], colors: ['#123456', '#abcdef'] });
    const surface = await place(editor);
    expect(menuOf(toolbarItem(editor, 'fontFamily')).map((item) => item.text)).toEqual(['Default font', 'Inter', 'IBM Plex Mono']);
    expect(menuOf(toolbarItem(editor, 'fontSize')).map((item) => item.text)).toEqual(['Default size', '12px', '2em']);
    editor.fonts = ['Georgia, serif'];
    expect(menuOf(toolbarItem(editor, 'fontFamily')).map((item) => item.text)).toEqual(['Default font', 'Georgia']);
    select(surface, 'hello');
    editor.execute('textColor');
    await settled();
    expect([...dialog()!.querySelectorAll('.mx-color-picker__swatch')].map((swatch) => swatch.getAttribute('data-color'))).toEqual(['#123456', '#abcdef']);
  });

  it('asks for a color in a dialog: a color of the editor’s is chosen with one press', async () => {
    const editor = new HtmlEditor({ label: 'Text', value: '<p>hello</p>' });
    const surface = await place(editor);
    select(surface, 'hello');
    press(toolbarItem(editor, 'textColor'));
    await settled();
    const box = dialog()!;
    expect(box.getAttribute('role')).toBe('dialog');
    expect(box.getAttribute('aria-label')).toBe('Text color');
    const swatches = [...box.querySelectorAll<HTMLButtonElement>('.mx-color-picker__swatch')];
    expect(swatches.length).toBe(editor.colors.length);
    swatches.find((swatch) => swatch.getAttribute('data-color') === '#c00000')!.click();
    await settled();
    expect(dialog()).toBeNull();
    expect(editor.value).toBe('<p><span style="color: #c00000">hello</span></p>');
  });

  it('applies a color made in the picker with Apply, and takes the color off with the button for it', async () => {
    const editor = new HtmlEditor({ label: 'Text', value: '<p><span style="background-color: #ffff00">hello</span></p>' });
    const surface = await place(editor);
    select(surface, 'hello');
    editor.execute('backColor');
    await settled();
    let box = dialog()!;
    expect(box.getAttribute('aria-label')).toBe('Highlight color');
    const hex = box.querySelector<HTMLInputElement>('.mx-color-picker__inputs input')!;
    hex.value = '#00ff00';
    hex.dispatchEvent(new Event('change', { bubbles: true }));
    await settled();
    [...box.querySelectorAll('button')].find((button) => button.textContent === 'Apply')!.click();
    await settled();
    expect(dialog()).toBeNull();
    expect(editor.value).toBe('<p><span style="background-color: #00ff00">hello</span></p>');

    select(surface, 'hello');
    editor.execute('backColor');
    await settled();
    box = dialog()!;
    [...box.querySelectorAll('button')].find((button) => button.textContent === 'No color')!.click();
    await settled();
    expect(editor.value).toBe('<p>hello</p>');
  });

  it('leaves the text as it was when the color dialog is cancelled', async () => {
    const editor = new HtmlEditor({ label: 'Text', value: '<p>hello</p>' });
    const surface = await place(editor);
    select(surface, 'hello');
    editor.execute('textColor');
    await settled();
    [...dialog()!.querySelectorAll('button')].find((button) => button.textContent === 'Cancel')!.click();
    await settled();
    expect(dialog()).toBeNull();
    expect(editor.value).toBe('<p>hello</p>');
  });

  it('shows the color of the selection on the color commands', async () => {
    const editor = new HtmlEditor({ label: 'Text', value: '<p><span style="color: #c00000">red</span> plain</p>' });
    const surface = await place(editor);
    // The icon is a function: the bar builds one where it draws the command, and so does this.
    const mark = (): string => {
      const icon = (toolbarItem(editor, 'textColor').icon as () => Component)();
      icon.build();
      const line = (icon.element as HTMLElement).querySelector('.mx-html-editor__color-mark') as HTMLElement;
      const value = line.style.getPropertyValue('--_color');
      void icon.dispose();
      return value;
    };
    select(surface, 'red');
    await settled();
    expect(mark()).toBe('#c00000');
    select(surface, 'plain');
    await settled();
    expect(mark()).toBe('');
  });

  it('has the same commands in the ribbon', async () => {
    const editor = new HtmlEditor({ label: 'Text', ribbon: true, value: '<p><span style="font-family: Georgia, serif">hello</span></p>' });
    const surface = await place(editor);
    const home = (editor.ribbonPart as RibbonMenu).items[0] as RibbonTab;
    const group = (home.groups as RibbonGroup[]).find((item) => item.key === 'font')!;
    const commands = group.commands as RibbonCommand[];
    const all = commands.flatMap((command) => (command.type === 'row' ? (command.commands as RibbonCommand[]) : [command]));
    expect(all.map((command) => command.key)).toEqual(expect.arrayContaining(['lists', 'textColor', 'backColor']));
    // The lists are drop-downs in the first row of the group, named for screen readers, showing what the selection has.
    const font = editor.element.querySelector<HTMLElement>('.mx-html-editor__lists > .mx-html-editor__font-list')!;
    const size = editor.element.querySelector<HTMLElement>('.mx-html-editor__lists > .mx-html-editor__size-list')!;
    expect(font.querySelector('.mx-field__label')!.textContent).toBe('Font');
    expect(size.querySelector('.mx-field__label')!.textContent).toBe('Font size');
    select(surface, 'hello');
    await settled();
    expect(font.textContent).toContain('Georgia');
    editor.execute('fontFamily', 'Calibri, sans-serif');
    await settled();
    // A font that is no choice of the list shows by its name, where the list's own name stood.
    expect(font.querySelector('[data-placeholder], .mx-drop-down__placeholder, .mx-field__control')!.textContent).toContain('Calibri');
    (all.find((command) => command.key === 'backColor')!.click as (e: unknown) => void)({});
    await settled();
    expect(dialog()!.getAttribute('aria-label')).toBe('Highlight color');
  });

  it('names its commands in the kit’s language', async () => {
    const editor = new HtmlEditor({ label: 'Text', value: '<p>hello</p>' });
    await place(editor);
    await uiLocale.use('tr');
    await settled();
    expect(toolbarItem(editor, 'textColor').text).toBe('Metin rengi');
    expect(toolbarItem(editor, 'backColor').text).toBe('Vurgu rengi');
    expect(toolbarItem(editor, 'fontFamily').text).toBe('Yazı tipi');
    expect(toolbarItem(editor, 'fontSize').text).toBe('Yazı tipi boyutu');
    expect(menuOf(toolbarItem(editor, 'fontFamily'))[0].text).toBe('Varsayılan yazı tipi');
    expect(menuOf(toolbarItem(editor, 'fontSize'))[0].text).toBe('Varsayılan boyut');
  });
});

describe('HtmlEditor: the height', () => {
  it('gives a length to the text area, and a percentage to the whole field', async () => {
    const editor = new HtmlEditor({ label: 'Text', height: '12rem', value: '<p>x</p>' });
    const surface = await place(editor);
    expect(surface.style.blockSize).toBe('12rem');
    expect(editor.element.style.blockSize).toBe('');
    expect(editor.element.hasAttribute('data-fill')).toBe(false);

    editor.height = '100%';
    expect(editor.element.style.blockSize).toBe('100%');
    expect(editor.element.hasAttribute('data-fill')).toBe(true);
    expect(surface.style.blockSize).toBe('');

    // The HTML source takes the text area's place, and its height with it.
    editor.sourceView = true;
    await settled();
    const source = editor.element.querySelector<HTMLTextAreaElement>('.mx-html-editor__source')!;
    expect(source.style.blockSize).toBe('');
    editor.height = '9rem';
    expect(source.style.blockSize).toBe('9rem');
    expect(surface.style.blockSize).toBe('9rem');
    expect(editor.element.hasAttribute('data-fill')).toBe(false);
    expect(editor.element.style.blockSize).toBe('');

    editor.height = '';
    expect(surface.style.blockSize).toBe('');
    expect(source.style.blockSize).toBe('');
  });
});

describe('HtmlEditor: an editor that keeps no text styles', () => {
  it('drops them from its value and from a paste, and keeps the marks', async () => {
    const editor = new HtmlEditor({ label: 'Text', textStyles: false, value: '<p><b><span style="color: red; font-size: 20pt">bold</span></b> x</p>' });
    const surface = await place(editor);
    expect(surface.querySelector('p span')).toBeNull();
    select(surface, 'x', 1, 1);
    paste(surface, '<font color="red" face="Arial" size="5"><i>in</i></font>');
    await settled();
    expect(editor.value).toBe('<p><strong>bold</strong> x<em>in</em></p>');
  });

  it('has no command that gives one, in its bar or by execute', async () => {
    const editor = new HtmlEditor({ label: 'Text', textStyles: false, value: '<p>hello</p>' });
    const surface = await place(editor);
    for (const key of ['fontFamily', 'fontSize', 'textColor', 'backColor']) expect(toolbarItem(editor, key).visible, key).toBe(false);
    select(surface, 'hello');
    editor.execute('textColor', '#ff0000');
    editor.execute('textColor');
    await settled();
    expect(dialog()).toBeNull();
    expect(editor.value).toBe('<p>hello</p>');
  });

  it('reads its value again when the styles are turned on or off', async () => {
    const html = '<p><span style="color: #ff0000">red</span></p>';
    const editor = new HtmlEditor({ label: 'Text', value: html });
    const surface = await place(editor);
    expect(surface.querySelector<HTMLElement>('p > span')!.style.color).toBe('rgb(255, 0, 0)');
    editor.textStyles = false;
    await settled();
    expect(surface.querySelector('p > span')).toBeNull();
    expect(toolbarItem(editor, 'textColor').visible).toBe(false);
    editor.textStyles = true;
    await settled();
    expect(surface.querySelector<HTMLElement>('p > span')!.style.color).toBe('rgb(255, 0, 0)');
    expect(toolbarItem(editor, 'textColor').visible).toBe(true);
  });
});
