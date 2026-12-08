import { uiLocale } from '../../core/ui-locale';

/** The texts of the kit's language packs a toolbox writes. */
export type ToolboxTextKey = 'toolbox' | 'toolboxSearch' | 'toolboxNoMatches';

/** A text of the toolbox in the kit's language (`uiLocale`). */
export function toolboxText(key: ToolboxTextKey): string {
  return uiLocale.strings[key];
}
