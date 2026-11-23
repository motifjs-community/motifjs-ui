import { TR } from './locale-tr';

/** The language of the studio: the docs site's, which the page carries in `lang`. */
export const LANGUAGE = document.documentElement.lang || 'en';

/** The studio's texts in languages other than English, by their English text. */
const TEXTS: Record<string, Record<string, string>> = { tr: TR };

/** How many errors, warnings, problems, tables or items: `1 error`, `3 errors`. */
export function countText(count: number, noun: 'error' | 'warning' | 'problem' | 'table' | 'item'): string {
    const texts = {
        error: ['{count} error', '{count} errors'],
        warning: ['{count} warning', '{count} warnings'],
        problem: ['{count} problem', '{count} problems'],
        table: ['{count} table', '{count} tables'],
        item: ['{count} item', '{count} items']
    } as const;
    return t(texts[noun][count === 1 ? 0 : 1], { count });
}

/** A text of the studio in its language, the English text itself where it has none, with its `{name}` parts filled. */
export function t(text: string, values?: Record<string, string | number>): string {
    const said = TEXTS[LANGUAGE]?.[text] ?? text;
    return values ? said.replace(/\{(\w+)\}/g, (part, name: string) => (name in values ? String(values[name]) : part)) : said;
}
