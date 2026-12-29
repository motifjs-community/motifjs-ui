import { Component, reactive } from '@motifx/core';
import { afterEach, describe, expect, it } from 'vitest';
import { mountHost, tick } from '../../../tests/helpers';
import { Button } from '../button/Button';
import { TextBox } from '../textbox/TextBox';
import { Grid } from './Grid';
import type { LayoutSpace } from './layout-space';
import { trackCount, trackList } from './track-list';

let hosts: Component[] = [];

afterEach(async () => {
  for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
  document.body.innerHTML = '';
});

function page(...children: Parameters<typeof mountHost>) {
  const host = mountHost(...children);
  hosts.push(host);
  return host;
}

describe('trackList', () => {
  it('reads CSS-like tracks: bare numbers are pixels, * is 1fr', () => {
    expect(trackList('auto 1fr 2fr 120')).toBe('auto 1fr 2fr 120px');
    expect(trackList('* 2* 3.5rem')).toBe('1fr 2fr 3.5rem');
    expect(trackList('minmax(100px, 1fr) auto')).toBe('minmax(100px, 1fr) auto');
    expect(trackList(['auto', 120, '*'])).toBe('auto 120px 1fr');
    expect(trackList(3)).toBe('repeat(3, minmax(0, 1fr))');
    expect(trackList(undefined)).toBe('');
  });

  it('counts the tracks of a list', () => {
    expect(trackCount('auto minmax(100px, 1fr) 120px')).toBe(3);
    expect(trackCount('repeat(3, minmax(0, 1fr))')).toBe(3);
    expect(trackCount('[full start] 1fr repeat(2, [a] 1fr 2fr) [end]')).toBe(5);
    // As many as fit, and what the text does not say.
    expect(trackCount('10rem repeat(auto-fill, minmax(10rem, 1fr))')).toBe(0);
    for (const text of ['', 'none', 'subgrid', 'var(--tracks)', 'repeat(var(--n), 1fr)']) expect(trackCount(text)).toBe(Infinity);
  });
});

describe('Grid', () => {
  it('defines rows and columns and places children from their own props', async () => {
    let grid!: Grid;
    page(
      <Grid ref={(g: Grid) => (grid = g)} columns="auto 1fr" rows="auto *" gap="md" columnGap={4} align="center" justify="start">
        <TextBox label="Name" column={2} />
        <Button text="Wide" row={2} column={1} columnSpan={2} rowSpan={1} />
      </Grid>,
    );
    await tick();
    const el = grid.element;
    expect(el.className).toContain('mx-grid');
    expect(el.style.gridTemplateColumns).toBe('auto 1fr');
    expect(el.style.gridTemplateRows).toBe('auto 1fr');
    expect(el.style.getPropertyValue('--_gap')).toBe('var(--mx-layout-space-md)');
    expect(el.style.getPropertyValue('--_column-gap')).toBe('4px');
    expect({ ...el.dataset }).toMatchObject({ align: 'center', justify: 'start' });
    const [name, wide] = Array.from(el.children) as HTMLElement[];
    expect(name.style.gridColumnStart).toBe('2');
    expect(name.style.gridRowStart).toBe('');
    expect(wide.style.gridRowStart).toBe('2');
    expect(wide.style.gridColumnEnd).toBe('span 2');
    expect(wide.style.gridRowEnd).toBe('');
  });

  it('reads the cell of a child given as a function over plain data again on reState', async () => {
    const plain = { row: 1, column: 1 };
    const grid = new Grid({ columns: 3 });
    const host = page(grid);
    const child = new Button({ text: 'Cell', row: () => plain.row, column: () => plain.column });
    grid.controls.add(child);
    await tick();
    expect(child.element.style.gridRowStart).toBe('1');
    Object.assign(plain, { row: 2, column: 3 });
    await tick();
    expect(child.element.style.gridRowStart).toBe('1');
    host.reState();
    expect(child.element.style.gridRowStart).toBe('2');
    expect(child.element.style.gridColumnStart).toBe('3');
  });

  it('places children added later and follows getter props', async () => {
    const s = reactive({ columns: 2 as number | string, row: 1 });
    const grid = new Grid({ columns: () => s.columns, flow: 'column dense', autoRows: 48, padding: 8 });
    page(grid);
    const late = new Button({ text: 'Late', row: () => s.row, columnSpan: 2 });
    grid.controls.add(late);
    await tick();
    expect(grid.element.style.gridTemplateColumns).toBe('repeat(2, minmax(0, 1fr))');
    expect(grid.element.style.gridAutoFlow).toBe('column dense');
    expect(grid.element.style.gridAutoRows).toBe('48px');
    expect(grid.element.style.paddingBlockStart).toBe('8px');
    expect(late.element.style.gridRowStart).toBe('1');

    s.columns = '200 *';
    s.row = 3;
    await tick();
    expect(grid.element.style.gridTemplateColumns).toBe('200px 1fr');
    expect(late.element.style.gridRowStart).toBe('3');

    grid.setCell(late, { row: 4, column: 2 });
    expect(late.element.style.gridRowStart).toBe('4');
    expect(grid.cellOf(late)).toEqual({ row: 4, column: 2, columnSpan: 2 });
    grid.columns = undefined;
    expect(grid.element.style.gridTemplateColumns).toBe('');
  });

  it('writes the space between rows apart from the one between columns, and flows in a line of text', async () => {
    const s = reactive({ rowGap: 'lg' as LayoutSpace | undefined, inline: true });
    const grid = new Grid({ columns: 2, gap: 'md', rowGap: (() => s.rowGap) as () => LayoutSpace, inline: () => s.inline });
    page(grid);
    const space = (name: string) => grid.element.style.getPropertyValue(name);
    expect([space('--_gap'), space('--_row-gap'), space('--_column-gap')]).toEqual(['var(--mx-layout-space-md)', 'var(--mx-layout-space-lg)', '']);
    expect(grid.element.hasAttribute('data-inline')).toBe(true);
    // No space is a space of its own; none given leaves `gap`.
    s.rowGap = 0;
    s.inline = false;
    await tick();
    expect(space('--_row-gap')).toBe('0px');
    expect(grid.element.hasAttribute('data-inline')).toBe(false);
    s.rowGap = undefined;
    await tick();
    expect(space('--_row-gap')).toBe('');
    grid.rowGap = { xs: 4 };
    grid.inline = true;
    expect(space('--_row-gap')).toBe('4px');
    expect(grid.element.hasAttribute('data-inline')).toBe(true);
  });

  it('spans no more columns than there are, but where more are made as needed', () => {
    const grid = new Grid({ columns: 3 });
    page(grid);
    const add = (cell: Record<string, unknown>) => {
      const child = new Button({ text: 'Cell', ...cell });
      grid.controls.add(child);
      return () => child.element.style.gridColumnEnd;
    };
    const wide = add({ columnSpan: 2 });
    const all = add({ columnSpan: 4 });
    const second = add({ column: 2, columnSpan: 3 });
    const last = add({ column: '-1', columnSpan: 2 });
    const spans = () => [wide(), all(), second(), last()];
    expect(spans()).toEqual(['span 2', 'span 3', 'span 2', 'span 2']);
    grid.columns = 1;
    // Past the columns there are, a place asks for more of them.
    expect(spans()).toEqual(['', '', 'span 3', 'span 2']);
    grid.columns = 'auto 1fr';
    expect(spans()).toEqual(['span 2', 'span 2', '', 'span 2']);
    const wanted = ['span 2', 'span 4', 'span 3', 'span 2'];
    grid.autoColumns = '1fr';
    expect(spans()).toEqual(wanted);
    grid.autoColumns = undefined;
    grid.flow = 'column';
    expect(spans()).toEqual(wanted);
    grid.flow = 'row';
    expect(spans()).toEqual(['span 2', 'span 2', '', 'span 2']);
    grid.columns = undefined;
    expect(spans()).toEqual(wanted);
  });
});
