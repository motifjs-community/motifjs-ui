/** Whether the browser tries a selector only on elements that have something its last compound names. */
export function isIndexed(text: string): boolean;
/** One selector as the selectors to ship for it: itself when it is indexed or cannot be written out unchanged. */
export function indexSelector(text: string): string[];
/** A stylesheet with its selectors written so that the browser can index them. */
export function indexSelectors(css: string): string;
