import { afterEach, describe, expect, it } from 'vitest';
import { Control, measure, onLookChange, styleOf } from '../src/index';
import { mount, settled } from './helpers';

// What a package built on the kit draws from the look (a part another library paints): it hears the change, reads in
// the round with every other read and writes after them. The three functions come from the package's own entry.

afterEach(() => {
  document.documentElement.removeAttribute('data-theme');
  document.body.innerHTML = '';
});

class Swatch extends Control<HTMLDivElement> {}

describe('the look, from the package entry', () => {
  it('hears a theme change, reads a computed value in the round and writes it after the reads', async () => {
    const swatch = mount(new Swatch());
    swatch.element.style.setProperty('--ink', ' #123456 ');
    const log: string[] = [];
    const read = () => {
      log.push('read');
      return styleOf(swatch, ['--ink', '--none']);
    };
    const write = (style: Record<'--ink' | '--none', string>) => log.push(`write ${style['--ink']}|${style['--none']}`);
    const stop = onLookChange(swatch, () => measure(swatch, read, write));
    await settled();
    expect(log).toEqual([]);

    document.documentElement.setAttribute('data-theme', 'dark');
    await settled();
    expect(log).toEqual(['read', 'write #123456|']);

    stop();
    document.documentElement.setAttribute('data-theme', 'light');
    await settled();
    expect(log).toEqual(['read', 'write #123456|']);
    swatch.dispose();
  });

  it('writes nothing for an owner disposed before the round', async () => {
    const swatch = mount(new Swatch());
    const log: string[] = [];
    measure(swatch, () => log.push('read'), () => log.push('write'));
    swatch.dispose();
    await settled();
    expect(log).toEqual([]);
  });
});
