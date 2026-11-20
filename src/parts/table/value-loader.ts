import type { ValuesResult } from './values-result';

/** Asks for a part of a field's values; `search` is the text of the list's search box. */
export type ValueLoader = (request: { search: string; skip: number; take: number; signal: AbortSignal }) => Promise<ValuesResult>;
