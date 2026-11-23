/** The language of the studio: the docs site's, which the page carries in `lang`. */
export const LANGUAGE = document.documentElement.lang || 'en';

/** The studio's texts in languages other than English, by their English text. */
const TEXTS: Record<string, Record<string, string>> = {};

/** A text of the studio in its language, the English text itself where it has none, with its `{name}` parts filled. */
export function t(text: string, values?: Record<string, string | number>): string {
    const said = TEXTS[LANGUAGE]?.[text] ?? text;
    return values ? said.replace(/\{(\w+)\}/g, (part, name: string) => (name in values ? String(values[name]) : part)) : said;
}
