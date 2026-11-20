import type { RibbonGroup } from '@motifx-community/ui';
import { AppSettings, DESIGN_LANGUAGES } from '../AppSettings';
import { DensityIcon, MoonIcon, PaletteIcon, SunIcon } from '../icons';

/** The groups every screen's View tab ends with: the theme, the density and the design language of the whole app. */
export function lookGroups(settings: AppSettings): RibbonGroup[] {
    return [
        {
            key: 'look-theme',
            text: 'Theme',
            icon: SunIcon,
            priority: -1,
            commands: [
                { key: 'theme-light', text: 'Light', icon: SunIcon, type: 'toggle', pressed: () => settings.theme === 'light', click: () => (settings.theme = 'light') },
                { key: 'theme-dark', text: 'Dark', icon: MoonIcon, type: 'toggle', pressed: () => settings.theme === 'dark', click: () => (settings.theme = 'dark') },
                { key: 'theme-system', text: 'System', glyph: 'eye-open', type: 'toggle', pressed: () => settings.theme === 'system', click: () => (settings.theme = 'system') }
            ]
        },
        {
            key: 'look-density',
            text: 'Density',
            icon: DensityIcon,
            priority: -1,
            commands: [{ key: 'compact', text: 'Compact', icon: DensityIcon, size: 'large', type: 'toggle', hint: 'Fit more on the screen', pressed: () => settings.compact, click: () => (settings.compact = !settings.compact) }]
        },
        {
            key: 'look-language',
            text: 'Design language',
            icon: PaletteIcon,
            priority: -2,
            commands: [
                {
                    key: 'design-language',
                    type: 'gallery',
                    text: 'Design language',
                    columns: 3,
                    value: () => settings.designLanguage,
                    items: DESIGN_LANGUAGES.map(l => ({ key: l.id, text: l.text, icon: () => <span class="ml-language-tile">{l.text.slice(0, 2)}</span> })),
                    click: e => {
                        if (e.item) settings.designLanguage = e.item.key as typeof settings.designLanguage;
                    }
                }
            ]
        }
    ];
}
