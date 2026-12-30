import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';
import { indexSelector, indexSelectors, indexSelectorsPlugin, isIndexed } from '../scripts/index-selectors.mjs';
import { steps } from './selector-steps';

/** Rules tried on every element as they are: a list whose choices differ in specificity, or what only `:has()` can tell. */
const TRIED_EVERYWHERE = [
  ':is(.mx-button__chevron, .mx-button__arrow > .mx-glyph)',
  ":is(.mx-data-grid__row[data-loading] > .mx-data-grid__cell, .mx-data-grid__cell[data-lookup='loading'])::after",
  ':is(.mx-tabdocs__sash:hover, .mx-tabdocs__sash:focus-visible, .mx-tabdocs[data-resizing] .mx-tabdocs__sash:focus)::before',
  ":is(.mx-tabdocs__split[data-orientation='vertical'] > .mx-tabdocs__sash, .mx-tabdocs__area-sash[aria-orientation='horizontal'])::before",
  ":is(.mx-tabdocs__split[data-orientation='vertical'] > .mx-tabdocs__sash, .mx-tabdocs__area-sash[aria-orientation='horizontal']):is(:hover, :focus-visible, .mx-tabdocs[data-resizing] :focus)::before",
  ':where(:has(> .mx-badge:not([data-position])))',
];

describe('the selectors of the shipped CSS', () => {
  it('a list at the end is written out, one selector for each choice', () => {
    expect(indexSelector(':where(.a, .b)')).toEqual([':where(.a)', ':where(.b)']);
    expect(indexSelector(':where(:is(.a, .b):not(.c))')).toEqual([':where(:is(.a):not(.c))', ':where(:is(.b):not(.c))']);
    expect(indexSelector('.a > :is(.b, .c)::before')).toEqual(['.a > :is(.b)::before', '.a > :is(.c)::before']);
    expect(indexSelector(":is(.a[data-on='x'] *, .b[data-on='x'] *)")).toEqual([".a[data-on='x'] *", ".b[data-on='x'] *"]);
  });

  it('a selector the browser indexes already stays as written', () => {
    for (const one of ['.a', '.a:is(.b, .c)', ':is(.a, .b) > .c', ':where(.a .b)', '.a:not(.b, .c)', ':root:has(.a)']) expect(indexSelector(one)).toEqual([one]);
  });

  it('a list whose choices differ in specificity stays as written', () => {
    expect(indexSelector('.a > :is(img, .b)')).toEqual(['.a > :is(img, .b)']);
    // In `:where()` nothing weighs.
    expect(indexSelector('.a > :where(img, .b)')).toEqual(['.a > :where(img)', '.a > :where(.b)']);
  });

  it('the rules keep their order and declarations; keyframes and comments stay', () => {
    const css = '/* one */\n@layer x {\n  :where(.a, .b) {\n    color: red;\n  }\n  .c {\n    color: blue;\n  }\n}\n@keyframes k {\n  from, to {\n    opacity: 0;\n  }\n}\n';
    expect(indexSelectors(css)).toBe(css.replace(':where(.a, .b)', ':where(.a), :where(.b)'));
    // The docs take the CSS from the source: their build does the same.
    expect(postcss([indexSelectorsPlugin]).process(css, { from: undefined }).css).toBe(indexSelectors(css));
  });

  it('the kit ships no rule that is tried on every element, but for the ones named here', () => {
    const files = ['src/generated', 'src/components'].flatMap((dir) => readdirSync(dir, { recursive: true, encoding: 'utf8' }).map((f) => join(dir, f)));
    const shipped: string[] = [];
    for (const f of files.filter((f) => f.endsWith('.css'))) postcss.parse(indexSelectors(readFileSync(f, 'utf8'))).walkRules((rule) => void shipped.push(...rule.selectors));
    // With a parent or an ancestor in front the browser skips a rule early.
    const left = shipped.filter((s) => steps(s).length === 1 && !/^(from|to|[\d.]+%)$/.test(s) && !isIndexed(s));
    expect(new Set(left.map((s) => s.replace(/\s+/g, ' ')))).toEqual(new Set(TRIED_EVERYWHERE));
  });
});
