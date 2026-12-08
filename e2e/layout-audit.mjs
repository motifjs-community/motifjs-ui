// Measures how the kit's parts are placed on every docs page, in every design language, theme and density, and at a
// narrow width and right to left: controls in a row off one line, labels off their line, text not starting at one
// place in boxes under each other, uneven gaps, frames whose inner space is uneven, text and icons off the middle of
// their box, a part that differs from page to page, frames between pixels, overlaps and overflow, outer margins.
// Writes the findings (findings.json) and a report (index.html) with a marked picture of each kind of finding.
// Run `npm run docs:build` first (or point BASE at a running docs site). Needs a local Chrome.
//
//   node e2e/layout-audit.mjs <out-dir> [/page …]
//   node e2e/layout-audit.mjs <out-dir> --report     (the report again from <out-dir>/findings.json)
//
// Env (all optional):
//   BASE         a running docs site (default: a preview of apps/docs/dist)
//   CHROME_PATH  path to chrome.exe (default: standard Windows install)
//   PW_CORE      path to playwright-core (default: resolved from node_modules)
//   PORT         preview port (default 4513)
//   RUNS         only the runs whose name holds one of these words, comma separated ("tactile light comfortable")
//   JOBS         runs measured at once (default 6)
//   TOL          the distance in pixels that still counts as the same line (default 0.5)
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const chromePath = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const pwPath = process.env.PW_CORE ?? 'playwright-core';
const port = Number(process.env.PORT ?? 4513);
const JOBS = Number(process.env.JOBS ?? 6);
const TOL = Number(process.env.TOL ?? 0.5);
const PICTURES = 400;

const args = process.argv.slice(2);
const out = args[0];
if (!out) {
  console.error('usage: node e2e/layout-audit.mjs <out-dir> [/page …] | --report');
  process.exit(2);
}
const reportOnly = args.includes('--report');
const only = args.slice(1).filter((a) => a.startsWith('/'));
const PAGES = only.length
  ? only
  : [...readFileSync(join(root, 'apps/docs/app/pages.ts'), 'utf8').matchAll(/path: '\/([^']*)'/g)].map((m) => `/${m[1]}`);

// Every design language in every theme it ships, in both densities; then the default look at a phone's width and
// right to left. The first run is the default look: a finding's picture comes from it when it shows there.
const ds = dirname(require.resolve('@motifx-community/design-system/package.json'));
const tokens = await import(pathToFileURL(join(ds, 'dist/js/generated/tokens.js')).href);
const { designLanguageThemes, defaultDesignLanguage, densities, defaultDensity } = tokens;
const looks = Object.entries(designLanguageThemes).flatMap(([language, { themes, defaultTheme }]) =>
  [defaultTheme, ...themes.filter((t) => t !== defaultTheme)].map((theme) => ({ language, theme })),
);
looks.sort((a, b) => (a.language === defaultDesignLanguage ? -1 : 0) - (b.language === defaultDesignLanguage ? -1 : 0));
const ALL_RUNS = [
  ...looks.flatMap(({ language, theme }) =>
    [defaultDensity, ...densities.filter((d) => d !== defaultDensity)].map((density) => ({ language, theme, density, width: 1280, dir: 'ltr' })),
  ),
  { language: defaultDesignLanguage, theme: designLanguageThemes[defaultDesignLanguage].defaultTheme, density: defaultDensity, width: 390, dir: 'ltr' },
  { language: defaultDesignLanguage, theme: designLanguageThemes[defaultDesignLanguage].defaultTheme, density: defaultDensity, width: 1280, dir: 'rtl' },
].map((r) => ({ ...r, name: `${r.language} ${r.theme} ${r.density} ${r.width}${r.dir === 'rtl' ? ' rtl' : ''}` }));
const filters = (process.env.RUNS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
const RUNS = filters.length ? ALL_RUNS.filter((r) => filters.some((f) => f.split(/\s+/).every((w) => r.name.split(' ').includes(w)))) : ALL_RUNS;

/**
 * In the page: every finding of the rules, and the sizes of the single-line parts (to compare a part across pages).
 * Self-contained: it runs in the browser.
 */
function audit({ tol }) {
  const findings = [];
  const census = {};
  // Where a filled field stands its label over its value in its box, every one of them, in line or not: the measure
  // they share in one look is the design language's own.
  const filled = [];
  const exceptions = { 'veriyle boyutlanan': new Set(), 'kenara yaslı': new Set(), 'ölçekli tuval': new Set(), 'içerik kabı': new Set(), 'kabul edilen boşluk': new Set(), 'yerleşimin aralığı': new Set(), 'alt kenarda buluşan': new Set(), 'tasarım dilinin ölçüsü': new Set() };
  // Outer margins kept on purpose, as decided: the wider gap that sets a grid pager's page sizes apart from its steps.
  const KEPT_MARGINS = '.mx-data-grid__page-sizes, .mx-data-grid__page-size-list';
  const styles = new Map();
  const st = (el) => {
    let s = styles.get(el);
    if (!s) styles.set(el, (s = getComputedStyle(el)));
    return s;
  };
  const px = (v) => parseFloat(v) || 0;
  const r1 = (v) => Math.round(v * 10) / 10;
  const main = document.querySelector('.docs-main');

  // The design system's scale and control sizes, read through a probe so any unit resolves to pixels.
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none';
  document.body.append(probe);
  const resolve = (value) => {
    probe.style.paddingLeft = value;
    return px(getComputedStyle(probe).paddingLeft);
  };
  const scale = new Set([0]);
  for (const n of [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16]) scale.add(r1(resolve(`var(--mx-space-${n})`)));
  const heights = ['sm', 'md', 'lg'].map((s) => resolve(`var(--mx-control-height-${s})`));
  for (const s of ['sm', 'md', 'lg']) scale.add(r1(resolve(`var(--mx-control-padding-${s})`)));
  scale.add(r1(resolve('var(--mx-control-gap)')));
  probe.remove();
  const lineMax = Math.max(...heights) + 1;

  const rectOf = (el) => el.getBoundingClientRect();
  const sx = scrollX;
  const sy = scrollY;
  const box = (r) => ({ x: r1(r.left + sx), y: r1(r.top + sy), w: r1(r.width), h: r1(r.height) });
  const mid = (r) => r.top + r.height / 2;
  const cen = (r) => r.left + r.width / 2;
  const shown = (el, r = rectOf(el)) => {
    if (r.width < 0.5 || r.height < 0.5) return false;
    const s = st(el);
    return s.visibility !== 'hidden' && px(s.opacity) > 0.01;
  };
  // The element that draws a node's text: its nearest ancestor with a box of its own (one laid out as its children has none).
  const boxed = (el) => {
    let e = el;
    while (e && st(e).display === 'contents') e = e.parentElement;
    return e;
  };
  // Text kept for screen readers only: a box of a pixel, or clipped away.
  const readerOnly = (el) => {
    for (let e = el, i = 0; e && i < 3; e = e.parentElement) {
      const s = st(e);
      // An element laid out as its children has no box of its own.
      if (s.display === 'contents') continue;
      const r = rectOf(e);
      if (r.width <= 1.5 || r.height <= 1.5 || s.clipPath !== 'none' || (s.clip && s.clip !== 'auto')) return true;
      i++;
    }
    return false;
  };
  // How much an element is drawn larger or smaller than its size (a zoomed canvas): its ancestors' scales together.
  const scales = new Map();
  const scaleOf = (el) => {
    if (!el || el === document.documentElement) return 1;
    let v = scales.get(el);
    if (v === undefined) {
      const s = st(el);
      const m = /matrix\(([^)]+)\)/.exec(s.transform);
      const own = m ? Math.hypot(...m[1].split(',').slice(0, 2).map(Number)) : 1;
      v = scaleOf(el.parentElement) * own * (parseFloat(s.zoom) || 1) * (s.scale && s.scale !== 'none' ? parseFloat(s.scale) : 1);
      scales.set(el, v);
    }
    return v;
  };
  const inFlow = (el) => {
    const p = st(el).position;
    return p !== 'absolute' && p !== 'fixed';
  };
  const alpha = (color) => {
    const m = /rgba?\(([^)]+)\)/.exec(color);
    if (!m) return color === 'transparent' ? 0 : 1;
    const parts = m[1].split(/[ ,/]+/).filter(Boolean);
    return parts.length > 3 ? parseFloat(parts[3]) : 1;
  };
  const isKit = (el) => [...el.classList].some((c) => c.startsWith('mx-'));
  const blockOf = (el) => {
    const blocks = [...el.classList].filter((c) => c.startsWith('mx-') && !c.includes('__') && c !== 'mx-field' && c !== 'mx-access-key');
    return blocks.length ? blocks[blocks.length - 1] : null;
  };
  /** A kit element's name: its component and its part ("switch › field__box"); another element by its own classes. */
  const nameOf = (el) => {
    if (!el) return '?';
    const part = [...el.classList].find((c) => c.startsWith('mx-') && c.includes('__'));
    let comp = null;
    for (let e = el; e && !comp; e = e.parentElement) comp = blockOf(e) ?? (e.classList.contains('mx-field') && e !== el ? 'mx-field' : null);
    if (comp || part) {
      const c = comp ? comp.slice(3) : '';
      const p = part ? part.slice(3) : '';
      return p && c && !p.startsWith(`${c}__`) ? `${c} › ${p}` : p || c;
    }
    const own = [...el.classList].filter((c) => !c.startsWith('mx-')).slice(0, 2).join('.');
    return own ? `${el.tagName.toLowerCase()}.${own}` : el.tagName.toLowerCase();
  };
  /** The root of the component an element belongs to, for its size and variant. */
  const rootOf = (el) => {
    for (let e = el; e; e = e.parentElement) if (blockOf(e) || e.classList.contains('mx-field')) return e;
    return null;
  };
  const variantOf = (el) => {
    const r = rootOf(el);
    if (!r) return '';
    return ['data-size', 'data-variant', 'data-label-mode']
      .map((a) => (r.hasAttribute(a) ? `${a.slice(5)}=${r.getAttribute(a) || 'on'}` : ''))
      .filter(Boolean)
      .join(' ');
  };
  /** Who lays an element out: the kit, an example's own markup, or the docs site around it. */
  const scopeOf = (el) => {
    if (isKit(el)) return 'kit';
    if (el.matches('.docs-example__stage')) return 'example';
    if (!main || !main.contains(el) || [...el.classList].some((c) => c.startsWith('docs-')) || !el.closest('.docs-example__stage, [class*="showcase"]')) return 'site';
    return 'example';
  };
  const pathOf = (el) => {
    const parts = [];
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      let i = 1;
      for (let s = e.previousElementSibling; s; s = s.previousElementSibling) i++;
      parts.unshift(`${e.tagName.toLowerCase()}:nth-child(${i})`);
    }
    return `body > ${parts.join(' > ')}`;
  };
  // A finding keeps where its element stood, to place its marks again on the page later.
  const add = (f) => {
    const at = f.path ? document.querySelector(f.path) : null;
    if (at) f.at = box(R(at));
    findings.push(f);
  };

  const all = [...document.body.querySelectorAll('*')].filter((el) => !(el instanceof SVGElement && !(el instanceof SVGSVGElement)) && !['SCRIPT', 'STYLE', 'TEMPLATE', 'LINK', 'META'].includes(el.tagName));
  const rects = new Map();
  const R = (el) => {
    let r = rects.get(el);
    if (!r) rects.set(el, (r = rectOf(el)));
    return r;
  };
  const visible = all.filter((el) => shown(el, R(el)));

  const childrenOf = (el) => {
    const out = [];
    for (const c of el.children) {
      if (c instanceof SVGElement && !(c instanceof SVGSVGElement)) continue;
      if (st(c).display === 'contents') out.push(...childrenOf(c));
      else if (st(c).display !== 'none') out.push(c);
    }
    return out;
  };

  // Frames: a border, a fill unlike what is behind it, or a shadow.
  const fillOf = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const c = st(e).backgroundColor;
      if (alpha(c) > 0.05) return c;
    }
    return 'rgb(255, 255, 255)';
  };
  const borderOf = (el) => {
    const s = st(el);
    return ['Top', 'Right', 'Bottom', 'Left'].map((side) => (s[`border${side}Style`] !== 'none' && alpha(s[`border${side}Color`]) > 0.05 ? px(s[`border${side}Width`]) : 0));
  };
  const framed = (el) => {
    const s = st(el);
    if (borderOf(el).some((w) => w >= 0.5)) return true;
    if (s.boxShadow !== 'none') return true;
    if (alpha(s.backgroundColor) > 0.05 && (!el.parentElement || s.backgroundColor !== fillOf(el.parentElement))) return true;
    return s.backgroundImage !== 'none' && !s.backgroundImage.startsWith('url(');
  };

  // A control's line: the box of an editor or a button's face. A control of faces side by side on one line (a split
  // button) is one line.
  const ANCHOR = '.mx-field__box, .mx-button__face';
  const anchorOf = (item) => {
    if (item.matches(ANCHOR)) return { el: item, rect: R(item) };
    const found = [...item.querySelectorAll(ANCHOR)].filter((a) => shown(a, R(a)));
    const top = found.filter((a) => !found.some((b) => b !== a && b.contains(a)));
    if (top.length === 1) return { el: top[0], rect: R(top[0]) };
    if (top.length > 1 && top.every((a) => Math.abs(mid(R(a)) - mid(R(top[0]))) <= tol && Math.abs(R(a).height - R(top[0]).height) <= tol)) {
      const xs = top.map((a) => R(a));
      const byLeft = [...xs].sort((a, b) => a.left - b.left);
      if (byLeft.every((a, i) => i === 0 || a.left - byLeft[i - 1].right <= 8)) {
        const left = Math.min(...xs.map((a) => a.left));
        const right = Math.max(...xs.map((a) => a.right));
        return { el: top[0], rect: new DOMRect(left, xs[0].top, right - left, xs[0].height) };
      }
    }
    return null;
  };
  // Parts of one line that hold text, icons or marks in their middle.
  const ROWS =
    '.mx-accordion__header, .mx-button-group__item, .mx-calendar__cell, .mx-chip, .mx-badge, .mx-avatar, .mx-breadcrumb__link, .mx-data-grid__cell, .mx-data-grid__header-cell, .mx-data-grid__chip, .mx-data-grid__page, .mx-data-grid__page-step, .mx-list__item, .mx-list__header, .mx-menubar__item, .mx-menu__item, .mx-otp-input__cell, .mx-pagination__page, .mx-pagination__step, .mx-pivot-grid__cell, .mx-pivot-grid__header, .mx-radio-group__item, .mx-ribbon-menu__tab, .mx-scheduler__step, .mx-tabdocs__tab, .mx-tabs__tab, .mx-tag-box__tag, .mx-tree-view__row, .mx-sortable__item, .mx-field__button, .mx-number-box__step, .mx-tag-box__arrow, .mx-tag-box__clear';
  const hosts = new Map();
  const isHost = (el) => {
    let h = hosts.get(el);
    if (h === undefined) {
      const r = R(el);
      h = isKit(el) && !el.matches('.mx-glyph') && r.height >= 12 && r.height <= lineMax * 1.5 && (el.matches(ANCHOR) || el.matches(ROWS) || framed(el));
      hosts.set(el, h);
    }
    return h;
  };
  const isBoundary = (el) => (blockOf(el) && blockOf(el) !== 'mx-glyph') || el.classList.contains('mx-field');
  /** The part or component a node belongs to: the nearest single-line part or component root above it. */
  const ownerOf = (node) => {
    for (let e = node.parentElement; e && e !== document.body; e = e.parentElement) if (isHost(e) || isBoundary(e)) return e;
    return null;
  };
  // Where a rule that sets one of `props` on an element comes from: the kit's layer, the design system's, or the page's.
  const styleRules = [];
  const flatten = (rules, layer) => {
    for (const rule of rules) {
      if (rule instanceof CSSStyleRule) {
        styleRules.push({ rule, layer });
        if (rule.cssRules?.length) flatten(rule.cssRules, layer);
      } else if (rule.cssRules) flatten(rule.cssRules, rule instanceof CSSLayerBlockRule ? (layer ? `${layer}.` : '') + rule.name : layer);
    }
  };
  for (const sheet of document.styleSheets) {
    try {
      flatten(sheet.cssRules, '');
    } catch {}
  }
  const originOf = (el, props) => {
    const found = [];
    if (props.some((p) => el.style.getPropertyValue(p))) found.push('style=""');
    for (const { rule, layer } of styleRules) {
      if (!props.some((p) => rule.style.getPropertyValue(p))) continue;
      try {
        if (el.matches(rule.selectorText)) found.push(`${layer ? `@layer ${layer} ` : ''}${rule.selectorText}`);
      } catch {}
    }
    return found;
  };
  const scopeOfRule = (origins, el) => {
    if (origins.some((o) => o.startsWith('@layer mx.components'))) return 'kit';
    if (origins.some((o) => o.startsWith('@layer mx.'))) return 'kit';
    return scopeOf(el.parentElement ?? el) === 'kit' ? (el.closest('.docs-example__stage') ? 'example' : 'site') : scopeOf(el.parentElement ?? el);
  };
  const MARGINS = ['margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'margin-block', 'margin-block-start', 'margin-block-end', 'margin-inline', 'margin-inline-start', 'margin-inline-end'];
  /** The first line of text an element holds, by its glyphs' box. */
  // The boxes of a text node's lines. Text trimmed to its capitals (text-box-trim, an avatar's initials) is centred
  // by its trimmed box, which its element's box is.
  const textRects = (n) => {
    const p = n.parentElement;
    const range = document.createRange();
    range.selectNodeContents(n);
    const rs = [...range.getClientRects()].filter((r) => r.width > 0.5 && r.height > 0.5);
    const trim = st(p).textBoxTrim;
    if (rs.length && trim && trim !== 'none' && new Set(rs.map((r) => Math.round(r.top))).size === 1) return [R(p)];
    return rs;
  };
  const textLine = (el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent.trim()) continue;
      const p = boxed(n.parentElement);
      if (!p || !shown(p, R(p)) || readerOnly(p)) continue;
      const rs = textRects(n);
      if (rs.length) return { rect: rs[0], lines: new Set(rs.map((r) => Math.round(r.top))).size, node: p };
    }
    return null;
  };
  // A text input's line: the font's text box, in the middle of the input's content box, as the browser draws it. An
  // empty input with no placeholder shows nothing; neither does one a resting label covers.
  const fontBox = new Map();
  const fontHeight = (font) => {
    let h = fontBox.get(font);
    if (h === undefined) {
      const span = document.createElement('span');
      span.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:${font}`;
      span.textContent = 'Hg';
      document.body.append(span);
      const range = document.createRange();
      range.selectNodeContents(span);
      h = range.getClientRects()[0]?.height ?? 0;
      span.remove();
      fontBox.set(font, h);
    }
    return h;
  };
  const inputLine = (g) => {
    if (!g.value && !g.placeholder) return null;
    const gr = R(g);
    const label = g.closest('.mx-field')?.querySelector(':scope > .mx-field__label');
    if (!g.value && label && shown(label, R(label)) && R(label).top <= gr.top + 0.5 && R(label).bottom >= gr.bottom - 0.5) return null;
    const s = st(g);
    // A value drawn clear is drawn by a layer over the input (an editor's coloured text): the layer is its line.
    if (g.value && alpha(s.webkitTextFillColor || s.color) <= 0.05) return null;
    const top = gr.top + px(s.borderTopWidth) + px(s.paddingTop);
    const bottom = gr.bottom - px(s.borderBottomWidth) - px(s.paddingBottom);
    const h = Math.min(fontHeight(s.font), bottom - top);
    return new DOMRect(gr.left, (top + bottom) / 2 - h / 2, gr.width, h);
  };
  /** The value that most of a list shares, else the first one's. */
  const refIndex = (values) => {
    const counts = new Map();
    values.forEach((v) => counts.set(Math.round(v * 4) / 4, (counts.get(Math.round(v * 4) / 4) ?? 0) + 1));
    const best = [...counts.entries()].sort((a, b) => b[1] - a[1]);
    if (best.length > 1 && best[0][1] === best[1][1]) return 0;
    const v = best[0][0];
    return values.findIndex((x) => Math.round(x * 4) / 4 === v);
  };
  /** Items that stand side by side: each beside every other one of its line (a tall item beside a column of small
   *  ones does not join the column's rows into one line). */
  const linesOf = (items) => {
    const sorted = [...items].sort((a, b) => a.rect.top - b.rect.top);
    const lines = [];
    for (const it of sorted) {
      const line = lines.find((l) => l.every((o) => it.rect.top < o.rect.bottom - 1 && o.rect.top < it.rect.bottom - 1 && (it.rect.right <= o.rect.left + 1 || o.rect.right <= it.rect.left + 1)));
      if (line) line.push(it);
      else lines.push([it]);
    }
    return lines.filter((l) => l.length > 1);
  };

  for (const el of visible) {
    const s = st(el);
    const display = s.display;
    const flexRow = (display === 'flex' || display === 'inline-flex') && s.flexDirection.startsWith('row');
    const grid = display === 'grid' || display === 'inline-grid';
    const kids = childrenOf(el).filter((c) => inFlow(c) && shown(c, R(c)));

    // A. A row: its controls on one middle line, a taller box on the top line, its labels on one line, its text on
    //    the controls' middle line.
    if ((flexRow || grid) && kids.length > 1) {
      const items = kids.map((c) => {
        // An item is a control when it is little more than its control (a label over it, a line under it): a column
        // that happens to hold one button somewhere is not.
        let an = anchorOf(c);
        if (an && R(c).height - an.rect.height > lineMax * 2) an = null;
        const anchor = an?.el ?? null;
        const field = anchor?.closest('.mx-field');
        let label = field?.querySelector(':scope > .mx-field__label');
        if (label && (!shown(label, R(label)) || R(label).bottom > an.rect.top + 0.5 || !c.contains(label))) label = null;
        const text = anchor ? null : textLine(c);
        return { el: c, rect: R(c), anchor, ar: an ? an.rect : null, label, text: text && text.lines === 1 && R(c).height <= lineMax * 1.5 ? text : null };
      });
      // A stack on the controls' line that cannot share lines (it wraps onto more of them, or runs from the end) meets
      // its children's bottom edges, as documented: there the boxes' bottoms are measured, not their middles.
      const bottoms = el.matches(".mx-stack[data-align='control']:not([data-line])");
      if (bottoms) exceptions['alt kenarda buluşan'].add(nameOf(el));
      const at = (r) => (bottoms ? r.bottom : mid(r));
      for (const line of linesOf(items)) {
        const scope = scopeOf(el);
        const container = nameOf(el);
        const singles = line.filter((i) => i.anchor && i.ar.height <= lineMax);
        let ref = null;
        if (singles.length > 1) {
          ref = singles[refIndex(singles.map((i) => at(i.ar)))];
          for (const i of singles) {
            if (i === ref) continue;
            const d = at(i.ar) - at(ref.ar);
            if (Math.abs(d) > tol) {
              add({ rule: 'A1', sev: 'kesin', scope, sig: `A1|${scope}|${container}|${nameOf(i.anchor)}|${nameOf(ref.anchor)}`, v: r1(d), a: nameOf(i.anchor), b: nameOf(ref.anchor), c: container, path: pathOf(i.anchor), refPath: pathOf(ref.anchor), boxes: [{ ...box(i.ar), role: 'bad' }, { ...box(ref.ar), role: 'ref' }] });
            }
          }
        } else if (singles.length === 1) ref = singles[0];
        const tall = line.filter((i) => i.anchor && i.ar.height > lineMax);
        // A stack that shares the controls' line sets every box on its middle line, the tall ones too, as documented.
        const middles = el.matches(".mx-stack[data-align='control'][data-line]");
        if (ref && ref.anchor.matches('.mx-field__box')) {
          for (const i of tall) {
            if (!i.anchor.matches('.mx-field__box')) continue;
            const d = bottoms ? i.ar.bottom - ref.ar.bottom : middles ? mid(i.ar) - mid(ref.ar) : i.ar.top - ref.ar.top;
            if (Math.abs(d) > tol) add({ rule: 'A2', sev: 'kesin', scope, sig: `A2|${scope}|${container}|${nameOf(i.anchor)}|${nameOf(ref.anchor)}`, v: r1(d), a: nameOf(i.anchor), b: nameOf(ref.anchor), c: container, path: pathOf(i.anchor), refPath: pathOf(ref.anchor), boxes: [{ ...box(i.ar), role: 'bad' }, { ...box(ref.ar), role: 'ref' }] });
          }
        }
        const labelled = line.filter((i) => i.label);
        if (labelled.length > 1) {
          const lr = labelled[refIndex(labelled.map((i) => R(i.label).top))];
          for (const i of labelled) {
            if (i === lr) continue;
            const d = R(i.label).top - R(lr.label).top;
            if (Math.abs(d) > tol) add({ rule: 'A3', sev: 'kesin', scope, sig: `A3|${scope}|${container}|${nameOf(i.anchor)}|${nameOf(lr.anchor)}`, v: r1(d), a: nameOf(i.anchor), b: nameOf(lr.anchor), c: container, path: pathOf(i.label), refPath: pathOf(lr.label), boxes: [{ ...box(R(i.label)), role: 'bad' }, { ...box(R(lr.label)), role: 'ref' }] });
          }
        }
        if (ref) {
          for (const i of line) {
            if (!i.text) continue;
            const d = mid(i.text.rect) - mid(ref.ar);
            if (Math.abs(d) > tol) add({ rule: 'A4', sev: 'olası', scope, sig: `A4|${scope}|${container}|${nameOf(i.text.node)}|${nameOf(ref.anchor)}`, v: r1(d), a: nameOf(i.text.node), b: nameOf(ref.anchor), c: container, path: pathOf(i.text.node), refPath: pathOf(ref.anchor), boxes: [{ ...box(i.text.rect), role: 'bad' }, { ...box(ref.ar), role: 'ref' }] });
          }
        }
      }
    }

    // C. A stack or a row of components: equal gaps between them.
    if (kids.length > 2 && !grid) {
      const own = blockOf(el);
      const holdsComponent = (c) => (blockOf(c) && blockOf(c) !== own) || [...c.querySelectorAll('[class*="mx-"]')].some((d) => blockOf(d) && blockOf(d) !== own && d.closest('[class]') && !d.matches('.mx-glyph'));
      const parts = kids.filter((c) => R(c).width > 0.5 && R(c).height > 0.5);
      if (parts.length > 2 && parts.every(holdsComponent)) {
        const byTop = [...parts].sort((a, b) => R(a).top - R(b).top);
        const vertical = byTop.every((c, i) => i === 0 || R(c).top >= R(byTop[i - 1]).bottom - 0.5);
        const horizontal = !vertical && parts.every((a) => parts.every((b) => a === b || (R(a).top < R(b).bottom - 1 && R(b).top < R(a).bottom - 1)));
        let gaps = null;
        let order = null;
        if (vertical) {
          order = byTop;
          gaps = order.slice(1).map((c, i) => R(c).top - R(order[i]).bottom);
        } else if (horizontal) {
          order = [...parts].sort((a, b) => R(a).left - R(b).left);
          gaps = order.slice(1).map((c, i) => R(c).left - R(order[i]).right);
        }
        // A gap the layout stretches on purpose (space between, an auto margin pushing a group to the end) is not a
        // spacing step.
        const spread = /space-(between|around|evenly)/.test(s.justifyContent) || /space-(between|around|evenly)/.test(s.alignContent);
        const autoSide = (c, side) => c.computedStyleMap?.().get(`margin-${side}`)?.toString() === 'auto';
        const elastic = order ? order.slice(1).map((c, i) => spread || (vertical ? autoSide(c, 'top') || autoSide(order[i], 'bottom') : autoSide(c, 'left') || autoSide(c, 'right') || autoSide(order[i], 'right') || autoSide(order[i], 'left'))) : [];
        const fixed = gaps ? gaps.filter((_, i) => !elastic[i]) : [];
        // One wider gap among equal ones splits the row into two groups on purpose.
        const small = fixed.length ? Math.min(...fixed) : 0;
        const wide = fixed.filter((g) => g - small > tol);
        const grouped = wide.length === 1 && fixed.length - 1 >= 2;
        if (gaps && fixed.length > 1 && !grouped && gaps.every((g) => g > -0.5) && Math.max(...fixed) - Math.min(...fixed) > tol) {
          const scope = scopeOf(el);
          const bands = order.slice(1).map((c, i) => {
            const a = R(order[i]);
            const b = R(c);
            return vertical
              ? { x: r1(Math.min(a.left, b.left) + sx), y: r1(a.bottom + sy), w: r1(Math.max(a.right, b.right) - Math.min(a.left, b.left)), h: r1(Math.max(b.top - a.bottom, 1)), role: 'gap', label: `${r1(gaps[i])}` }
              : { x: r1(a.right + sx), y: r1(Math.min(a.top, b.top) + sy), w: r1(Math.max(b.left - a.right, 1)), h: r1(Math.max(a.bottom, b.bottom) - Math.min(a.top, b.top)), role: 'gap', label: `${r1(gaps[i])}` };
          });
          add({ rule: 'C', sev: 'olası', scope, sig: `C|${scope}|${nameOf(el)}|${vertical ? 'v' : 'h'}`, v: r1(Math.max(...fixed) - Math.min(...fixed)), gaps: gaps.map((g, i) => (elastic[i] ? `(${r1(g)})` : r1(g))), c: nameOf(el), a: vertical ? 'dikey' : 'yatay', path: pathOf(el), boxes: [{ ...box(R(el)), role: 'area' }, ...bands] });
        }
      }
    }

    if (!isKit(el)) continue;
    const r = R(el);
    const name = nameOf(el);
    const scope = 'kit';
    const isFramed = framed(el);
    const b = borderOf(el);

    // D1. A single-line part: its text, icons, marks and the parts it holds on its middle line, the middle of the
    //     space inside its frame (and an icon alone in a button on its middle across too). Text on two lines (a title
    //     and a line under it) counts as one block.
    // A part sized by its data (an appointment as long as its time) and a part that puts its content on an edge on
    // purpose (a group header over its items) are not centred.
    // A frame that does not centre what it holds (a panel, a group box, a tile: block flow from the top) is a
    // container, not a single-line part. On a zoomed canvas sizes are scaled and not measured.
    const s1 = st(el);
    const dataSized = !!(el.style.blockSize || el.style.height);
    // The browser gives `flex-end` back as `flow-end`.
    const edgeAligned = /^(flex-|flow-)?end$/.test(s1.alignItems) && /flex|grid/.test(s1.display);
    const centres = /inline/.test(s1.display) || s1.display === 'table-cell' || (/flex/.test(s1.display) && (s1.flexDirection.startsWith('row') ? /center/.test(s1.alignItems) : /center/.test(s1.justifyContent))) || (/grid/.test(s1.display) && /center/.test(`${s1.alignItems} ${s1.alignContent}`));
    const holder = !el.matches(ANCHOR) && !el.matches(ROWS) && !centres;
    const scaled = Math.abs(scaleOf(el) - 1) > 0.01;
    const skip = dataSized ? 'veriyle boyutlanan' : edgeAligned ? 'kenara yaslı' : scaled ? 'ölçekli tuval' : holder ? 'içerik kabı' : null;
    if (isHost(el) && skip) exceptions[skip].add(name);
    if (isHost(el) && !skip) {
      const atoms = [];
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const tp = n.parentElement && boxed(n.parentElement);
        if (!n.textContent.trim() || !tp || !shown(tp, R(tp)) || readerOnly(tp)) continue;
        const owner = isHost(n.parentElement) || isBoundary(n.parentElement) ? n.parentElement : ownerOf(n.parentElement);
        if (owner !== el) continue;
        const rs = textRects(n);
        if (rs.length && new Set(rs.map((x) => Math.round(x.top))).size === 1) atoms.push({ kind: 'metin', node: tp, rect: rs[0] });
      }
      for (const g of el.querySelectorAll('.mx-glyph, svg, img, input[type="checkbox"], input[type="radio"], input[role="switch"], input:not([type]), input[type="text"], input[type="search"], input[type="number"], input[type="email"], input[type="tel"], input[type="url"], input[type="password"], textarea')) {
        if (g.parentElement?.closest('svg') || !shown(g, R(g)) || !inFlow(g) || ownerOf(g) !== el) continue;
        // A text area of one line is a line of text as an input is; one of several lines is measured by its first line.
        if (g.matches('textarea') && R(g).height - px(st(g).paddingTop) - px(st(g).paddingBottom) > 1.5 * (px(st(g).lineHeight) || 1.2 * px(st(g).fontSize))) continue;
        const kind = g.matches('input[type="checkbox"], input[type="radio"], input[role="switch"]') ? 'işaret' : g.matches('input, textarea') ? 'yazı alanı' : 'ikon';
        // An icon is its slot: a glyph and a mark under it (a text colour's bar) make one icon.
        const slot = kind === 'ikon' ? g.parentElement?.closest('[class*="__icon"]') : null;
        const node = slot && slot !== el && el.contains(slot) && shown(slot, R(slot)) ? slot : g;
        const rect = kind === 'yazı alanı' ? inputLine(g) : R(node);
        if (rect) atoms.push({ kind, node, rect });
      }
      for (const n of el.querySelectorAll('[class*="mx-"]')) {
        if (n === el || !shown(n, R(n)) || !inFlow(n) || ownerOf(n) !== el || !(isHost(n) || isBoundary(n))) continue;
        if (n.matches('.mx-glyph')) continue;
        const an = isHost(n) ? { rect: R(n) } : anchorOf(n);
        if (!an) continue;
        // An inline part is a piece of a line of text (a word marked in an editor): its text stands on the line, and a
        // border under or over it is a mark outside the line.
        const sn = st(n);
        if (sn.display === 'inline') {
          const top = parseFloat(sn.borderTopWidth) + parseFloat(sn.paddingTop);
          const bottom = parseFloat(sn.borderBottomWidth) + parseFloat(sn.paddingBottom);
          atoms.push({ kind: 'metin', node: n, rect: new DOMRect(an.rect.left, an.rect.top + top, an.rect.width, an.rect.height - top - bottom) });
        } else atoms.push({ kind: nameOf(n), node: n, rect: an.rect });
      }
      // A label drawn inside an editor's box (a filled field's) is part of what the box holds.
      if (el.matches('.mx-field__box')) {
        const label = el.closest('.mx-field')?.querySelector(':scope > .mx-field__label');
        const line = label && shown(label, R(label)) ? textLine(label) : null;
        if (line && line.rect.top >= r.top - 0.5 && line.rect.bottom <= r.bottom + 0.5) atoms.push({ kind: 'metin', node: label, rect: line.rect });
      }
      // One atom per element (a radio's input is a mark and a part too).
      const seen = new Set();
      const unique = atoms.filter((a) => (a.kind === 'metin' ? true : !seen.has(a.node) && seen.add(a.node)));
      const union = (list) => {
        const top = Math.min(...list.map((a) => a.rect.top));
        const bottom = Math.max(...list.map((a) => a.rect.bottom));
        const left = Math.min(...list.map((a) => a.rect.left));
        const right = Math.max(...list.map((a) => a.rect.right));
        return new DOMRect(left, top, right - left, bottom - top);
      };
      // Under each other: text boxes of lines set tight may overlap a little (less than a third of the smaller one).
      const disjoint = (a, c) => Math.min(a.rect.bottom, c.rect.bottom) - Math.max(a.rect.top, c.rect.top) <= Math.max(0.5, Math.min(a.rect.height, c.rect.height) / 3);
      const texts = unique.filter((a) => a.kind === 'metin');
      const firstLine = texts.length ? texts.reduce((a, c) => (c.rect.top < a.rect.top ? c : a)) : null;
      const stackedText = texts.some((a) => texts.some((c) => a !== c && disjoint(a, c)));
      // Lines of two sizes (a filled field's label over its value) are placed by the design language's own measures.
      const lettered = unique.filter((a) => a.kind === 'metin' || a.kind === 'yazı alanı');
      // A label moved up over a value that is not text (a tag box's tags) is a label over its value too. The value is
      // the parts under the label, not its icons and marks; a field whose value is text has it among the lines.
      const control = el.matches('.mx-field__box') ? el.querySelector('.mx-field__control, input, textarea') : null;
      const raised = control && lettered.length === 1 && lettered[0].node.matches?.('.mx-field__label') && px(st(lettered[0].node).fontSize) < px(st(control).fontSize) ? lettered[0] : null;
      const valuePart = (a) => a !== raised && !['metin', 'yazı alanı', 'ikon', 'işaret'].includes(a.kind) && a.rect.top >= raised.rect.bottom - 0.5;
      const overParts = !!raised && unique.some(valuePart);
      const mixed = overParts || (lettered.some((a) => lettered.some((c) => a !== c && disjoint(a, c))) && new Set(lettered.map((a) => st(a.node).fontSize)).size > 1);
      let list = stackedText ? [...unique.filter((a) => a.kind !== 'metin'), { kind: 'metin', node: texts[0].node, rect: union(texts) }] : unique;
      // A label moved up over a value not there yet (a row still on its way) stands where it stands over one, by the
      // design language's measure, not in the box's middle.
      const lone = raised && !overParts ? raised : null;
      if (lone) {
        exceptions['tasarım dilinin ölçüsü'].add(name);
        list = list.filter((a) => a !== lone);
      }
      // The value under a raised label makes one block with it; the parts beside them (buttons, icons) stand in the box's
      // middle and are measured on their own.
      if (overParts) {
        const below = list.filter(valuePart);
        list = [{ kind: 'içerik', node: el, rect: union([raised, ...below]) }, ...list.filter((a) => a !== raised && !below.includes(a))];
      }
      // A box of several lines (a text area's) stands its label at rest and the parts beside the text on its first
      // line, not in its middle; a label moved up (smaller than the text) stands in its own band above the lines. A text
      // area's box is a box of lines while it holds one too (it grows with its text).
      const area = el.querySelector(':scope > textarea');
      const areaLine = area ? px(st(area).lineHeight) || 1.2 * px(st(area).fontSize) : 0;
      if (area && (R(area).height - px(st(area).paddingTop) - px(st(area).paddingBottom) > 1.5 * areaLine || el.closest('.mx-text-area'))) {
        const sa = st(area);
        const firstLine = R(area).top + px(sa.borderTopWidth) + px(sa.paddingTop) + areaLine / 2;
        list = list.filter((a) => !(a.node.matches?.('.mx-field__label') && st(a.node).fontSize !== sa.fontSize));
        for (const a of list) {
          const d = mid(a.rect) - firstLine;
          if (Math.abs(d) > tol) add({ rule: 'D1', sev: 'kesin', scope, sig: `D1|${name}|${a.kind}|ilk satır`, v: r1(d), a: a.kind, c: name, path: pathOf(a.node), refPath: pathOf(area), boxes: [{ ...box(a.rect), role: 'bad' }, { ...box(R(area)), role: 'ref' }] });
        }
        list = [];
      }
      const middle = (r.top + b[0] + r.bottom - b[2]) / 2;
      // Parts under each other (the options of a group, a line of text over a bar): the block they make is in the
      // middle, not each of them.
      const rowsInside = kids.filter((c) => R(c).width > 0.5 && R(c).height > 0.5).map((c) => ({ rect: R(c) }));
      const underEachOther = (l) => l.some((a) => l.some((c) => a !== c && disjoint(a, c)));
      if (list.length && underEachOther(rowsInside)) list = [{ kind: 'içerik', node: el, rect: union(rowsInside) }];
      else if (list.length && underEachOther(list)) list = [{ kind: 'içerik', node: el, rect: union(list) }];
      for (const a of list) {
        if (a.rect.height >= r.height - b[0] - b[2] - 0.5) continue;
        // A mark beside text on two lines stands on the first line.
        const line = a.kind === 'işaret' && stackedText ? mid(firstLine.rect) : middle;
        const d = mid(a.rect) - line;
        const labelOver = mixed && (a.kind === 'metin' || a.kind === 'içerik');
        // By the field's size first: a box grown to hold its value (a tag box's tags) keeps its size's measure. A size
        // only one component shows has none of its own, and takes that of the fields as high as its box.
        const size = el.closest('.mx-field')?.dataset.size;
        const box1 = labelOver && el.matches('.mx-field__box') ? [...(size ? [`size ${size}`] : []), `${r1(r.height)} px`] : undefined;
        if (box1 !== undefined) filled.push({ keys: box1, v: r1(d), c: name });
        if (Math.abs(d) > tol) {
          const sev = labelOver ? 'olası' : 'kesin';
          add({ rule: 'D1', sev, scope, sig: `D1|${name}|${a.kind}|${sev}`, v: r1(d), a: a.kind, c: name, filled: box1, path: pathOf(a.node), refPath: pathOf(el), boxes: [{ ...box(a.rect), role: 'bad' }, { ...box(r), role: 'ref' }] });
        }
      }
      // An icon alone in a button, in its middle across too: all its glyphs together (a double chevron is two).
      if (el.matches('.mx-button__face[data-icon-only]')) {
        const glyphs = [...el.querySelectorAll('.mx-glyph, svg')].filter((g) => shown(g, R(g)) && !g.parentElement.closest('svg'));
        if (glyphs.length) {
          const left = Math.min(...glyphs.map((g) => R(g).left));
          const right = Math.max(...glyphs.map((g) => R(g).right));
          const top = Math.min(...glyphs.map((g) => R(g).top));
          const bottom = Math.max(...glyphs.map((g) => R(g).bottom));
          const ink = new DOMRect(left, top, right - left, bottom - top);
          const inner = (r.left + b[3] + r.right - b[1]) / 2;
          const d = cen(ink) - inner;
          if (Math.abs(d) > tol) add({ rule: 'D1', sev: 'kesin', scope, sig: `D1x|${name}`, v: r1(d), a: 'ikon (yatay)', c: name, path: pathOf(glyphs[0]), refPath: pathOf(el), boxes: [{ ...box(ink), role: 'bad' }, { ...box(r), role: 'ref' }] });
        }
      }
    }

    // D1t. A thumb or knob in the middle of its track, across the track.
    if (el.matches('[class*="__thumb"], [class*="__knob"]') && el.parentElement) {
      const track = [...el.parentElement.children].find((c) => c !== el && c.matches('[class*="__input"], [class*="__track"], [class*="__rail"]') && shown(c, R(c)));
      if (track) {
        const tr = R(track);
        const horizontalTrack = tr.width >= tr.height;
        const d = horizontalTrack ? mid(r) - mid(tr) : cen(r) - cen(tr);
        if (Math.abs(d) > tol) add({ rule: 'D1', sev: 'kesin', scope, sig: `D1t|${name}|${nameOf(track)}`, v: r1(d), a: name, c: nameOf(track), path: pathOf(el), refPath: pathOf(track), boxes: [{ ...box(r), role: 'bad' }, { ...box(tr), role: 'ref' }] });
      }
    }

    // D2. A frame holding content: the space inside it the same on each side, and no child's margin added to it.
    if (isFramed && r.height > lineMax * 1.5) {
      const s2 = st(el);
      // A border on some sides only (a stripe at the start, a line under a header) marks the part; it is not space.
      const even = b.every((w) => Math.abs(w - b[0]) < 0.5);
      const edge = even ? b : [0, 0, 0, 0];
      const inner = [edge[0] + px(s2.paddingTop), edge[1] + px(s2.paddingRight), edge[2] + px(s2.paddingBottom), edge[3] + px(s2.paddingLeft)];
      const inside = kids.filter((c) => R(c).width > 0.5 && R(c).height > 0.5);
      if (inside.length) {
        const first = inside.reduce((a, c) => (R(c).top < R(a).top ? c : a));
        const last = inside.reduce((a, c) => (R(c).bottom > R(a).bottom ? c : a));
        const top = R(first).top - r.top;
        const bottom = r.bottom - R(last).bottom;
        const mt = px(st(first).marginTop);
        const mb = px(st(last).marginBottom);
        if (mt > tol && top > inner[0] + tol) {
          const origins = originOf(first, MARGINS);
          const where = scopeOfRule(origins, first);
          add({ rule: 'D2', sev: 'kesin', scope: where, sig: `D2a|${where}|${name}|${nameOf(first)}|üst`, v: r1(mt), a: nameOf(first), c: name, side: 'üst', origin: origins.join(' ; ') || '?', path: pathOf(first), refPath: pathOf(el), boxes: [{ ...box(R(first)), role: 'bad' }, { ...box(r), role: 'ref' }] });
        }
        if (mb > tol && bottom > inner[2] + tol) {
          const origins = originOf(last, MARGINS);
          const where = scopeOfRule(origins, last);
          add({ rule: 'D2', sev: 'kesin', scope: where, sig: `D2a|${where}|${name}|${nameOf(last)}|alt`, v: r1(mb), a: nameOf(last), c: name, side: 'alt', origin: origins.join(' ; ') || '?', path: pathOf(last), refPath: pathOf(el), boxes: [{ ...box(R(last)), role: 'bad' }, { ...box(r), role: 'ref' }] });
        }
        // Only a container of components (a card, a panel, a window): an editor's box takes its spaces from its
        // design language.
        const holds = inside.some((c) => isBoundary(c) || c.querySelector('.mx-field, [class*="mx-"]:not([class*="__"])'));
        if (holds && !el.matches('.mx-field__box') && ((inner[0] > 0 || inner[2] > 0) && Math.abs(inner[0] - inner[2]) > tol || (inner[1] > 0 || inner[3] > 0) && Math.abs(inner[1] - inner[3]) > tol)) {
          add({ rule: 'D2', sev: 'olası', scope, sig: `D2b|${name}`, v: r1(Math.max(Math.abs(inner[0] - inner[2]), Math.abs(inner[1] - inner[3]))), insets: inner.map(r1), c: name, path: pathOf(el), boxes: [{ ...box(r), role: 'bad' }] });
        }
      }
    }

    // E. The sizes of single-line parts and the gap between a label and its box, to compare them across pages.
    if (!scaled && (el.matches(ANCHOR) || (isFramed && r.height <= lineMax * 1.5)) && r.height >= 8) {
      const key = `${name}${variantOf(el) ? ' [' + variantOf(el) + ']' : ''}`;
      const s2 = st(el);
      const val = `h ${r1(r.height)} · pad ${r1(px(s2.paddingTop))}/${r1(px(s2.paddingRight))}/${r1(px(s2.paddingBottom))}/${r1(px(s2.paddingLeft))} · yazı ${s2.fontSize}`;
      ((census[key] ??= {})[val] ??= 0);
      census[key][val]++;
    }
    if (el.matches('.mx-field__box')) {
      const field = el.closest('.mx-field');
      const label = field?.querySelector(':scope > .mx-field__label');
      if (label && shown(label, R(label)) && R(label).bottom <= r.top + 0.5) {
        const key = `${nameOf(field)} › etiket–kutu aralığı${variantOf(el) ? ' [' + variantOf(el) + ']' : ''}`;
        const val = `${r1(r.top - R(label).bottom)} px`;
        ((census[key] ??= {})[val] ??= 0);
        census[key][val]++;
      }
    }

    // F. A single-line part on a whole number of pixels high: a half pixel is rounded differently from place to place.
    if (isHost(el) && !scaled && Math.abs(r.height - Math.round(r.height)) > 0.05) {
      add({ rule: 'F', sev: 'olası', scope, sig: `F|${name}`, v: r1(r.height), c: name, path: pathOf(el), boxes: [{ ...box(r), role: 'bad' }] });
    }

    // G. Children on top of each other, a child out of its frame, content out of its box, text cut.
    if (kids.length > 1 && kids.length < 80) {
      // A sticky column or header stands over the content scrolled under it by design; so does a part moved by a
      // transform.
      const blocks = kids.filter((c) => st(c).display !== 'inline' && st(c).position !== 'sticky' && st(c).transform === 'none' && R(c).width > 0.5 && R(c).height > 0.5);
      for (let i = 0; i < blocks.length; i++) {
        for (let j = i + 1; j < blocks.length; j++) {
          const a = R(blocks[i]);
          const c = R(blocks[j]);
          const w = Math.min(a.right, c.right) - Math.max(a.left, c.left);
          const h = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
          if (w > 0.5 && h > 0.5) {
            const neg = [blocks[i], blocks[j]].some((x) => ['marginTop', 'marginRight', 'marginBottom', 'marginLeft'].some((m) => px(st(x)[m]) < 0));
            // Parts put in one cell of a grid on purpose (a thumb over its track) stand on each other by design; so do
            // the parts over one laid across the whole grid (a splitter's bar under its fold buttons).
            const area = (x) => `${st(x).gridRowStart}/${st(x).gridColumnStart}`;
            const whole = (x) => `${st(x).gridRowStart}/${st(x).gridColumnStart}/${st(x).gridRowEnd}/${st(x).gridColumnEnd}` === '1/1/-1/-1';
            const stackedOnPurpose = grid && ((area(blocks[i]) === area(blocks[j]) && area(blocks[i]) !== 'auto/auto') || whole(blocks[i]) || whole(blocks[j]));
            if (!neg && !stackedOnPurpose) add({ rule: 'G1', sev: 'kesin', scope, sig: `G1|${name}|${nameOf(blocks[i])}|${nameOf(blocks[j])}`, v: r1(Math.min(w, h)), a: nameOf(blocks[i]), b: nameOf(blocks[j]), c: name, path: pathOf(blocks[i]), refPath: pathOf(blocks[j]), boxes: [{ ...box(a), role: 'bad' }, { ...box(c), role: 'bad' }] });
          }
        }
      }
    }
    if (isFramed && s.overflow === 'visible') {
      // What a clipping ancestor hides does not show: only the part on screen counts.
      let clip = null;
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        if (st(a).overflowX === 'visible' && st(a).overflowY === 'visible') continue;
        const ar = R(a);
        clip = clip ? { left: Math.max(clip.left, ar.left), top: Math.max(clip.top, ar.top), right: Math.min(clip.right, ar.right), bottom: Math.min(clip.bottom, ar.bottom) } : { left: ar.left, top: ar.top, right: ar.right, bottom: ar.bottom };
      }
      for (const c of kids) {
        // A child that paints nothing of its own and holds only text shows its text: of its line box, what the font's
        // box covers (a line taller than the font is empty above and below it; a font taller than its line keeps its
        // letters on the line).
        const cs = st(c);
        const paints = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.backgroundImage !== 'none' || cs.boxShadow !== 'none' || ['Top', 'Right', 'Bottom', 'Left'].some((side) => px(cs[`border${side}Width`]) > 0) || (cs.outlineStyle !== 'none' && px(cs.outlineWidth) > 0);
        let full = R(c);
        if (!paints && !c.children.length && c.textContent.trim()) {
          const range = document.createRange();
          range.selectNodeContents(c);
          const t = range.getBoundingClientRect();
          const top = Math.max(t.top, full.top);
          const bottom = Math.min(t.bottom, full.bottom);
          if (bottom > top) full = new DOMRect(full.left, top, full.width, bottom - top);
        }
        const left = clip ? Math.max(full.left, clip.left) : full.left;
        const top = clip ? Math.max(full.top, clip.top) : full.top;
        const cr = new DOMRect(left, top, (clip ? Math.min(full.right, clip.right) : full.right) - left, (clip ? Math.min(full.bottom, clip.bottom) : full.bottom) - top);
        if (cr.width < 0.5 || cr.height < 0.5) continue;
        const over = Math.max(r.left - cr.left, cr.right - r.right, r.top - cr.top, cr.bottom - r.bottom);
        if (over > tol && cr.width > 0.5 && cr.height > 0.5) add({ rule: 'G2', sev: 'kesin', scope, sig: `G2|${name}|${nameOf(c)}`, v: r1(over), a: nameOf(c), c: name, path: pathOf(c), refPath: pathOf(el), boxes: [{ ...box(cr), role: 'bad' }, { ...box(r), role: 'ref' }] });
      }
    }
    // Text kept only for screen readers is cut on purpose.
    const hiddenText = r.width <= 1.5 || r.height <= 1.5 || s.clipPath !== 'none' || (s.clip && s.clip !== 'auto');
    if (!hiddenText && ['hidden', 'clip'].includes(s.overflowX) && s.textOverflow !== 'ellipsis' && el.scrollWidth > el.clientWidth + 1 && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) {
      add({ rule: 'G4', sev: 'olası', scope, sig: `G4|${name}`, v: el.scrollWidth - el.clientWidth, c: name, path: pathOf(el), boxes: [{ ...box(r), role: 'bad' }] });
    }

    // H. A component carries no outer margin: the container that places it gives the space.
    const block = blockOf(el);
    if (block && block !== 'mx-glyph' && inFlow(el)) {
      const map = el.computedStyleMap?.();
      const margins = ['margin-top', 'margin-right', 'margin-bottom', 'margin-left'].map((m) => {
        const v = map?.get(m);
        return v && v.toString() === 'auto' ? 0 : px(st(el).getPropertyValue(m));
      });
      if (margins.some((m) => Math.abs(m) > 0.01) && el.matches(KEPT_MARGINS)) exceptions['kabul edilen boşluk'].add(name);
      else if (margins.some((m) => Math.abs(m) > 0.01) && el.parentElement?.matches('.mx-dock-panel') && originOf(el, MARGINS).every((o) => o.startsWith('style='))) {
        // A DockPanel holds its gap in the margin a docked child turns to the rest, written on the child: the space
        // of the container that places it.
        exceptions['yerleşimin aralığı'].add(name);
      } else if (margins.some((m) => Math.abs(m) > 0.01)) {
        const origins = originOf(el, MARGINS);
        const where = scopeOfRule(origins, el);
        // Only negative margins: parts laid over each other on purpose (attached buttons sharing a border, a stack of
        // avatars). It belongs to the flush rule, not to spacing.
        const over = margins.every((m) => m <= 0.01);
        add({ rule: 'H', sev: over ? 'olası' : 'kesin', scope: where, sig: `${over ? 'H-' : 'H'}|${where}|${name}|${origins.join(' ; ')}`, v: r1(Math.max(...margins.map(Math.abs))), margins: margins.map(r1), origin: origins.join(' ; ') || '?', c: name, path: pathOf(el), boxes: [{ ...box(r), role: 'bad' }] });
      }
    }

    // I. Spaces from the scale (or a scale step less the frame).
    const s3 = st(el);
    const offs = [];
    const sides = [['paddingTop', 0], ['paddingRight', 1], ['paddingBottom', 2], ['paddingLeft', 3]];
    for (const [p, i] of sides) {
      const v = r1(px(s3[p]));
      if (!scale.has(v) && !scale.has(r1(v + b[i]))) offs.push(`${p.replace('padding', 'padding-').toLowerCase()} ${v}`);
    }
    for (const g of ['rowGap', 'columnGap']) {
      const v = s3[g] === 'normal' ? 0 : r1(px(s3[g]));
      if ((display.includes('flex') || display.includes('grid')) && !scale.has(v)) offs.push(`${g === 'rowGap' ? 'row-gap' : 'column-gap'} ${v}`);
    }
    if (offs.length) {
      const key = `${name}${variantOf(el) ? ' [' + variantOf(el) + ']' : ''}`;
      for (const o of offs) {
        ((census[`ölçek dışı · ${key}`] ??= {})[o] ??= 0);
        census[`ölçek dışı · ${key}`][o]++;
      }
    }
  }

  // B. Boxes under each other: their text starts at one place, their last icon stands as far from the edge.
  const boxes = visible.filter((el) => el.matches('.mx-field__box') && !el.closest('.mx-toggle-field') && R(el).height <= lineMax);
  const groups = new Map();
  for (const bx of boxes) {
    const holder = bx.closest('.mx-form-layout, .mx-panel, .mx-card, .docs-example__stage, .mx-window, form') ?? document.body;
    // Only fields of one size are compared: a size sets its own padding, so a small field's text starts nearer the edge.
    const key = `${Math.round(R(bx).left)}|${Math.round(R(bx).width)}|${bx.closest('.mx-field')?.dataset.size ?? ''}`;
    if (!groups.has(holder)) groups.set(holder, new Map());
    const g = groups.get(holder);
    if (!g.has(key)) g.set(key, []);
    g.get(key).push(bx);
  }
  for (const [holder, byKey] of groups) {
    for (const list of byKey.values()) {
      if (list.length < 2) continue;
      // Measured from the box's start edge: the left one, or the right one right to left.
      const rtl = st(list[0]).direction === 'rtl';
      // A box with something before its text (an icon, tags) starts its text later by design: only boxes whose text
      // comes first are compared.
      const starts = list.map((bx) => {
        const control = bx.querySelector('.mx-field__control');
        if (!control || !shown(control, R(control))) return null;
        // Only a control that holds a line of text has a text start: a slider's track or a rating's stars do not.
        if (!control.matches('.mx-field__input, .mx-drop-down__display')) return null;
        const before = [...bx.children].some((c) => c !== control && !c.contains(control) && inFlow(c) && R(c).width > 0.5 && R(c).height > 0.5 && (rtl ? R(c).left >= R(control).right - 0.5 : R(c).right <= R(control).left + 0.5));
        if (before) return null;
        const s = st(control);
        const at = rtl ? R(control).right - px(s.borderRightWidth) - px(s.paddingRight) : R(control).left + px(s.borderLeftWidth) + px(s.paddingLeft);
        return { at, inset: rtl ? R(bx).right - at : at - R(bx).left };
      });
      const have = list.filter((_, i) => starts[i] !== null);
      const vals = starts.filter((v) => v !== null);
      if (have.length > 1) {
        const ri = refIndex(vals.map((v) => v.inset));
        for (let i = 0; i < have.length; i++) {
          if (i === ri) continue;
          const d = vals[i].inset - vals[ri].inset;
          if (Math.abs(d) > tol) {
            const scope = scopeOf(holder);
            add({ rule: 'B1', sev: 'kesin', scope, sig: `B1|${nameOf(have[i].parentElement)}|${nameOf(have[ri].parentElement)}`, v: r1(d), a: nameOf(have[i].parentElement), b: nameOf(have[ri].parentElement), c: nameOf(holder), path: pathOf(have[i]), refPath: pathOf(have[ri]), boxes: [{ ...box(R(have[i])), role: 'bad' }, { ...box(R(have[ri])), role: 'ref' }, { x: r1(vals[i].at + sx), y: r1(R(have[i]).top + sy), w: 1, h: r1(R(have[i]).height), role: 'mark' }, { x: r1(vals[ri].at + sx), y: r1(R(have[ri]).top + sy), w: 1, h: r1(R(have[ri]).height), role: 'mark' }] });
          }
        }
      }
      const ends = list.map((bx) => {
        // Icons at the end half only: a box with a leading icon alone has no end icon.
        const half = cen(R(bx));
        const icons = [...bx.querySelectorAll('.mx-glyph, svg')].filter((g) => shown(g, R(g)) && !g.parentElement.closest('svg') && (rtl ? cen(R(g)) < half : cen(R(g)) > half));
        if (!icons.length) return null;
        const last = icons.reduce((a, g) => (rtl ? (R(g).left < R(a).left ? g : a) : R(g).right > R(a).right ? g : a));
        return { inset: rtl ? R(last).left - R(bx).left : R(bx).right - R(last).right, size: R(last).width, icon: last };
      });
      const withIcon = list.filter((_, i) => ends[i]);
      const iv = ends.filter(Boolean);
      if (withIcon.length > 1) {
        const ri = refIndex(iv.map((e) => e.inset));
        for (let i = 0; i < withIcon.length; i++) {
          if (i === ri) continue;
          const d = iv[i].inset - iv[ri].inset;
          if (Math.abs(d) > tol) {
            const scope = scopeOf(holder);
            add({ rule: 'B2', sev: 'olası', scope, sig: `B2|${nameOf(withIcon[i].parentElement)}|${nameOf(withIcon[ri].parentElement)}`, v: r1(d), a: nameOf(withIcon[i].parentElement), b: nameOf(withIcon[ri].parentElement), c: nameOf(holder), path: pathOf(iv[i].icon), refPath: pathOf(iv[ri].icon), boxes: [{ ...box(R(iv[i].icon)), role: 'bad' }, { ...box(R(iv[ri].icon)), role: 'ref' }, { ...box(R(withIcon[i])), role: 'area' }, { ...box(R(withIcon[ri])), role: 'area' }] });
          }
        }
      }
    }
  }

  return { findings, census, filled, exceptions: Object.fromEntries(Object.entries(exceptions).map(([k, v]) => [k, [...v]])), elements: all.length, shown: visible.length };
}

/** In the page: the marks of one finding over the page, at the places its elements stand now. */
function mark({ boxes, path, at }) {
  document.getElementById('layout-audit-marks')?.remove();
  const layer = document.createElement('div');
  layer.id = 'layout-audit-marks';
  layer.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;z-index:2147483647';
  document.body.append(layer);
  // Where the elements are now: the measured boxes moved by how far the marked element moved since (a sticky header
  // moves with the scroll).
  const now = path ? document.querySelector(path) : null;
  let dx = 0;
  let dy = 0;
  if (now && at) {
    const r = now.getBoundingClientRect();
    dx = r.left + scrollX - at.x;
    dy = r.top + scrollY - at.y;
  }
  const colors = { bad: '#e5193b', ref: '#12a150', area: '#7a5af8', gap: '#f59f00', mark: '#e5193b' };
  for (const b of boxes) {
    const d = document.createElement('div');
    const c = colors[b.role] ?? '#e5193b';
    d.style.cssText = `position:absolute;left:${b.x + dx}px;top:${b.y + dy}px;width:${Math.max(b.w, 1)}px;height:${Math.max(b.h, 1)}px;box-sizing:border-box;`;
    if (b.role === 'gap') d.style.cssText += `background:${c}55;outline:1px solid ${c};`;
    else if (b.role === 'mark') d.style.cssText += `background:${c};`;
    else d.style.cssText += `outline:2px ${b.role === 'ref' || b.role === 'area' ? 'dashed' : 'solid'} ${c};outline-offset:0;`;
    if (b.label) {
      const t = document.createElement('span');
      t.textContent = b.label;
      t.style.cssText = `position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:600 11px/1 system-ui;color:#fff;background:${c};padding:2px 4px;border-radius:3px;white-space:nowrap`;
      d.append(t);
    }
    layer.append(d);
  }
  const xs = boxes.map((b) => b.x + dx);
  const ys = boxes.map((b) => b.y + dy);
  return { x: Math.min(...xs), y: Math.min(...ys), right: Math.max(...boxes.map((b, i) => xs[i] + b.w)), bottom: Math.max(...boxes.map((b, i) => ys[i] + b.h)) };
}

let base = process.env.BASE;
let server;
const killServer = () => {
  if (!server) return;
  try {
    if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
    else server.kill('SIGTERM');
  } catch {}
};

async function startSite() {
  if (base) return base.replace(/\/$/, '');
  const url = `http://localhost:${port}`;
  server = spawn(process.execPath, [join(root, 'node_modules', 'vite', 'bin', 'vite.js'), 'preview', 'apps/docs', '--port', String(port), '--strictPort'], { cwd: root, stdio: 'ignore' });
  process.on('exit', killServer);
  for (let i = 0; ; i++) {
    try {
      if ((await fetch(url, { signal: AbortSignal.timeout(1000) })).ok) break;
    } catch {}
    if (i === 60) throw new Error('preview server never came up');
    await new Promise((r) => setTimeout(r, 250));
  }
  return url;
}

async function openRun(browser, run) {
  const ctx = await browser.newContext({ viewport: { width: run.width, height: 900 }, colorScheme: run.theme === 'dark' ? 'dark' : 'light' });
  await ctx.addInitScript(([language, theme, density, defLanguage]) => {
    localStorage.clear();
    if (language !== defLanguage) localStorage.setItem('mx-docs-design-language', language);
    localStorage.setItem('mx-docs-theme', theme);
    if (density === 'compact') localStorage.setItem('mx-docs-density', 'compact');
    localStorage.setItem('mx-docs-notice-closed', '1');
  }, [run.language, run.theme, run.density, defaultDesignLanguage]);
  // One fixed day, so pages that show today look the same on every run.
  await ctx.clock.setFixedTime(new Date('2026-03-18T10:00:00'));
  return ctx;
}

async function show(page, run, path) {
  await page.goto(base + path);
  await page.waitForSelector('.docs-main', { timeout: 20000 });
  await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}' });
  if (run.dir === 'rtl') await page.evaluate(() => (document.documentElement.dir = 'rtl'));
  await page.waitForTimeout(800);
}

async function measure() {
  const chromium = await loadChromium();
  base = await startSite();
  const browser = await chromium.launch({ executablePath: chromePath });
  const findings = [];
  const census = {};
  const exceptions = {};
  const filled = {};
  const errors = [];
  const stats = { pages: PAGES.length, runs: RUNS.map((r) => r.name), elements: 0, shown: 0, visits: 0 };
  const started = Date.now();
  try {
    const queue = [...RUNS];
    await Promise.all(
      Array.from({ length: Math.min(JOBS, queue.length) }, async () => {
        for (let run = queue.shift(); run; run = queue.shift()) {
          const ctx = await openRun(browser, run);
          const page = await ctx.newPage();
          page.on('pageerror', (e) => errors.push(`${run.name}: ${e}`));
          for (const path of PAGES) {
            try {
              await show(page, run, path);
              const res = await page.evaluate(audit, { tol: TOL });
              for (const f of res.findings) findings.push({ ...f, run: run.name, page: path });
              for (const [k, vals] of Object.entries(res.census)) {
                for (const [v, n] of Object.entries(vals)) {
                  const e = ((census[run.name] ??= {})[k] ??= {});
                  (e[v] ??= { n: 0, pages: [] }).n += n;
                  if (e[v].pages.length < 6 && !e[v].pages.includes(path)) e[v].pages.push(path);
                }
              }
              for (const [k, names] of Object.entries(res.exceptions)) for (const n of names) (exceptions[k] ??= new Set()).add(n);
              for (const m of res.filled) {
                for (const key of m.keys) {
                  const e = (((filled[run.name] ??= {})[key] ??= {})[m.v] ??= { n: 0, names: new Set() });
                  e.n++;
                  e.names.add(m.c);
                }
              }
              stats.elements += res.elements;
              stats.shown += res.shown;
              stats.visits++;
            } catch (e) {
              errors.push(`${run.name} ${path}: ${String(e).split('\n')[0]}`);
            }
          }
          console.log(`${run.name}: done (${Math.round((Date.now() - started) / 1000)} s)`);
          await ctx.close();
        }
      }),
    );
  } finally {
    await browser.close();
  }
  stats.seconds = Math.round((Date.now() - started) / 1000);
  // A filled field's label over its value stands where its design language puts it, as decided: where most of the
  // filled fields of that size stand in that look (of that height where the size has no measure), fields of more than
  // one component. One standing elsewhere is out of that measure, by how far.
  const measureOf = (run, key) => {
    const seen = Object.entries(filled[run]?.[key] ?? {}).sort((a, b) => b[1].n - a[1].n);
    if (!seen.length || (seen.length > 1 && seen[0][1].n === seen[1][1].n) || seen[0][1].names.size < 2) return undefined;
    return Number(seen[0][0]);
  };
  const kept = [];
  for (const f of findings) {
    const m = f.filled?.map((key) => measureOf(f.run, key)).find((x) => x !== undefined);
    if (m === undefined) kept.push(f);
    else if (Math.abs(f.v - m) <= TOL) (exceptions['tasarım dilinin ölçüsü'] ??= new Set()).add(f.c);
    else kept.push({ ...f, sev: 'kesin', sig: `D1|${f.c}|${f.a}|ölçüden farklı`, v: Math.round((f.v - m) * 10) / 10, measure: m });
  }
  stats.exceptions = Object.fromEntries(Object.entries(exceptions).map(([k, v]) => [k, [...v].sort()]));
  return { findings: kept, census, errors, stats };
}

async function loadChromium() {
  try {
    return require(pwPath).chromium;
  } catch {
    return (await import(pathToFileURL(join(pwPath, 'index.mjs')).href)).chromium;
  }
}

/** Findings of one kind: the same rule on the same parts, wherever and in whatever look it shows. */
function clusterOf(findings) {
  const map = new Map();
  for (const f of findings) {
    let c = map.get(f.sig);
    if (!c) map.set(f.sig, (c = { sig: f.sig, rule: f.rule, sev: f.sev, scope: f.scope, n: 0, pages: new Set(), runs: new Set(), min: Infinity, max: -Infinity, sample: f }));
    c.n++;
    c.pages.add(f.page);
    c.runs.add(f.run);
    c.min = Math.min(c.min, f.v);
    c.max = Math.max(c.max, f.v);
    // The picture from the default look, from a page where it shows first.
    if (c.sample.run !== RUN_NAMES[0] && f.run === RUN_NAMES[0]) c.sample = f;
  }
  const order = { kesin: 0, olası: 1 };
  const scopes = { kit: 0, example: 1, site: 2 };
  return [...map.values()].sort((a, b) => order[a.sev] - order[b.sev] || scopes[a.scope] - scopes[b.scope] || b.pages.size - a.pages.size || b.n - a.n);
}
const RUN_NAMES = ALL_RUNS.map((r) => r.name);

const pictureErrors = [];
async function pictures(clusters) {
  const chromium = await loadChromium();
  base = await startSite();
  const browser = await chromium.launch({ executablePath: chromePath });
  mkdirSync(join(out, 'img'), { recursive: true });
  const byRun = new Map();
  clusters.slice(0, PICTURES).forEach((c, i) => {
    c.img = `img/${String(i + 1).padStart(3, '0')}.jpg`;
    if (!byRun.has(c.sample.run)) byRun.set(c.sample.run, []);
    byRun.get(c.sample.run).push(c);
  });
  try {
    const queue = [...byRun.entries()];
    await Promise.all(
      Array.from({ length: Math.min(JOBS, queue.length) }, async () => {
        for (let item = queue.shift(); item; item = queue.shift()) {
          const [name, list] = item;
          const run = ALL_RUNS.find((r) => r.name === name);
          const ctx = await openRun(browser, run);
          const page = await ctx.newPage();
          list.sort((a, b) => a.sample.page.localeCompare(b.sample.page));
          let at = null;
          for (const c of list) {
            try {
              if (at !== c.sample.page) {
                await show(page, run, c.sample.page);
                at = c.sample.page;
              }
              const f = c.sample;
              const first = f.boxes[0];
              await page.evaluate(([x, y]) => window.scrollTo(Math.max(0, x - 200), Math.max(0, y - 200)), [first.x, first.y]);
              await page.waitForTimeout(60);
              const area = await page.evaluate(mark, { boxes: f.boxes, path: f.path, at: f.at });
              const vp = page.viewportSize();
              const scroll = await page.evaluate(() => [scrollX, scrollY]);
              const pad = 48;
              let x = Math.max(0, area.x - scroll[0] - pad);
              let y = Math.max(0, area.y - scroll[1] - pad);
              const w = Math.min(vp.width - x, Math.max(240, area.right - area.x + pad * 2), 1100);
              const h = Math.min(vp.height - y, Math.max(120, area.bottom - area.y + pad * 2), 640);
              if (w > 10 && h > 10) await page.screenshot({ path: join(out, c.img), type: 'jpeg', quality: 82, clip: { x, y, width: w, height: h } });
              else c.img = null;
              await page.evaluate(() => document.getElementById('layout-audit-marks')?.remove());
            } catch (e) {
              c.img = null;
              pictureErrors.push(`${c.sig}: ${String(e).split('\n')[0]}`);
            }
          }
          await ctx.close();
        }
      }),
    );
  } finally {
    await browser.close();
  }
}

const RULES = {
  A1: 'Satırdaki kontroller aynı orta çizgide değil',
  A2: 'Satırdaki uzun kutu, yanındaki kutuyla aynı üst çizgide değil',
  A3: 'Satırdaki etiketler aynı çizgide değil',
  A4: 'Satırdaki metin, kontrollerin orta çizgisinde değil',
  B1: 'Alt alta duran kutularda metin aynı yerden başlamıyor',
  B2: 'Alt alta duran kutularda son ikon kenara aynı uzaklıkta değil',
  C: 'Bileşenlerin arasındaki aralıklar eşit değil',
  D1: 'Tek satırlık parçada metin ya da ikon ortada değil',
  D2: 'Çerçevenin iç boşluğu dengesiz',
  F: 'Tek satırlık parçanın yüksekliği tam piksel değil',
  G1: 'Parçalar üst üste biniyor',
  G2: 'Parça çerçevesinin dışına taşıyor',
  G4: 'Metin kesiliyor',
  H: 'Bileşenin dış boşluğu var',
};
const SCOPES = { kit: 'kit', example: 'örnek kodu', site: 'doküman sitesi' };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const code = (s) => `<code>${esc(s)}</code>`;
const dir = (v, up, down) => (v < 0 ? `${Math.abs(v)} px ${up}` : `${v} px ${down}`);
const range = (c, up, down) => (c.min === c.max ? dir(c.min, up, down) : `${dir(c.min, up, down)} … ${dir(c.max, up, down)}`);

function sentence(c) {
  const f = c.sample;
  switch (f.sig.split('|')[0]) {
    case 'A1':
      return `${code(f.c)} satırında ${code(f.a)}, ${code(f.b)} kutusuna göre ${range(c, 'yukarıda', 'aşağıda')}.`;
    case 'A2':
      return `${code(f.c)} satırında ${code(f.a)} üst kenarı, ${code(f.b)} üst kenarına göre ${range(c, 'yukarıda', 'aşağıda')}.`;
    case 'A3':
      return `${code(f.c)} satırında ${code(f.a)} etiketi, ${code(f.b)} etiketine göre ${range(c, 'yukarıda', 'aşağıda')}.`;
    case 'A4':
      return `${code(f.c)} satırında ${code(f.a)} metninin ortası, ${code(f.b)} kutusunun ortasına göre ${range(c, 'yukarıda', 'aşağıda')}.`;
    case 'B1':
      return `${code(f.c)} içinde alt alta duran ${code(f.a)} metni, ${code(f.b)} metnine göre ${range(c, 'solda', 'sağda')} başlıyor.`;
    case 'B2':
      return `${code(f.c)} içinde ${code(f.a)} son ikonu kenara ${code(f.b)} ikonundan ${range(c, 'daha uzak', 'daha yakın')}.`;
    case 'C':
      return `${code(f.c)} içinde ${f.a} aralıklar eşit değil: ${f.gaps.join(', ')} px (en çok ${c.max} px fark).`;
    case 'D1':
      return `${code(f.c)} içinde ${f.a} dikeyde ortada değil: ${range(c, 'yukarıda', 'aşağıda')}.`;
    case 'D1x':
      return `${code(f.c)} içinde ikon yatayda ortada değil: ${range(c, 'solda', 'sağda')}.`;
    case 'D1t':
      return `${code(f.a)}, ${code(f.c)} üzerinde ortada değil: ${range(c, 'yukarıda/solda', 'aşağıda/sağda')}.`;
    case 'D2a':
      return `${code(f.c)} iç boşluğu, içindeki ${code(f.a)} öğesinin dış boşluğuyla ${f.side} tarafta ${c.min === c.max ? c.min : `${c.min}–${c.max}`} px büyüyor. Dış boşluğu veren kural: ${code(f.origin ?? '?')}.`;
    case 'D2b':
      return `${code(f.c)} iç boşlukları (kenarlık dahil) eşit değil: üst ${f.insets[0]}, sağ ${f.insets[1]}, alt ${f.insets[2]}, sol ${f.insets[3]} px.`;
    case 'F':
      return `${code(f.c)} yüksekliği tam sayı değil: ${c.min === c.max ? c.min : `${c.min} … ${c.max}`} px.`;
    case 'G1':
      return `${code(f.c)} içinde ${code(f.a)} ile ${code(f.b)} üst üste biniyor (${c.max} px).`;
    case 'G2':
      return `${code(f.a)}, ${code(f.c)} çerçevesinin dışına ${c.min === c.max ? c.min : `${c.min}–${c.max}`} px taşıyor.`;
    case 'G4':
      return `${code(f.c)} metni kutusuna sığmıyor ve üç nokta olmadan kesiliyor (${c.max} px).`;
    case 'H':
      return `${code(f.c)} dış boşlukla duruyor: üst ${f.margins[0]}, sağ ${f.margins[1]}, alt ${f.margins[2]}, sol ${f.margins[3]} px. Veren kural: ${code(f.origin ?? '?')}.`;
    case 'H-':
      return `${code(f.c)} negatif dış boşlukla komşusunun üstüne biniyor: üst ${f.margins[0]}, sağ ${f.margins[1]}, alt ${f.margins[2]}, sol ${f.margins[3]} px. Veren kural: ${code(f.origin ?? '?')}. Bindirme bilinçli olabilir; boşluksuz yerleşim kuralıyla (K10) birlikte karara bağlanmalı.`;
    default:
      return esc(f.sig);
  }
}

function report({ findings, census, errors, stats, commit }, clusters) {
  const totalRuns = stats.runs.length;
  const list = (set, max) => {
    const all = [...set];
    return all.length > max ? `${all.slice(0, max).map(esc).join(', ')} ve ${all.length - max} tane daha` : all.map(esc).join(', ');
  };
  const runsText = (c) => (c.runs.size === totalRuns ? 'bütün görünümlerde' : list(c.runs, 4));
  const byRule = {};
  for (const c of clusters) {
    const k = c.rule;
    const e = (byRule[k] ??= { kesin: 0, olası: 0, n: 0, pages: new Set(), kit: 0, example: 0, site: 0 });
    e[c.sev]++;
    e.n += c.n;
    e[c.scope]++;
    c.pages.forEach((p) => e.pages.add(p));
  }
  const byComponent = {};
  for (const c of clusters.filter((x) => x.scope === 'kit')) {
    const comp = (c.sample.c ?? '').split(' › ')[0];
    const key = ['A1', 'A2', 'A3', 'A4', 'B1', 'B2'].includes(c.rule) ? (c.sample.a ?? '').split(' › ')[0] : comp;
    const e = (byComponent[key] ??= { kinds: 0, n: 0, rules: new Set() });
    e.kinds++;
    e.n += c.n;
    e.rules.add(c.rule);
  }
  // Parts whose size differs from page to page in one look.
  const consistency = [];
  const first = census[stats.runs[0]] ?? {};
  for (const [k, vals] of Object.entries(first)) {
    if (k.startsWith('ölçek dışı')) continue;
    const entries = Object.entries(vals);
    if (entries.length > 1) consistency.push({ k, entries: entries.sort((a, b) => b[1].n - a[1].n) });
  }
  consistency.sort((a, b) => b.entries.length - a.entries.length);
  const offScale = Object.entries(first).filter(([k]) => k.startsWith('ölçek dışı')).map(([k, vals]) => ({ k: k.replace('ölçek dışı · ', ''), entries: Object.entries(vals).sort((a, b) => b[1].n - a[1].n) }));

  const card = (c, i) => `
    <article class="f f--${c.sev === 'kesin' ? 'hard' : 'soft'}" id="k${i + 1}">
      <header><span class="n">${i + 1}</span><span class="rule">${esc(c.rule)} · ${esc(RULES[c.rule] ?? c.rule)}</span><span class="tag tag--${c.sev === 'kesin' ? 'hard' : 'soft'}">${esc(c.sev)}</span><span class="tag">${esc(SCOPES[c.scope])}</span></header>
      <p>${sentence(c)}</p>
      <p class="meta">${c.n} kez · ${c.pages.size} sayfa: ${list(c.pages, 8)}<br>Görünüm: ${runsText(c)}${c.sample ? ` · resim: ${esc(c.sample.run)}, ${esc(c.sample.page)}` : ''}</p>
      ${c.img ? `<img loading="lazy" src="${c.img}" alt="">` : ''}
    </article>`;

  const html = `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<title>Yerleşim denetimi</title>
<style>
  body { font: 14px/1.5 system-ui, sans-serif; margin: 0; color: #1d1c1a; background: #f5f4f0; }
  main { max-width: 1180px; margin: 0 auto; padding: 32px 24px 64px; }
  h1 { font-size: 24px; margin: 0 0 4px; } h2 { font-size: 18px; margin: 40px 0 12px; }
  table { border-collapse: collapse; width: 100%; background: #fff; }
  th, td { text-align: left; padding: 6px 10px; border-bottom: 1px solid #e3e1da; vertical-align: top; }
  th { background: #eceae3; font-weight: 600; }
  td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; }
  code { font: 12.5px ui-monospace, monospace; background: #eceae3; padding: 1px 4px; border-radius: 3px; }
  .f { background: #fff; border: 1px solid #e3e1da; border-radius: 8px; padding: 16px; margin: 0 0 16px; }
  .f header { display: flex; gap: 8px; align-items: center; margin-bottom: 8px; }
  .f .n { font-weight: 700; min-width: 32px; } .f .rule { font-weight: 600; flex: 1; }
  .tag { font-size: 12px; padding: 2px 8px; border-radius: 10px; background: #eceae3; }
  .tag--hard { background: #fde2e6; color: #a3112c; } .tag--soft { background: #fff1d6; color: #8a5a00; }
  .f p { margin: 0 0 8px; } .meta { color: #6b6860; font-size: 13px; }
  .f img { display: block; max-width: 100%; border: 1px solid #e3e1da; border-radius: 4px; margin-top: 8px; }
  .legend span { display: inline-block; margin-right: 16px; } .legend i { display: inline-block; width: 14px; height: 10px; margin-right: 6px; vertical-align: middle; }
  nav a { margin-right: 12px; }
</style>
</head>
<body><main>
<h1>Yerleşim denetimi</h1>
<p class="meta">${esc(new Date().toISOString().slice(0, 16).replace('T', ' '))} · commit ${esc(commit)} · ${stats.pages} sayfa × ${totalRuns} görünüm = ${stats.visits} sayfa açılışı · ${stats.shown.toLocaleString('tr-TR')} görünen öğe ölçüldü · tolerans ${TOL} px · ${Math.round(stats.seconds / 60)} dakika</p>
<p class="legend"><span><i style="background:#e5193b"></i>yanlış duran</span><span><i style="background:#12a150"></i>karşılaştırılan (doğru kabul edilen)</span><span><i style="background:#f59f00"></i>aralık</span><span><i style="background:#7a5af8"></i>alan</span></p>
<nav><a href="#ozet">Özet</a><a href="#bilesen">Bileşenler</a><a href="#bulgular">Bulgular</a><a href="#tutarlilik">Tutarlılık</a><a href="#olcek">Ölçek dışı</a><a href="#yontem">Yöntem</a></nav>

<h2 id="ozet">Özet</h2>
<table><tr><th>Kural</th><th class="num">Tür</th><th class="num">kesin</th><th class="num">olası</th><th class="num">kit</th><th class="num">örnek</th><th class="num">site</th><th class="num">Bulgu</th><th class="num">Sayfa</th></tr>
${Object.keys(RULES).filter((k) => byRule[k]).map((k) => `<tr><td>${esc(k)} · ${esc(RULES[k])}</td><td class="num">${byRule[k].kesin + byRule[k].olası}</td><td class="num">${byRule[k].kesin}</td><td class="num">${byRule[k].olası}</td><td class="num">${byRule[k].kit}</td><td class="num">${byRule[k].example}</td><td class="num">${byRule[k].site}</td><td class="num">${byRule[k].n}</td><td class="num">${byRule[k].pages.size}</td></tr>`).join('\n')}
<tr><th>Toplam</th><th class="num">${clusters.length}</th><th class="num">${clusters.filter((c) => c.sev === 'kesin').length}</th><th class="num">${clusters.filter((c) => c.sev === 'olası').length}</th><th class="num">${clusters.filter((c) => c.scope === 'kit').length}</th><th class="num">${clusters.filter((c) => c.scope === 'example').length}</th><th class="num">${clusters.filter((c) => c.scope === 'site').length}</th><th class="num">${findings.length}</th><th class="num">${new Set(findings.map((f) => f.page)).size}</th></tr>
</table>
<p class="meta">"Tür" aynı kuralın aynı parçalarda tekrarlanan hali: bir tür, kaç sayfada ve görünümde çıkarsa çıksın tek kart. "kesin" kuralın açıkça bozulduğu, "olası" bir tasarım kararı da olabilecek ölçümler. "kit" kitin kendi yerleşimi, "örnek kodu" doküman örneklerinin kendi düzeni, "doküman sitesi" sitenin çerçevesi.</p>

<h2 id="bilesen">Bileşenlere göre (kit)</h2>
<table><tr><th>Bileşen</th><th class="num">Tür</th><th class="num">Bulgu</th><th>Kurallar</th></tr>
${Object.entries(byComponent).sort((a, b) => b[1].kinds - a[1].kinds || b[1].n - a[1].n).map(([k, e]) => `<tr><td>${code(k)}</td><td class="num">${e.kinds}</td><td class="num">${e.n}</td><td>${[...e.rules].sort().join(', ')}</td></tr>`).join('\n')}
</table>

<h2 id="bulgular">Bulgular</h2>
${clusters.map(card).join('\n')}

<h2 id="tutarlilik">Tutarlılık: aynı parça, farklı ölçü (${esc(stats.runs[0])})</h2>
<p class="meta">Tek satırlık parçaların yüksekliği, iç boşlukları ve yazı boyu; etiketle kutu arasındaki aralık. Bir parça birden çok değerle çıkıyorsa farklı sayfalarda farklı ölçülerde duruyor demektir (bir kısmı bilerek: boyut, içerik).</p>
<table><tr><th>Parça</th><th>Değerler (kaç kez, örnek sayfalar)</th></tr>
${consistency.slice(0, 200).map((c) => `<tr><td>${code(c.k)}</td><td>${c.entries.map(([v, e]) => `${esc(v)} <span class="meta">× ${e.n} (${e.pages.map(esc).join(', ')})</span>`).join('<br>')}</td></tr>`).join('\n')}
</table>

<h2 id="olcek">Ölçek dışı boşluklar (${esc(stats.runs[0])})</h2>
<p class="meta">Tasarım sisteminin boşluk ölçeğinde olmayan iç boşluk ve aralıklar (kenarlık çıkarılarak ölçeğe oturanlar sayılmadı). Bir kısmı tasarım dilinin kaynağından gelir.</p>
<table><tr><th>Parça</th><th>Değerler</th></tr>
${offScale.slice(0, 200).map((c) => `<tr><td>${code(c.k)}</td><td>${c.entries.map(([v, e]) => `${esc(v)} <span class="meta">× ${e.n}</span>`).join('<br>')}</td></tr>`).join('\n')}
</table>

<h2 id="yontem">Yöntem ve sınırlar</h2>
<p>Her sayfa gerçek tarayıcıda açıldı, geçişler ve animasyonlar kapatıldı, saat sabitlendi. Görünümler: ${stats.runs.map(esc).join('; ')}. Ölçülen her öğenin kutusu ve hesaplanmış stili okundu; kurallar bu ölçülere uygulandı. Konumlar 1× piksel yoğunluğunda okundu.</p>
<p>Sınırlar: yalnızca sayfa açıldığındaki hâl ölçüldü (açılan pencereler, menüler, üzerine gelme ve odak hâlleri bu turda yok). Metnin ortası yazı tipinin kutusundan ölçüldü, mürekkebinden değil. "olası" bulgular bir tasarım dilinin kaynağından gelen bilinçli bir karar olabilir.</p>
<p>Ortalama kuralının dışında tutulanlar: boyu verisinden gelen parçalar (süresi kadar uzun bir randevu, içeriği üstten akar), içeriğini bilerek bir kenara yaslayan parçalar, tek kenarı olan şerit ve ayraçlar (iç boşluk sayılmaz), bir sıradaki tek ve daha geniş grup arası. Kontrol çizgisine hizalı olup birden çok satıra kayan ya da sondan akan satırlarda, belgelendiği gibi kontrollerin alt kenarları buluşur: orada orta çizgi yerine alt kenar ölçüldü. Tek çizgiyi paylaşan satırda uzun kutular da orta çizgiye göre ölçüldü. Alt alta kutularda metnin başladığı yer yalnız yazı tutan ve aynı boydaki alanlar arasında karşılaştırıldı; boy, iç boşluğu da belirler.Dolu alanda kutunun içinde değerin üstünde duran etiket ve değer, kararla, tasarım dilinin ölçüsünde durur: her görünümde aynı boydaki bu alanların çoğunun (birden çok bileşenin) durduğu yer ölçü sayıldı, ondan sapan alan "ölçüden farklı" bulgusudur ve değeri ölçüden uzaklığıdır. Değeri henüz gelmemiş (satırı yolda) bir dolu alanda yukarı alınmış etiket de değerin üstünde durduğu yerde durur; kutunun ortasına göre ölçülmedi. Değeri yazı olmayan alanda (TagBox'ın seçilmiş öğeleri) yukarı alınmış etiket değeriyle birlikte ölçüldü; değerini tutmak için büyüyen kutu kendi boyunun ölçüsünde kalır. Dış boşluk kuralının dışında tutulan, kararla kalan boşluklar: grid sayfalayıcısında sayfa boyutlarını adımlardan ayıran geniş ara. DockPanel'in kenara yerleştirdiği parçaya yazdığı boşluk, onu yerleştiren kabın aralığı sayıldı.${Object.entries(stats.exceptions ?? {}).map(([k, v]) => `${esc(k)}: ${v.map(code).join(', ')}`).join(' · ')}</p>
${errors.length ? `<h2>Açılamayan sayfalar</h2><ul>${errors.slice(0, 50).map((e) => `<li>${esc(e)}</li>`).join('')}</ul>` : ''}
</main></body></html>`;
  writeFileSync(join(out, 'index.html'), html);
}

mkdirSync(out, { recursive: true });
let data;
if (reportOnly) {
  data = JSON.parse(readFileSync(join(out, 'findings.json'), 'utf8'));
} else {
  const measured = await measure();
  const commit = spawnSync('git', ['log', '-1', '--format=%h'], { cwd: root, encoding: 'utf8' }).stdout.trim();
  data = { ...measured, commit };
  writeFileSync(join(out, 'findings.json'), JSON.stringify(data));
}
const clusters = clusterOf(data.findings);
try {
  await pictures(clusters);
} finally {
  killServer();
}
report(data, clusters);
const certain = clusters.filter((c) => c.sev === 'kesin').length;
console.log(`layout audit: ${data.stats.visits} page visits, ${data.findings.length} findings in ${clusters.length} kinds (${certain} certain) → ${join(out, 'index.html')}`);
if (data.errors.length) console.log(`${data.errors.length} errors:\n${data.errors.slice(0, 5).join('\n')}`);
if (pictureErrors.length) console.log(`${pictureErrors.length} pictures failed:\n${pictureErrors.slice(0, 5).join('\n')}`);
