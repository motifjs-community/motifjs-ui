// @vitest-environment node
// No DOM here, and under jsdom `import.meta.url` would not be a file URL.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defaultDesignLanguage, designLanguages, tokens as designTokens } from '@motifx-community/design-system';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  DEFAULT_LANGUAGE,
  LAYER,
  SCOPES,
  componentTokens,
  designLanguageScope,
  languageValues,
  languages,
  referenceOf,
  render,
  renderCss as buildCss,
  renderLanguage,
  renderPlaces as buildPlaces,
  renderSlots as buildSlots,
  renderSwitches,
  renderUnits as buildUnits,
  languageSwitch,
  languageSwitchOff,
  schema,
} from '../scripts/build-tokens.mjs';
import { componentTokens as generated } from '../src/generated/tokens';

/** `make`, run once: a stylesheet of every language takes seconds to build, and many tests read the same one. */
const once = <T>(make: () => T) => {
  let made: { value: T } | undefined;
  return () => (made ??= { value: make() }).value;
};
const renderCss = once(buildCss);
const renderSlots = once(buildSlots);
const renderPlaces = once(buildPlaces);
const renderUnits = once(buildUnits);

const root = fileURLToPath(new URL('..', import.meta.url)); // the repo root, whatever the working directory
// The working tree may hold CRLF (core.autocrlf): compared by content, not by line ends.
const read = (file: string) => readFileSync(join(root, file), 'utf8').replace(/\r\n/g, '\n');
const pathOf = (t: { path: string[] }) => t.path.join('.');
const varOf = (path: string) => `--mx-${path.replace(/\./g, '-')}`;
const slotOf = (path: string) => `--_${path.replace(/\./g, '-')}`;
let unsetCache: Set<string> | undefined;
/** Whether no language gives `path` a value (each leaves it `initial`): read bare, falling back to the unit's own. */
const unsetEverywhere = (path: string) => {
  if (!unsetCache) {
    const values = languages().map((l) => languageValues(l));
    unsetCache = new Set([...schema().tokens.keys()].filter((p) => values.every((v) => v.get(p) === 'initial')));
  }
  return unsetCache.has(path);
};
/** A declaration that starts with `start` (ending in a token's `var(--mx-…`): the token read alone, or with its value. */
const reading = (start: string) => new RegExp(`${start.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[,)]`);

/** Every hand-written CSS file of the kit: components and base; not the generated one, not the import list. */
function kitCss(): string[] {
  const out: string[] = [];
  const walk = (dir: string) => {
    if (!existsSync(join(root, dir))) return;
    for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) walk(rel);
      else if (e.name.endsWith('.css') && e.name !== 'index.css') out.push(rel);
    }
  };
  walk('src/components');
  walk('src/parts');
  walk('src/styles');
  return out;
}

// Building every language through Style Dictionary takes seconds, more while the other test files run.
describe('component tokens', { timeout: 30_000 }, () => {
  // Built before the tests, with a limit of its own: the first test to read them would pay for all four.
  beforeAll(async () => {
    await Promise.all([renderCss(), renderSlots(), renderPlaces()]);
    renderUnits();
  }, 120_000);

  it("every language gives every token of the schema a value (a unit's token it does not write stays unset), and nothing else", () => {
    expect(languages()[0]).toBe(DEFAULT_LANGUAGE);
    const names = [...schema().tokens.keys()].sort();
    for (const language of languages()) expect([...languageValues(language).keys()].sort(), language).toEqual(names);
  });

  it('has a language for every design language of the design system, and no other: a new one is its folder in both', () => {
    expect([...languages()].sort()).toEqual([...designLanguages].sort());
    expect(DEFAULT_LANGUAGE).toBe(defaultDesignLanguage);
  });

  it('reference design-system tokens only, with matching types, in every language', async () => {
    for (const language of languages()) {
      for (const t of await componentTokens(language)) {
        const ref = referenceOf(t);
        if (ref) expect(ref in designTokens, `${language} ${pathOf(t)} references ${ref}`).toBe(true);
      }
    }
  });

  it('declares the $global tokens only, as var() chains inside @layer mx.components', async () => {
    const css = await render('mx/components-css');
    expect(LAYER).toBe('mx.components');
    expect(css).toMatch(/^\/\*[^\n]*\*\/\n@layer mx\.components \{\n {2}:root, \[data-theme\], \[data-design-language\], \[data-density\] \{\n( {4}--mx-[\w-]+: [^\n]+;\n)+ {2}\}\n\}\n$/);
    expect(SCOPES).toBe(':root, [data-theme], [data-design-language], [data-density]');
    // Only component tokens are written; the design system's layers come from its own stylesheet.
    expect(css).not.toContain('--mx-color-gray-');
    const declared = [...css.matchAll(/^ {4}(--mx-[\w-]+):/gm)].map((m) => m[1]).sort();
    const global = [...schema().tokens].filter(([, t]) => t.global).map(([path]) => varOf(path)).sort();
    expect(global).toContain('--mx-field-label-width');
    expect(declared).toEqual(global);
  });

  it('declares no other component token anywhere: every element would inherit it', async () => {
    const global = new Set([...schema().tokens].filter(([, t]) => t.global).map(([path]) => varOf(path)));
    for (const css of [await renderCss(), await renderSlots(), await renderPlaces(), renderUnits()]) {
      for (const [, name] of css.matchAll(/^ {4}(--mx-[\w-]+):/gm)) expect(global.has(name), name).toBe(true);
    }
  });

  it("writes every other language's $global tokens under its scope, theme and density scopes inside it included", async () => {
    const css = await renderLanguage('material');
    expect(designLanguageScope('material')).toBe('[data-design-language="material"], :where([data-design-language="material"]) :is([data-theme], [data-density])');
    expect(css).toContain(`  ${designLanguageScope('material')} {\n`);
    expect(css).toContain('--mx-field-gap: var(--mx-space-4);');
    // The default block stays first, so a language's block wins by source order at the same weight.
    const whole = await renderCss();
    expect(whole.indexOf(SCOPES)).toBeLessThan(whole.indexOf(designLanguageScope('material')));
  });

  it('turns each language on at its nearest data-design-language, the default where none is written', async () => {
    const css = renderSwitches();
    const block = (selector: string) => css.split(`  ${selector} {\n`)[1]?.split('\n  }')[0] ?? '';
    expect(languageSwitch('material')).toBe('--_mx-language-material');
    expect(languageSwitchOff('material')).toBe('--_mx-language-not-material');
    const roots: [string, string][] = [[':root, [data-design-language]', DEFAULT_LANGUAGE], ...languages().slice(1).map((l): [string, string] => [`[data-design-language="${l}"]`, l])];
    for (const [selector, on] of roots) {
      // Every switch on every root, so a language root inside another turns the outer one off.
      for (const l of languages()) {
        expect(block(selector), `${selector} ${l}`).toContain(`    ${languageSwitch(l)}:${l === on ? ' ' : ' initial'};`);
        expect(block(selector), `${selector} ${l}`).toContain(`    ${languageSwitchOff(l)}:${l === on ? ' initial' : ' '};`);
      }
    }
    expect(await renderCss()).toContain(css);
  });

  it("takes every token of a component in a slot on the component's root, what the app gives first, else the language's value", async () => {
    const css = await renderSlots();
    const { tokens } = schema();
    const placeTokens = new Set(schema().places.flatMap((p) => p.tokens.map((t) => `${p.component}.${p.place}.${t}`)));
    for (const [component, selector] of schema().selectors) {
      expect(css, component).toContain(`  ${selector} {\n`);
      for (const path of tokens.keys()) {
        if (path.split('.')[0] !== component || placeTokens.has(path)) continue;
        // Bare only where it is declared ($global) or where no language gives it a value.
        if (tokens.get(path)!.global || unsetEverywhere(path)) expect(css, path).toContain(`${slotOf(path)}: var(${varOf(path)});`);
        else expect(css, path).toContain(`${slotOf(path)}: var(${varOf(path)}, `);
      }
    }
    // The same in every language: the value itself.
    expect(css).toContain('    --_button-variant: var(--mx-button-variant, solid);\n');
    // A value a language changes waits behind its switch; the default's value stands last.
    expect(css).toContain('    --_slider-knob-bg--material: var(--_mx-language-material) var(--mx-color-accent-solid);\n');
    expect(css).toContain(
      '    --_slider-knob-bg: var(--mx-slider-knob-bg, var(--_slider-knob-bg--fluent, var(--_slider-knob-bg--material, var(--mx-color-fill-control-default))));\n',
    );
    // A language that leaves a token out turns the default's value off.
    expect(css).toContain('    --_accordion-container-list-border-width--tactile: var(--_mx-language-not-material) var(--mx-border-width-1);\n');
    // A token a value refers to is read the same way inside it.
    expect(css).toContain('calc(var(--mx-switch-track-height-sm, 1rem) - 2 * var(--mx-switch-thumb-inset, var(--mx-space-1)))');
  });

  it('reads a component token bare only where it is declared ($global) or where no language gives it a value', async () => {
    const { tokens } = schema();
    const byName = new Map([...tokens.keys()].map((p) => [varOf(p), p]));
    for (const css of [await renderSlots(), await renderPlaces()]) {
      for (const name of new Set([...css.matchAll(/var\((--mx-[\w-]+)\)/g)].map((m) => m[1]))) {
        const path = byName.get(name);
        if (path) expect(tokens.get(path)!.global || unsetEverywhere(path), name).toBe(true);
      }
    }
  });

  it("points a part's slots at a place's tokens inside its selector", async () => {
    const css = await renderPlaces();
    const contexts = schema().places.filter((p) => p.context);
    const read = (selector: string, slot: string) => contexts.some((c) => c.selector === selector && c.tokens.some((t) => `${c.part}.${t}` === slot));
    let surfaced = 0;
    for (const p of schema().places.filter((p) => !p.context)) {
      expect(css, `${p.component}.${p.place}`).toContain(`  ${p.selector} {\n`);
      for (const t of p.tokens) {
        const own = `var(${varOf(`${p.component}.${p.place}.${t}`)}`;
        // A place on a context's root is the part's own look: what the surface gives comes first.
        if (read(p.selector, `${p.part}.${t}`)) {
          surfaced++;
          expect(css).toMatch(reading(`${slotOf(`${p.part}.${t}`)}: var(--_ctx-${p.selector.slice('.mx-'.length)}-${slotOf(`${p.part}.${t}`).slice('--_'.length)}, ${own}`));
        } else {
          expect(css).toMatch(reading(`${slotOf(`${p.part}.${t}`)}: ${own}`));
        }
      }
    }
    expect(surfaced).toBeGreaterThan(0);
  });

  it('gives a context on its component, reads it on the part before its own tokens, and stops it at every other root', async () => {
    const css = await renderPlaces();
    const contexts = schema().places.filter((p) => p.context);
    expect(contexts.length).toBeGreaterThan(0);
    const firstPlace = Math.min(...schema().places.filter((p) => !p.context).map((p) => css.indexOf(`  /* ${p.component}: ${p.place}`)));
    for (const p of contexts) {
      const name = (t: string) => `--_ctx-${p.selector.slice('.mx-'.length)}-${slotOf(`${p.part}.${t}`).slice('--_'.length)}`;
      expect(css, `${p.component}.${p.place}`).toContain(`  ${p.context} {\n`);
      for (const t of p.tokens) {
        expect(css).toMatch(reading(`${name(t)}: var(${varOf(`${p.component}.${p.place}.${t}`)}`));
        expect(css).toMatch(reading(`${slotOf(`${p.part}.${t}`)}: var(${name(t)}, var(${varOf(`${p.part}.${t}`)}`));
        expect(css).toContain(`${name(t)}: initial;`);
      }
      // The part reads it first: a place of the part in another component comes after and outweighs it (one on the
      // root itself reads the context again first, as the test above checks).
      expect(css.indexOf(`  ${p.selector} {\n`)).toBeLessThan(firstPlace);
      expect(css).toContain(`:not(${p.selector})) {\n`);
    }
  });

  it('paints every unit a language writes at its selector, and each state written at the state\'s selector', () => {
    const css = renderUnits();
    const { units, tokens } = schema();
    for (const u of units) {
      const written = [...tokens.keys()].filter((p) => p.startsWith(`${u.component}.${u.unit}.`));
      const rest = written.filter((p) => p.split('.').length === 3);
      if (rest.length) expect(css, `${u.component}.${u.unit}`).toContain(`  ${u.selector} {\n`);
      for (const s of u.states) {
        if (written.some((p) => p.split('.')[2] === s.name)) expect(css, `${u.component}.${u.unit}.${s.name}`).toContain(`  ${s.selector} {\n`);
      }
    }
    // A value a language writes is read through its slot, with a fallback at the end of the chain; the rest is the
    // schema's default (or a frame's style) drawn as it is.
    for (const line of css.split('\n').filter((l) => l.startsWith('    '))) expect(line).toMatch(/^ {4}[\w-]+: (var\(--_[\w-]+, .+\)|[^;]+);$/);
  });

  it('puts what a unit shares with its parts in a custom property of its own, at rest and in each state that writes it, and draws it from there', () => {
    const css = renderUnits();
    const { units, tokens } = schema();
    const sharing = units.filter((u) => u.shares.length);
    expect(sharing.map((u) => `${u.component}.${u.unit}`)).toContain('datagrid.row');
    const block = (selector: string) => css.split(`  ${selector} {\n`)[1]?.split('\n  }')[0] ?? '';
    for (const u of sharing) {
      for (const t of u.shares) {
        const name = `--_${u.component}-${u.unit}--${t}`;
        expect(block(u.selector), `${u.component}.${u.unit}.${t}`).toContain(`    ${name}: `);
        expect(block(u.selector), `${u.component}.${u.unit}.${t}`).toContain(`: var(${name});`);
        for (const s of u.states.filter((s) => tokens.has(`${u.component}.${u.unit}.${s.name}.${t}`))) {
          expect(block(s.selector), `${u.component}.${u.unit}.${s.name}.${t}`).toContain(`    ${name}: `);
          expect(block(s.selector), `${u.component}.${u.unit}.${s.name}.${t}`).not.toContain(`: var(${name});`);
        }
      }
    }
  });

  it('offers an app tokens no language writes: the value the unit gives, or the state it comes from, stands until the app writes one', () => {
    const css = renderUnits();
    const { units, tokens } = schema();
    const block = (selector: string) => css.split(`  ${selector} {\n`)[1]?.split('\n  }')[0] ?? '';
    const face = units.find((u) => u.component === 'button' && u.unit === 'face')!;
    const state = (name: string) => block(face.states.find((s) => s.name === name)!.selector);
    for (const u of units) for (const t of Object.keys(u.offers)) expect(tokens.has(`${u.component}.${u.unit}.${t}`), t).toBe(true);
    // Under the pointer a button keeps its gradient; pressed or switched on it shows the language's fill.
    expect(state('accent-hover')).toContain('--_fill-image: var(--_button-face-accent-hover-fill-image, var(--_button-face-accent-fill-image, none));');
    expect(state('accent-pressed')).toContain('--_fill-image: var(--_button-face-accent-pressed-fill-image, none);');
    // Only a solid button takes it, and a disabled one gives it up.
    for (const name of ['outline', 'ghost']) expect(state(name)).not.toContain('--_fill-image');
    expect(state('disabled')).toContain('--_fill-image: var(--_button-face-disabled-fill-image, none);');
    // The accent button's own shadow stays under its focus ring.
    expect(state('accent-focus')).toContain('box-shadow: var(--_button-face-accent-focus-glow, 0 0 #0000), var(--_button-face-accent-shadow, var(--_button-face-shadow, 0 0 #0000));');
  });

  it("draws a fill's own image under the image of a state", () => {
    const css = renderUnits();
    const { units, tokens } = schema();
    const filled = units.filter((u) => [...tokens.keys()].some((p) => p.startsWith(`${u.component}.${u.unit}.`) && p.endsWith('.fill-image')));
    expect(filled.map((u) => `${u.component}.${u.unit}`)).toEqual(expect.arrayContaining(['button.face', 'tabs.tab', 'window.bar', 'progress.bar']));
    for (const u of filled) {
      const rest = css.split(`  ${u.selector} {\n`)[1]?.split('\n  }')[0] ?? '';
      expect(rest, u.unit).toMatch(/ {4}background-image: (.+, )?var\(--_fill-image\);/);
      expect(rest, u.unit).toContain('    --_fill-image: ');
    }
  });

  it('generated files match the source', async () => {
    expect(read('src/generated/components.css')).toBe(await renderCss());
    expect(read('src/generated/slots.css')).toBe(await renderSlots());
    expect(read('src/generated/places.css')).toBe(await renderPlaces());
    expect(read('src/generated/units.css')).toBe(renderUnits());
    expect(read('src/generated/tokens.ts')).toBe(await render('mx/components-ts'));
    expect(Object.keys(generated).sort()).toEqual([...schema().tokens.keys()].sort());
  });
});

describe('kit CSS', () => {
  const files = kitCss();

  it('finds the base file', () => {
    expect(files).toContain('src/styles/base.css');
  });

  it('every file sits in @layer mx.components', () => {
    for (const file of files) {
      // Registered properties (`@property`) stand before it: they are not layered.
      expect(read(file), file).toMatch(/^(\/\*[\s\S]*?\*\/\s*)?(@property [\w-]+ \{[^}]*\}\s*)*@layer mx\.components \{/);
    }
  });

  // The kit's settings: one switch for every component, set on `:root` or on any element over the parts it changes. They
  // are no look, so no design language writes them, and a component reads them straight.
  const kitSettings = new Set(['--mx-text-select']);

  it("uses only tokens that exist: the design system's or this kit's component tokens", () => {
    const known = new Set<string>([
      ...kitSettings,
      ...Object.values(designTokens).map((t) => t.cssVar),
      ...Object.values(generated as Record<string, { cssVar: string }>).map((t) => t.cssVar),
    ]);
    for (const file of files) {
      for (const [, name] of read(file).matchAll(/var\((--mx-[\w-]+)/g)) {
        expect(known.has(name), `${file} uses ${name}`).toBe(true);
      }
    }
  });

  // A component's look is its own: every value it paints with is one of its component tokens, so a
  // design language can restyle that one component (tokens/languages/<language>/). Only the
  // motion and the stacking order come straight from the design system: they are not a component's look.
  const sharedFamilies = /^--mx-(motion|z)-/;

  it('paints only with slots (the motion, the stacking order and the kit settings aside)', () => {
    for (const file of files) {
      const direct = [...read(file).matchAll(/var\((--mx-[\w-]+)/g)].map((m) => m[1]).filter((name) => !sharedFamilies.test(name) && !kitSettings.has(name));
      expect(direct, `${file} reads tokens instead of its slots`).toEqual([]);
    }
  });

  // A slot is a component's token taken in on the component's root: `--_<component>-<token>`.
  const slots = new Set(
    [...schema().tokens.keys()].filter((path) => schema().selectors.has(path.split('.')[0])).map(slotOf),
  );
  const slotLike = (name: string) => [...schema().selectors.keys()].some((component) => name.startsWith(`--_${component}-`));
  // A unit's slot is there only where a language writes the token; layout may read one with a fallback.
  const unitSlot = (name: string) => schema().units.some((u) => name.startsWith(`--_${u.component}-${u.unit}-`));

  it('reads only slots that exist', () => {
    for (const file of files) {
      for (const [, name] of read(file).matchAll(/var\((--_[\w-]+)/g)) {
        if (slotLike(name) && !unitSlot(name)) expect(slots.has(name), `${file} reads ${name}`).toBe(true);
      }
    }
  });

  it('declares no slot and no private property named like one: slots are only the generated ones', () => {
    for (const file of files) {
      for (const [, name] of read(file).matchAll(/^\s*(--_[\w-]+)\s*:/gm)) expect(slotLike(name), `${file} declares ${name}`).toBe(false);
    }
  });

  it('reaches its own parts only: after `X >`, a :where() holds one step', () => {
    // `X > :where(A > B) > C` asks for an element that is a B in an A and also X's child: never what was meant.
    for (const file of files) expect(read(file).match(/> :where\([^)]*>[^)]*\)/g) ?? [], file).toEqual([]);
  });

  it('writes no lengths by hand where the look is decided (borders, outlines, shadows, corners, spacing, type)', () => {
    const look = /^(border|outline|box-shadow|padding|gap|row-gap|column-gap|font-size|line-height|letter-spacing|text-decoration-thickness|text-underline-offset)/;
    for (const file of files) {
      for (const [, prop, value] of read(file).matchAll(/^\s*([a-z-]+)\s*:\s*([^;{}]+);/gm)) {
        if (!look.test(prop)) continue;
        const bare = value.replace(/var\([^()]*(?:\([^()]*\))*[^()]*\)/g, '');
        const lengths = (bare.match(/(?<![\w-])-?\d*\.?\d+(px|rem|em)\b/g) ?? []).filter((l) => !/^-?0*\.?0+(px|rem|em)$/.test(l));
        expect(lengths, `${file}: ${prop}: ${value}`).toEqual([]);
      }
    }
  });

  it("draws keyboard focus with the component's own focus tokens", () => {
    for (const file of files) {
      for (const [, selector, body] of read(file).matchAll(/([^{}]*:focus-visible[^{}]*)\{([^{}]*)\}/g)) {
        for (const [, prop, value] of body.matchAll(/^\s*(outline[a-z-]*|box-shadow)\s*:\s*([^;]+);/gm)) {
          // Slots of the component's focus ring; a private property is a shadow the part keeps under the ring.
          for (const [, name] of value.matchAll(/var\((--_[\w-]+)/g)) {
            if (slotLike(name)) expect(/-focus-(width|offset|color|halo)$/.test(name), `${file} ${selector.trim()} ${prop} uses ${name}`).toBe(true);
          }
        }
      }
    }
  });

  it('a design language is its token files only: no stylesheet of its own', () => {
    expect(existsSync(join(root, 'src/styles/identity'))).toBe(false);
  });

  it('the shipped stylesheet imports the design system first, then only this kit', () => {
    const index = read('src/styles/index.css');
    const imports = [...index.matchAll(/^@import '([^']+)';$/gm)].map((m) => m[1]);
    expect(imports[0]).toBe('@motifx-community/design-system/styles.css');
    for (const spec of imports.slice(1)) expect(spec.startsWith('.'), spec).toBe(true);
    expect(imports).toContain('../generated/slots.css');
    // The units' paint after every component (their CSS only places the units), then the places, and last what a
    // `flush` control gives up of that paint.
    expect(imports.slice(-3)).toEqual(['../generated/units.css', '../generated/places.css', './flush.css']);
    // Nothing but imports: a rule between them would break postcss-import in the app's bundler.
    const statements = index
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .trim()
      .split('\n')
      .filter((l) => l.trim());
    expect(statements.every((l) => l.startsWith('@import '))).toBe(true);
  });
});
