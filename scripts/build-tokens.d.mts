/** A Style Dictionary token as the component platform sees it (transformed). */
export interface ComponentToken {
  path: string[];
  name: string;
  $type?: string;
  type?: string;
  $value?: unknown;
  value?: unknown;
  isSource?: boolean;
  original?: { $value?: unknown; value?: unknown };
}

/**
 * Where a component holds another part: inside `selector`, the part's `tokens` take the place's values. A context:
 * `context` is the component's selector that gives them, `selector` the part's root, which takes them where it stands
 * on that component's own surface.
 */
export interface Place {
  component: string;
  place: string;
  selector: string;
  context?: string;
  part: string;
  tokens: string[];
  $description?: string;
}

/** A piece of a component a design draws on its own: its selector, its states (each with its selector, and the state it falls back to), and the schema's defaults for its box. */
export interface Unit {
  component: string;
  unit: string;
  selector: string;
  states: { name: string; selector: string; from?: string }[];
  defaults: Record<string, string>;
  /** The tokens of its box its parts draw too: each in `--_<component>-<unit>--<token>`, which the unit draws from. */
  shares: string[];
  /** The tokens no language writes but an app's theme may; a string is drawn until the app writes one, null falls back as any token does. */
  offers: Record<string, string | null>;
  $description?: string;
}

export const LAYER: 'mx.components';
export const PREFIX: 'mx';
export const SCHEMA_DIR: string;
export const LANGUAGES_DIR: string;
/** The language whose values stand where no `data-design-language` is written. */
export const DEFAULT_LANGUAGE: 'tactile';
export const INCLUDE: string[];
export const TRANSFORMS: string[];
/** Every scope where the design system's values can change: where the `$global` tokens are declared. */
export const SCOPES: string;
/** A language's scope, and theme and density scopes inside it. */
export function designLanguageScope(language: string): string;
/** Empty where `language` is in force (the nearest `data-design-language`, else the default), guaranteed-invalid elsewhere. */
export function languageSwitch(language: string): string;
/** The other way round: guaranteed-invalid where `language` is in force, empty elsewhere. */
export function languageSwitchOff(language: string): string;

/** Every component token (places included) with its type, description and whether it is `$global`, and the places. */
export function schema(): {
  tokens: Map<string, { type: string; description: string; global?: boolean; unit?: boolean }>;
  places: Place[];
  units: Unit[];
  descriptions: Map<string, string>;
  selectors: Map<string, string>;
  /** The roots that only lay out their children (`$layout`): contexts pass through them. */
  layouts: Set<string>;
};
/** The languages, the default one first. */
export function languages(): string[];
/** A language's value for every token, its references to its own tokens resolved; throws listing every token missing or unknown. */
export function languageValues(language: string): Map<string, unknown>;

/** `{radius.md}` becomes `radius.md`; null when the source value is not a plain reference. */
export function referenceOf(token: ComponentToken): string | null;
/** A language's transformed component tokens; throws on a missing reference or a `$type` mismatch. */
export function componentTokens(language?: string): Promise<ComponentToken[]>;
/** Renders one format of the default language ('mx/components-css' | 'mx/components-ts' | 'mx/components-json') in memory. */
export function render(format: 'mx/components-css' | 'mx/components-ts' | 'mx/components-json'): Promise<string>;
/** A language's `$global` tokens under its scope, the lines the default language writes the same left out. */
export function renderLanguage(language: string): Promise<string>;
/** The language switches on every language's root. */
export function renderSwitches(): string;
/** The whole token stylesheet: the `$global` tokens of the default language on every scope, the switches, then each other language's `$global` tokens under its own scope. */
export function renderCss(): Promise<string>;
/** On each component's root, every token of the component in its slot, read with the language's value as the fallback. */
export function renderSlots(): Promise<string>;
/** Inside each place, the part's slots pointing at the place's tokens, read with the language's value as the fallback. */
export function renderPlaces(): Promise<string>;
/** Every unit's paint: at rest, then in each state in the schema's order, from the unit's slots. */
export function renderUnits(): string;
