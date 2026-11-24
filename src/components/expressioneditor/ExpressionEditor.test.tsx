import type { Component } from '@motifx/core';
import { afterEach, describe, expect, it } from 'vitest';
import { mountHost, tick } from '../../../tests/helpers';
import { uiLocale } from '../../core/ui-locale';
import { ExpressionEditor } from './ExpressionEditor';

let hosts: Component[] = [];

afterEach(async () => {
  for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
  document.body.innerHTML = '';
  await uiLocale.use('en');
});

function page(...children: Parameters<typeof mountHost>) {
  const host = mountHost(...children);
  hosts.push(host);
  return host;
}

async function settle(rounds = 8) {
  for (let i = 0; i < rounds; i++) await tick();
}

const schema = {
  item: '{ name: text, email: text?, total: number, contact: { email: text }?, orders: list<{ total: number, status: text }> }',
  rows: 'list<{ name: text, total: number }>',
};

const area = (e: ExpressionEditor) => e.textAreaPart.element;
const pieces = (e: ExpressionEditor) =>
  Array.from(e.element.querySelectorAll<HTMLElement>('.mx-expression-editor__piece')).map((p) => `${p.dataset.kind ?? '-'}${p.dataset.problem ? '!' + p.dataset.problem : ''}:${p.textContent}`);
const options = (e: ExpressionEditor) => Array.from(e.element.querySelectorAll<HTMLElement>('[role="option"] .mx-expression-editor__option-label')).map((o) => o.textContent);
const active = (e: ExpressionEditor) => e.element.querySelector('[role="option"][data-active] .mx-expression-editor__option-label')?.textContent;
const listOpen = (e: ExpressionEditor) => !!e.element.querySelector<HTMLElement>('.mx-expression-editor__popup:not([hidden])') && !!e.element.querySelector('[role="option"]');
const help = (e: ExpressionEditor) => e.element.querySelector<HTMLElement>('.mx-expression-editor__help:not([hidden]) .mx-expression-editor__help-text');

/** Types `typed` at the caret, as the browser does: the text, the caret after it, and its input event. */
function type(e: ExpressionEditor, typed: string) {
  const el = area(e);
  const at = el.selectionEnd;
  el.value = el.value.slice(0, at) + typed + el.value.slice(at);
  el.setSelectionRange(at + typed.length, at + typed.length);
  el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: typed }));
}

function press(el: Element, key: string, init: KeyboardEventInit = {}) {
  const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
  el.dispatchEvent(e);
  return e;
}

describe('ExpressionEditor', () => {
  it('colors the pieces of its text in a copy under it, the same in JSX and programmatically', async () => {
    let jsx!: ExpressionEditor;
    page(<ExpressionEditor ref={(e: ExpressionEditor) => (jsx = e)} label="&Condition" placeholder="item.total > 0" value="sum(rows, r => r.total) > 10 and true" />);
    const coded = new ExpressionEditor({ label: 'Subject', template: true });
    page(coded);
    coded.value = 'Order {{ item.name }} is late';
    await settle();

    expect(area(jsx).tagName).toBe('TEXTAREA');
    expect(jsx.element.className).toContain('mx-expression-editor');
    expect(area(jsx).placeholder).toBe('item.total > 0');
    expect(area(jsx).getAttribute('aria-autocomplete')).toBe('list');
    expect(area(jsx).getAttribute('aria-multiline')).toBe('false');
    expect(area(jsx).rows).toBe(1);
    // Code runs left to right on every page; a template's text goes the way of its words.
    expect(area(jsx).dir).toBe('ltr');
    expect(area(coded).dir).toBe('auto');
    expect(coded.element.querySelector('.mx-expression-editor__layer')!.getAttribute('dir')).toBe('auto');
    const layer = jsx.element.querySelector('.mx-expression-editor__layer')!;
    expect(layer.getAttribute('aria-hidden')).toBe('true');
    expect(layer.textContent).toBe('sum(rows, r => r.total) > 10 and true');
    expect(pieces(jsx)).toEqual([
      'function:sum',
      'punct:(',
      'name:rows',
      'punct:,',
      'name:r',
      'operator:=>',
      'name:r',
      'punct:.',
      'field:total',
      'punct:)',
      'operator:>',
      'number:10',
      'keyword:and',
      'constant:true',
    ]);
    expect(pieces(coded)).toEqual(['template:Order ', 'mark:{{', 'name:item', 'punct:.', 'field:name', 'mark:}}', 'template: is late']);
    expect(coded.tree?.root.kind).toBe('template');
  });

  it('underlines the problems: of the writing always, of the names and types with a schema', async () => {
    const editor = new ExpressionEditor({ label: 'Condition', schema, expect: 'boolean' });
    page(editor);
    editor.value = 'item.totl > 1 and nope';
    await settle();

    expect(pieces(editor)).toContain('field!error:totl');
    expect(pieces(editor)).toContain('name!error:nope');
    expect(editor.problems.map((p) => p.code)).toEqual(['unknownField', 'unknownName']);
    expect(editor.resultType).toEqual({ name: 'boolean' });
    expect(editor.element.hasAttribute('data-problems')).toBe(true);

    editor.value = "item.contact.email = 'x'";
    await settle();
    expect(pieces(editor)).toContain('name!warning:item');
    expect(pieces(editor)).toContain('field!warning:contact');
    expect(editor.problems.map((p) => `${p.code}:${p.severity}`)).toEqual(['mayBeNull:warning']);
    expect(editor.element.hasAttribute('data-problems')).toBe(false);

    editor.value = 'item.total +';
    await settle();
    expect(editor.tree).toBeNull();
    expect(editor.problems.map((p) => p.code)).toEqual(['unexpectedEnd']);
    expect(pieces(editor)).toContain('operator!error:+');

    const plain = new ExpressionEditor({ label: 'No schema' });
    page(plain);
    plain.value = 'anything.at + all';
    await settle();
    expect(plain.problems).toEqual([]);
  });

  it('fails validation with the first error, in the kit language, its words too', async () => {
    const editor = new ExpressionEditor({ label: 'Condition', schema });
    page(editor);
    editor.value = 'item.total > ';
    await settle();
    expect(await editor.validate()).toBe(false);
    expect(editor.validationMessage).toBe('The expression ends too soon: a value is missing.');

    await uiLocale.use('tr');
    await settle();
    expect(editor.validationMessage).toBe('İfade erken bitiyor: bir değer eksik.');
    expect(editor.problemText({ code: 'argumentType', severity: 'error', at: [0, 1], params: { name: 'sum', param: 'list', expected: 'list or a day or a moment', found: 'text' }, message: '' })).toBe(
      'sum işlevinin list bağımsız değişkeni list ya da bir gün ya da an olmalı, text değil.',
    );
    expect(editor.problemText({ code: 'argumentCount', severity: 'error', at: [0, 1], params: { name: 'round', expected: '1 to 2', count: 3 }, message: '' })).toBe('round 1 ile 2 arası bağımsız değişken alır, 3 değil.');

    editor.value = 'item.total > 1';
    await settle();
    expect(await editor.validate()).toBe(true);
  });

  it('offers the fields after a dot as it is typed, and writes the chosen one', async () => {
    const editor = new ExpressionEditor({ label: 'Condition', schema });
    page(editor);
    await settle();
    area(editor).focus();
    type(editor, 'item.');
    await settle();

    expect(listOpen(editor)).toBe(true);
    expect(options(editor)).toEqual(['name', 'email', 'total', 'contact', 'orders']);
    expect(active(editor)).toBe('name');
    const list = editor.element.querySelector('[role="listbox"]')!;
    expect(area(editor).getAttribute('aria-controls')).toBe(list.id);
    expect(list.getAttribute('aria-label')).toBe('Suggestions');
    expect(area(editor).getAttribute('aria-activedescendant')).toBe(editor.element.querySelector('[role="option"][data-active]')!.id);

    type(editor, 'to');
    await settle();
    expect(options(editor)).toEqual(['total']);
    expect(press(area(editor), 'Enter').defaultPrevented).toBe(true);
    await settle();
    expect(editor.value).toBe('item.total');
    expect(area(editor).selectionEnd).toBe('item.total'.length);
    expect(listOpen(editor)).toBe(false);
    expect(area(editor).hasAttribute('aria-activedescendant')).toBe(false);
  });

  it('offers names, functions and words on Ctrl+Space, and shows what a function does', async () => {
    const editor = new ExpressionEditor({ label: 'Condition', schema });
    page(editor);
    await settle();
    area(editor).focus();
    press(area(editor), ' ', { ctrlKey: true });
    await settle();
    expect(options(editor).slice(0, 2)).toEqual(['item', 'rows']);
    expect(options(editor)).toContain('sum');

    type(editor, 'su');
    await settle();
    expect(options(editor)[0]).toBe('substring');
    press(area(editor), 'ArrowDown');
    await settle();
    expect(active(editor)).toBe('sum');
    const detail = editor.element.querySelector('.mx-expression-editor__detail')!;
    expect(detail.textContent).toBe('sum(list, select?)The sum of the numbers of a list, or of what a short function picks of its items; null ones left out.');

    press(area(editor), 'Tab');
    await settle();
    expect(editor.value).toBe('sum(');
  });

  it('shows the call the caret is in and its argument above the caret, and the problem there', async () => {
    const editor = new ExpressionEditor({ label: 'Total', schema });
    page(editor);
    await settle();
    area(editor).focus();
    type(editor, 'sum(rows, ');
    await settle();

    const box = help(editor)!;
    expect(box.getAttribute('role')).toBe('status');
    expect(box.querySelector('.mx-expression-editor__signature')!.textContent).toBe('sum(list, select?)');
    expect(box.querySelector('[data-current]')!.textContent).toBe('select?');
    // Still being typed: the text that ends too soon is not said in the box.
    expect(box.querySelector('.mx-expression-editor__help-problem')).toBeNull();
    type(editor, 'r => r.nope)');
    editor.setSelectionRange(19);
    area(editor).dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await settle();
    expect(box.querySelector('.mx-expression-editor__help-problem')!.textContent).toBe('{ name: text, total: number } has no field nope.');

    await uiLocale.use('tr');
    await settle();
    expect(box.querySelector('.mx-expression-editor__description')!.textContent).toBe(
      'Bir listenin sayılarının, ya da kısa bir işlevin ögelerden seçtiklerinin toplamı; null olanlar sayılmaz.',
    );

    press(area(editor), 'Escape');
    await settle();
    expect(help(editor)).toBeNull();
  });

  it('closes the list on Escape without the key going further, and keeps one line', async () => {
    const editor = new ExpressionEditor({ label: 'Condition', schema });
    page(editor);
    await settle();
    area(editor).focus();
    type(editor, 'it');
    await settle();
    expect(listOpen(editor)).toBe(true);
    let heard = false;
    editor.element.parentElement!.addEventListener('keydown', () => (heard = true));
    press(area(editor), 'Escape');
    await settle();
    expect(listOpen(editor)).toBe(false);
    expect(heard).toBe(false);

    expect(press(area(editor), 'Enter').defaultPrevented).toBe(true);
    type(editor, '\n1');
    await settle();
    expect(editor.value).toBe('it 1');

    editor.multiline = true;
    editor.rows = 4;
    await settle();
    expect(area(editor).rows).toBe(4);
    expect(area(editor).getAttribute('aria-multiline')).toBe('true');
    expect(press(area(editor), 'Enter').defaultPrevented).toBe(false);
  });

  it('offers nothing while read-only or when told not to while typing', async () => {
    const editor = new ExpressionEditor({ label: 'Condition', schema, readOnly: true });
    page(editor);
    await settle();
    area(editor).focus();
    press(area(editor), ' ', { ctrlKey: true });
    await settle();
    expect(listOpen(editor)).toBe(false);

    editor.readOnly = false;
    editor.suggest = false;
    type(editor, 'item.');
    await settle();
    expect(listOpen(editor)).toBe(false);
    editor.showSuggestions();
    await settle();
    expect(options(editor)).toEqual(['name', 'email', 'total', 'contact', 'orders']);
  });

  it('writes a text at the caret as typing would', async () => {
    const editor = new ExpressionEditor({ label: 'Condition', schema });
    page(editor);
    editor.value = 'count() > 0';
    await settle();
    editor.setSelectionRange(6);
    editor.insertText('item.orders');
    await settle();
    expect(editor.value).toBe('count(item.orders) > 0');
    expect(editor.problems).toEqual([]);
  });
});
