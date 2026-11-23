import { reactive } from '@motifx/core';
import {
    defaultDesignLanguage,
    designLanguages,
    getDensity,
    getDesignLanguage,
    getTheme,
    setDensity,
    setDesignLanguage,
    setTheme,
    type DesignLanguageName,
    type ThemeChoice
} from '@motifx-community/design-system';

/** Every design language the design system ships, the default one first, with the name a person reads. */
export const DESIGN_LANGUAGES: { id: DesignLanguageName | 'default'; text: string }[] = [defaultDesignLanguage, ...designLanguages.filter((id) => id !== defaultDesignLanguage)].map((id) => ({
    id: id === defaultDesignLanguage ? 'default' : id,
    text: id
        .split('-')
        .map((word) => word[0].toUpperCase() + word.slice(1))
        .join(' ')
}));

function store(key: string, value: string | null): void {
    try {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
    } catch {
        // A closed storage keeps the choice until the page is closed.
    }
}

/** The look of the studio: theme, density and design language, kept with the same keys as the docs site, so both look alike. */
export class Look {
    readonly state = reactive({
        theme: getTheme(),
        compact: getDensity() === 'compact',
        designLanguage: getDesignLanguage()
    });

    get theme(): ThemeChoice {
        return this.state.theme;
    }
    set theme(id: ThemeChoice) {
        this.state.theme = id;
        setTheme(id);
        store('mx-docs-theme', id === 'system' ? null : id);
    }

    get compact(): boolean {
        return this.state.compact;
    }
    set compact(on: boolean) {
        this.state.compact = on;
        setDensity(on ? 'compact' : 'default');
        store('mx-docs-density', on ? 'compact' : null);
    }

    get designLanguage(): DesignLanguageName | 'default' {
        return this.state.designLanguage;
    }
    set designLanguage(id: DesignLanguageName | 'default') {
        this.state.designLanguage = id;
        setDesignLanguage(id);
        store('mx-docs-design-language', id === 'default' ? null : id);
    }
}
