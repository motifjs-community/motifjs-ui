import { Component, reactive } from '@motifx/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountHost, tick } from '../../../tests/helpers';
import { enStrings, uiLocale } from '../../core/ui-locale';
import { ColorBox } from '../colorbox/ColorBox';
import { ColorPicker } from './ColorPicker';

const hosts: Component[] = [];

afterEach(async () => {
  for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
  document.body.innerHTML = '';
  await uiLocale.use('en');
  uiLocale.strings = enStrings;
});

function page(...children: Parameters<typeof mountHost>) {
  const host = mountHost(...children);
  hosts.push(host);
  return host;
}

async function settle() {
  for (let i = 0; i < 4; i++) await tick();
}

const thumbs = (p: ColorPicker) => Array.from(p.element.querySelectorAll<HTMLElement>('.mx-color-picker__thumb'));
const key = (el: HTMLElement, name: string, shift = false) => el.dispatchEvent(new KeyboardEvent('keydown', { key: name, shiftKey: shift, bubbles: true }));

describe('ColorPicker', () => {
  it('reads any colour form, keeps it as hex, and names its handles', async () => {
    let jsx!: ColorPicker;
    page(<ColorPicker ref={(p: ColorPicker) => (jsx = p)} value="rgb(255, 0, 0)" />);
    await settle();
    const [area, hue] = thumbs(jsx);
    expect(area.getAttribute('role')).toBe('slider');
    expect(area.getAttribute('aria-label')).toBe(enStrings.colorArea);
    expect(hue.getAttribute('aria-label')).toBe(enStrings.colorHue);
    expect(hue.getAttribute('aria-valuenow')).toBe('0');
    expect(area.getAttribute('aria-valuetext')).toBe('Saturation 100%, brightness 100%');
    expect(jsx.value).toBe('rgb(255, 0, 0)');
    key(hue, 'ArrowRight', true);
    expect(jsx.value).toBe('#ff9900');
    expect(hue.getAttribute('aria-valuenow')).toBe('36');
  });

  it('follows a value given as a function, and keeps the hue of a grey', async () => {
    const s = reactive({ color: '#3b5bdb' as string | null });
    const seen: (string | null)[] = [];
    const picker = new ColorPicker({ value: () => s.color, onValueChanged: (e) => e.byUser && seen.push(e.value) });
    page(picker);
    await settle();
    const [area, hue] = thumbs(picker);
    const before = hue.getAttribute('aria-valuenow');
    s.color = '#808080';
    await settle();
    expect(hue.getAttribute('aria-valuenow')).toBe(before);
    key(area, 'End');
    expect(seen.length).toBe(1);
  });

  it('takes a preset with one press, opacity only with alpha', async () => {
    const picker = new ColorPicker({ palette: ['#2b8a3e', '#e03131'], value: '#2b8a3e' });
    page(picker);
    await settle();
    const swatches = Array.from(picker.element.querySelectorAll<HTMLButtonElement>('.mx-color-picker__swatch'));
    expect(swatches.map((s) => s.getAttribute('aria-pressed'))).toEqual(['true', 'false']);
    swatches[1].click();
    expect(picker.value).toBe('#e03131');
    expect(swatches[1].getAttribute('aria-pressed')).toBe('true');
    expect(picker.element.querySelector('.mx-color-picker__alpha')).toBeNull();
    picker.alpha = true;
    const alpha = thumbs(picker)[2];
    key(alpha, 'Home');
    expect(picker.value).toBe('#e0313100');
  });

  it('writes a new palette into the swatches it has', async () => {
    const picker = new ColorPicker({ palette: ['#2b8a3e', '#e03131'], value: '#1971c2' });
    page(picker);
    await settle();
    const before = Array.from(picker.element.querySelectorAll<HTMLButtonElement>('.mx-color-picker__swatch'));
    picker.palette = ['#1971c2', '#f08c00', '#000000'];
    await settle();
    const now = Array.from(picker.element.querySelectorAll<HTMLButtonElement>('.mx-color-picker__swatch'));
    expect(now.slice(0, 2)).toEqual(before);
    expect(now[0]).toBe(before[0]);
    expect(now.map((s) => s.dataset.color)).toEqual(['#1971c2', '#f08c00', '#000000']);
    expect(now.map((s) => s.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false']);
    now[1].click();
    expect(picker.value).toBe('#f08c00');
    picker.palette = ['#e03131'];
    await settle();
    expect(picker.element.querySelectorAll('.mx-color-picker__swatch')).toHaveLength(1);
    expect(picker.element.querySelector('.mx-color-picker__swatch')).toBe(before[0]);
    before[0].click();
    expect(picker.value).toBe('#e03131');
  });

  it('hides its inputs on request', async () => {
    const s = reactive({ inputs: false });
    let p!: ColorPicker;
    page(<ColorPicker ref={(x: ColorPicker) => (p = x)} value="#3b5bdb" showInputs={() => s.inputs} />);
    await settle();
    expect(p.element.querySelector('.mx-color-picker__inputs')).toBeNull();
    p.value = '#e03131';
    s.inputs = true;
    await settle();
    expect(p.element.querySelector<HTMLInputElement>('.mx-color-picker__hex input')!.value).toBe('#e03131');
    p.showInputs = false;
    expect(p.element.querySelector('.mx-color-picker__inputs')).toBeNull();
  });

  it('takes a color from the screen where the browser can, unless eyeDropper is off', async () => {
    const button = (p: ColorPicker) => p.element.querySelector<HTMLElement>('.mx-color-picker__pick');
    const without = new ColorPicker();
    page(without);
    await settle();
    expect(button(without)).toBeNull();
    let open = () => Promise.resolve({ sRGBHex: '#123456' });
    vi.stubGlobal('EyeDropper', class { open = () => open(); });
    try {
      const seen: unknown[] = [];
      const p = new ColorPicker({ value: '#3b5bdb', onValueChanged: (e) => seen.push([e.value, e.byUser]) });
      page(p);
      await settle();
      button(p)!.click();
      await settle();
      open = () => Promise.reject(new Error('closed'));
      button(p)!.click();
      await settle();
      expect(p.value).toBe('#123456');
      expect(seen).toEqual([['#123456', true]]);
      p.eyeDropper = false;
      expect(button(p)).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('tells a preset clicked, the color already shown too, after the value took it', async () => {
    const seen: unknown[] = [];
    const p = new ColorPicker({ value: '#2b8a3e', palette: ['#2b8a3e', '#e03131', 'none'], onPresetSelected: (e) => seen.push([e.value, e.byUser, p.value]) });
    page(p);
    await settle();
    for (const swatch of p.element.querySelectorAll<HTMLButtonElement>('.mx-color-picker__swatch')) swatch.click();
    p.value = '#2b8a3e';
    expect(seen).toEqual([
      ['#2b8a3e', true, '#2b8a3e'],
      ['#e03131', true, '#e03131'],
    ]);
  });
});

describe('ColorBox', () => {
  it('keeps a floating label up while a placeholder or a text that is not a color is in the box, and clears that text', async () => {
    const s = reactive({ hint: 'Pick one' });
    let box!: ColorBox;
    page(<ColorBox ref={(b: ColorBox) => (box = b)} labelMode="floating" placeholder={() => s.hint} clearButton />);
    await settle();
    const el = box.inputPart.element;
    expect(el.placeholder).toBe('Pick one');
    expect(box.element.hasAttribute('data-placeholder')).toBe(true);
    s.hint = '';
    await settle();
    expect(el.hasAttribute('placeholder')).toBe(false);
    expect(box.element.hasAttribute('data-placeholder')).toBe(false);
    for (const empty of [() => box.clear(), () => box.element.querySelector<HTMLButtonElement>('.mx-color-box__clear')!.click()]) {
      el.value = 'nope';
      el.dispatchEvent(new Event('change'));
      expect(box.element.hasAttribute('data-filled')).toBe(true);
      empty();
      expect([el.value, box.element.hasAttribute('data-filled'), await box.validate()]).toEqual(['', false, true]);
    }
  });

  it('keeps a colour typed as hex, shows its swatch, and opens the picker', async () => {
    const box = new ColorBox({ label: 'Accent', value: 'rgb(59, 91, 219)' });
    page(box);
    await settle();
    expect(box.value).toBe('#3b5bdb');
    expect(box.inputPart.element.value).toBe('#3b5bdb');
    box.inputPart.element.value = 'f80';
    box.inputPart.element.dispatchEvent(new Event('change'));
    expect(box.value).toBe('#ff8800');
    box.inputPart.element.value = 'not a colour';
    box.inputPart.element.dispatchEvent(new Event('change'));
    expect(box.value).toBe('#ff8800');
    expect(await box.validate()).toBe(false);
    expect(box.open()).toBe(true);
    expect(box.picker?.value).toBe('#ff8800');
  });

  it('with buttons, changes on OK and not on Cancel', async () => {
    const box = new ColorBox({ value: '#000000', apply: 'useButtons', palette: ['#e03131'] });
    page(box);
    await settle();
    box.open();
    box.picker!.element.querySelector<HTMLButtonElement>('.mx-color-picker__swatch')!.click();
    expect(box.value).toBe('#000000');
    box.picker!.element.closest('.mx-color-box__popup')!.querySelector<HTMLElement>('.mx-color-box__cancel .mx-button__face, .mx-color-box__cancel')!.click();
    expect(box.value).toBe('#000000');
    box.open();
    box.picker!.element.querySelector<HTMLButtonElement>('.mx-color-picker__swatch')!.click();
    box.picker!.element.closest('.mx-color-box__popup')!.querySelector<HTMLElement>('.mx-color-box__ok .mx-button__face, .mx-color-box__ok')!.click();
    expect(box.value).toBe('#e03131');
  });
});
