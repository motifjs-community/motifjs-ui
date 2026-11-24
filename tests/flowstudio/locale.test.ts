import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TR } from '../../apps/docs/flowstudio/locale-tr';

const ROOT = join(__dirname, '../../apps/docs/flowstudio');

function sources(dir = ROOT): { file: string; text: string }[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) return sources(path);
        return /\.tsx?$/.test(entry.name) && entry.name !== 'locale-tr.ts' ? [{ file: path, text: readFileSync(path, 'utf8') }] : [];
    });
}

const literals = (code: string) => [...code.matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g)].map((m) => (m[1] ?? m[2]).replace(/\\(['"])/g, '$1'));

/** The first argument of each `t(…)`: the texts written in it, those of a choice too. */
function translated(code: string): string[] {
    const found: string[] = [];
    for (const m of code.matchAll(/\bt\(/g)) {
        let depth = 0;
        let quote = '';
        let end = m.index! + 2;
        for (; end < code.length; end++) {
            const c = code[end];
            if (quote) {
                if (c === '\\') end++;
                else if (c === quote) quote = '';
            } else if (c === "'" || c === '"' || c === '`') quote = c;
            else if (c === '(') depth++;
            else if (c === ')' && depth-- === 0) break;
            else if (c === ',' && depth === 0) break;
        }
        found.push(...literals(code.slice(m.index! + 2, end)));
    }
    return found;
}

/** Every text the studio shows: through `t`, the counts, the reasons it gives, and the demos. */
function texts(): Set<string> {
    const all = new Set<string>();
    for (const { file, text } of sources()) {
        for (const s of translated(text)) all.add(s);
        if (file.endsWith('locale.ts')) for (const s of literals(text)) if (s.startsWith('{count} ')) all.add(s);
        for (const m of text.matchAll(/(?:return|problem:|\?)\s+'((?:[^'\\]|\\.)+)'/g)) if (/^[A-Z].*\.$/.test(m[1])) all.add(m[1]);
        if (file.endsWith('sample-solution.ts')) {
            for (const m of text.matchAll(/step\('[^']*', '[^']*', '([^']*)'/g)) all.add(m[1]);
            for (const m of text.matchAll(/assignee: '([^']*)'/g)) all.add(m[1]);
            for (const m of text.matchAll(/link\('[^']*', '[^']*', '([^']*)'\)/g)) all.add(m[1]);
            for (const m of text.matchAll(/auto\('[^']*', '[^']*', '([^']*)'/g)) all.add(m[1]);
        }
    }
    return all;
}

const parts = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe('FlowStudio, its texts in Turkish', () => {
    it('has every text the studio shows, with the same {parts}, and none it does not show', () => {
        const shown = texts();
        expect(shown.size).toBeGreaterThan(250);
        const missing = [...shown].filter((text) => !(text in TR));
        expect(missing).toEqual([]);
        const wrong = [...shown].filter((text) => text in TR && parts(text).join() !== parts(TR[text]).join());
        expect(wrong).toEqual([]);
        expect(Object.keys(TR).filter((text) => !shown.has(text))).toEqual([]);
        expect(Object.entries(TR).filter(([, said]) => !said.trim())).toEqual([]);
    });
});
