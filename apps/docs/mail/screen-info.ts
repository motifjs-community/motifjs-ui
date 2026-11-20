import type { RibbonTab } from '@motifx-community/ui';

/** What a screen gives the frame while it is shown: its tabs of the ribbon, the search at the top and the text of the status bar. */
export interface ScreenInfo {
    tabs: RibbonTab[];
    searchHint: string;
    query: () => string;
    search: (text: string) => void;
    status: () => string;
}
