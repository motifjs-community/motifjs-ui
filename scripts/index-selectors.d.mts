/** Whether the browser tries a selector only on elements that have something its last compound names. */
export function isIndexed(text: string): boolean;
/** One selector as the selectors to ship for it: itself when it is indexed or cannot be written out unchanged. */
export function indexSelector(text: string): string[];
/** A stylesheet with its selectors written so that the browser can index them. */
export function indexSelectors(css: string): string;
/** The same for a build that takes the CSS from the source (the docs): its pages are as fast as an app's. */
export const indexSelectorsPlugin: import('postcss').Plugin;
