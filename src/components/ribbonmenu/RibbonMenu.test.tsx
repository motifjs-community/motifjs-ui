import { Component, reactive } from '@motifx/core';
import { afterEach, describe, expect, it } from 'vitest';
import { mountHost, tick } from '../../../tests/helpers';
import { commands } from '../../core/command-registry';
import { whenMeasured } from '../../core/measure';
import { uiLocale } from '../../core/ui-locale';
import { TextBox } from '../textbox/TextBox';
import { RibbonMenu } from './RibbonMenu';
import type { RibbonCommand } from './ribbon-command';
import type { RibbonTab } from './ribbon-tab';

let hosts: Component[] = [];

afterEach(async () => {
    await uiLocale.use('en');
    for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
    document.body.innerHTML = '';
});

async function settle() {
    for (let i = 0; i < 5; i++) await tick();
    await new Promise(r => setTimeout(r, 0));
}

async function make(props: Record<string, unknown> = {}) {
    let menu!: RibbonMenu;
    const host = mountHost(<RibbonMenu ref={(m: RibbonMenu) => (menu = m)} {...props} />);
    hosts.push(host);
    await settle();
    return menu;
}

const ran: string[] = [];

const tabs = (extra: { paste?: Partial<RibbonCommand>; picture?: Partial<RibbonTab> } = {}): RibbonTab[] => [
    {
        key: 'home',
        text: '&Home',
        groups: [
            {
                key: 'clipboard',
                text: 'Clipboard',
                more: () => ran.push('more:clipboard'),
                commands: [
                    { key: 'paste', text: 'Paste', glyph: 'file', size: 'large', type: 'split', menu: [{ text: 'Keep text only' }], click: () => ran.push('paste'), ...extra.paste },
                    { key: 'cut', text: 'Cut', glyph: 'trash', click: () => ran.push('cut') },
                    { key: 'copy', text: 'Copy', glyph: 'file', click: () => ran.push('copy') }
                ]
            },
            {
                key: 'font',
                text: 'Font',
                commands: [
                    { type: 'row', commands: [{ key: 'bold', text: 'Bold', glyph: 'pencil', type: 'toggle' }, { key: 'italic', text: 'Italic', glyph: 'pencil', type: 'toggle' }] },
                    { type: 'separator' },
                    { key: 'size', type: 'content', content: () => new Sheet('size') }
                ]
            }
        ]
    },
    { key: 'insert', text: '&Insert', groups: [{ text: 'Tables', commands: [{ key: 'table', text: 'Table', glyph: 'table', size: 'large' }] }] },
    { key: 'picture', text: '&Format', context: 'Picture', visible: false, groups: [{ text: 'Adjust', commands: [{ key: 'crop', text: 'Crop', glyph: 'split' }] }], ...extra.picture }
];

class Sheet extends Component<HTMLDivElement> {
    static made = 0;
    constructor(text: string) {
        super('div');
        this.element.className = 'sheet';
        this.element.textContent = text;
        Sheet.made++;
    }
}

const tab = (menu: RibbonMenu, key: string) => menu.element.querySelector<HTMLElement>(`.mx-ribbon-menu__tab[data-key="${key}"]`)!;
const shownTexts = (menu: RibbonMenu) => Array.from(menu.element.querySelectorAll<HTMLElement>('.mx-ribbon-menu__tab:not([hidden])')).map(t => t.textContent);
const shownPanel = (menu: RibbonMenu) => Array.from(menu.element.querySelectorAll<HTMLElement>('.mx-ribbon-menu__panel:not([hidden])'));
const press = (el: Element, key: string) => el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
const rightClick = (el: Element) => el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: 40, clientY: 40 }));
const menuItems = (menu: RibbonMenu) => Array.from(menu.element.querySelectorAll<HTMLElement>('.mx-popup:not([hidden]) > .mx-menu > .mx-menu__item'));
const menuNames = (menu: RibbonMenu) => menuItems(menu).map(i => i.querySelector('.mx-menu__label')!.textContent);

describe('RibbonMenu', () => {
    it('is an empty shell until it is given tabs, named by the kit until it is given a name', async () => {
        const menu = await make();
        expect(shownTexts(menu)).toEqual([]);
        const list = menu.element.querySelector('.mx-ribbon-menu__tabs')!;
        expect(list.getAttribute('role')).toBe('tablist');
        expect(list.getAttribute('aria-label')).toBe('Commands');
        menu.label = 'Editor';
        await settle();
        expect(list.getAttribute('aria-label')).toBe('Editor');
    });

    it('shows the first tab, makes a tab’s groups only when it is first shown, and keeps them', async () => {
        Sheet.made = 0;
        const told: string[] = [];
        const menu = await make({ items: tabs(), onSelectionChanged: (e: { previous: string; key: string }) => told.push(`${e.previous}>${e.key}`) });
        expect(shownTexts(menu)).toEqual(['Home', 'Insert']);
        expect(tab(menu, 'home').getAttribute('aria-selected')).toBe('true');
        expect(menu.element.querySelectorAll('.mx-ribbon-menu__panel').length).toBe(1);
        expect(Sheet.made).toBe(1);
        const panel = shownPanel(menu)[0];
        expect(panel.getAttribute('aria-labelledby')).toBe(tab(menu, 'home').id);
        expect(Array.from(panel.querySelectorAll('.mx-ribbon-menu__group-label')).map(l => l.textContent)).toEqual(['Clipboard', 'Font']);
        tab(menu, 'insert').click();
        await settle();
        expect(menu.value).toBe('insert');
        expect(shownPanel(menu)[0].textContent).toContain('Table');
        tab(menu, 'home').click();
        await settle();
        expect(shownPanel(menu)[0]).toBe(panel);
        expect(Sheet.made).toBe(1);
        expect(told).toEqual(['home>insert', 'insert>home']);
    });

    it('draws each command by its size and type, and runs it', async () => {
        ran.length = 0;
        const clicked: string[] = [];
        const menu = await make({ items: tabs(), onCommandClick: (e: { command: RibbonCommand }) => clicked.push(String(e.command.key)) });
        const large = menu.element.querySelector<HTMLElement>('.mx-ribbon-menu__command[data-ribbon-size="large"]')!;
        expect(large.querySelector('.mx-button__arrow')).not.toBeNull();
        (large.querySelector('.mx-button__main') as HTMLElement).click();
        (large.querySelector('.mx-button__arrow') as HTMLElement).click();
        const small = Array.from(menu.element.querySelectorAll<HTMLElement>('.mx-ribbon-menu__row > .mx-ribbon-menu__command'));
        expect(small.map(b => b.getAttribute('data-ribbon-size'))).toEqual(['small', 'small']);
        expect(small[0].textContent).toBe('');
        expect(small[0].getAttribute('aria-pressed')).toBe('false');
        small[0].click();
        await settle();
        expect(small[0].getAttribute('aria-pressed')).toBe('true');
        expect(menu.element.querySelector('.mx-ribbon-menu__separator')!.getAttribute('role')).toBe('separator');
        expect(menu.element.querySelector('.mx-ribbon-menu__content .sheet')!.textContent).toBe('size');
        expect(ran).toEqual(['paste']);
        expect(clicked).toEqual(['paste', 'bold']);
    });

    it('opens more options of a group from the button beside its name', async () => {
        ran.length = 0;
        const told: string[] = [];
        const menu = await make({ items: tabs(), onGroupMore: (e: { part: { element: HTMLElement } }) => told.push(e.part.element.className.includes('mx-ribbon-menu__more') ? 'more' : '?') });
        const more = menu.element.querySelectorAll<HTMLElement>('.mx-ribbon-menu__more');
        expect(more.length).toBe(1);
        expect(more[0].getAttribute('title') ?? more[0].getAttribute('aria-label')).toContain('Clipboard');
        more[0].click();
        expect(ran).toEqual(['more:clipboard']);
        expect(told).toEqual(['more']);
    });

    it('shows the tabs of a context in its color while it lasts, its name told and not shown, and follows live fields', async () => {
        const s = reactive({ picture: false, big: true, list: tabs() });
        s.list = tabs({ picture: { visible: () => s.picture }, paste: { size: () => (s.big ? 'large' : 'medium') } });
        const menu = await make({ items: () => s.list });
        // A tab that is not shown is out of the page.
        expect(menu.element.querySelector('.mx-ribbon-menu__tab[data-key="picture"]')).toBeNull();
        s.picture = true;
        await settle();
        expect(shownTexts(menu)).toEqual(['Home', 'Insert', 'Format']);
        expect(tab(menu, 'picture').getAttribute('data-context')).toBe('Picture');
        expect(tab(menu, 'picture').getAttribute('aria-description')).toBe('Picture');
        expect(menu.element.querySelector('.mx-ribbon-menu__tabs')!.textContent).not.toContain('Picture');
        s.big = false;
        await settle();
        expect(menu.element.querySelector('.mx-ribbon-menu__command[data-ribbon-size="large"]')).toBeNull();
    });

    it('moves between tabs with the arrows, into the commands with Down, between them with the arrows, and back with Escape', async () => {
        const menu = await make({ items: tabs({ picture: { visible: true } }) });
        tab(menu, 'home').focus();
        press(tab(menu, 'home'), 'ArrowRight');
        await settle();
        expect(document.activeElement).toBe(tab(menu, 'insert'));
        expect(menu.value).toBe('insert');
        press(tab(menu, 'insert'), 'End');
        await settle();
        expect(menu.value).toBe('picture');
        press(tab(menu, 'picture'), 'Home');
        await settle();
        expect(menu.value).toBe('home');
        press(tab(menu, 'home'), 'ArrowDown');
        const main = menu.element.querySelector<HTMLElement>('[data-ribbon-size="large"] > .mx-button__main')!;
        expect(document.activeElement).toBe(main);
        // One Tab stop in each group.
        const stops = Array.from(shownPanel(menu)[0].querySelectorAll<HTMLElement>('.mx-ribbon-menu__group button')).filter(b => b.tabIndex === 0);
        expect(stops.length).toBe(2);
        press(main, 'ArrowRight');
        expect(document.activeElement).toBe(menu.element.querySelector('[data-ribbon-size="large"] > .mx-button__arrow'));
        press(document.activeElement!, 'Escape');
        expect(document.activeElement).toBe(tab(menu, 'home'));
    });

    it('lets go of the panel of a tab that is gone, and asks before another tab shows', async () => {
        const s = reactive({ list: tabs() });
        const menu = await make({ items: () => s.list, onSelecting: (e: { key: string; cancel: boolean }) => (e.cancel = e.key === 'insert') });
        expect(menu.select('insert')).toBe(false);
        expect(menu.value).not.toBe('insert');
        const panel = shownPanel(menu)[0];
        s.list = s.list.filter(t => t.key !== 'home');
        await settle();
        expect(panel.isConnected).toBe(false);
        expect(shownTexts(menu)).toEqual(['Insert']);
    });

    it('switches between the classic and the simplified layout with the button at the end of the tabs, unless it is told not to show it', async () => {
        const told: string[] = [];
        const menu = await make({ items: tabs({ paste: { simple: false } }), onLayoutChanged: (e: { previous: string; layout: string }) => told.push(`${e.previous}>${e.layout}`) });
        expect(menu.element.getAttribute('data-layout')).toBe('classic');
        const button = menu.element.querySelector<HTMLElement>('.mx-ribbon-menu__switch')!;
        expect(button.getAttribute('title') ?? button.getAttribute('aria-label')).toBe('Show the simplified layout');
        button.click();
        await settle();
        await whenMeasured(menu);
        expect(menu.layout).toBe('simple');
        expect(menu.element.getAttribute('data-layout')).toBe('simple');
        expect(menu.element.querySelector('[data-ribbon-size="large"].mx-ribbon-menu__command:not(.mx-ribbon-menu__fold)')).toBeNull();
        expect(menu.element.querySelector('.mx-ribbon-menu__command[data-simple-hidden]')!.textContent).toContain('Paste');
        expect(told).toEqual(['classic>simple']);
        menu.layoutSwitch = false;
        await settle();
        expect(button.isConnected).toBe(false);
    });

    it('gives way when the commands do not fit: the least important group first, folded into one button that opens the group', async () => {
        const items = tabs();
        (items[0].groups as unknown as { priority?: number }[])[0].priority = 1;
        const menu = await make({ items });
        const panel = shownPanel(menu)[0];
        const groups = () => Array.from(panel.querySelectorAll<HTMLElement>(':scope > .mx-ribbon-menu__group'));
        // A room of 300 pixels that holds the commands once one group is folded.
        Object.defineProperty(panel, 'clientWidth', { configurable: true, get: () => 300 });
        Object.defineProperty(panel, 'scrollWidth', { configurable: true, get: () => (panel.querySelector('[data-folded]') ? 280 : 400) });
        menu.adaptive = false;
        await settle();
        menu.adaptive = true;
        await settle();
        await whenMeasured(menu);
        expect(groups().map(g => g.hasAttribute('data-folded'))).toEqual([false, true]);
        const fold = groups()[1].querySelector<HTMLElement>('.mx-ribbon-menu__fold')!;
        expect(fold.textContent).toContain('Font');
        expect(fold.getAttribute('aria-expanded')).toBe('false');
        fold.click();
        await settle();
        const popup = groups()[1].querySelector<HTMLElement>('.mx-ribbon-menu__drop')!;
        expect(fold.getAttribute('aria-expanded')).toBe('true');
        expect(popup.querySelector('.mx-ribbon-menu__group-label')!.textContent).toBe('Font');
        fold.click();
        await settle();
        expect(groups()[1].querySelector(':scope > .mx-ribbon-menu__group-inner')).not.toBeNull();
        expect(fold.getAttribute('aria-expanded')).toBe('false');
    });

    it('shows only the tabs when told, a tab opening the commands over the page until a command, Escape or a click elsewhere', async () => {
        ran.length = 0;
        const told: string[] = [];
        const menu = await make({ items: tabs(), display: 'tabs', onDisplayChanged: (e: { display: string }) => told.push(e.display) });
        expect(menu.element.getAttribute('data-display')).toBe('tabs');
        expect(menu.isOpenOver).toBe(false);
        tab(menu, 'insert').click();
        await settle();
        expect(menu.isOpenOver).toBe(true);
        expect(menu.value).toBe('insert');
        document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        expect(menu.isOpenOver).toBe(false);
        tab(menu, 'home').click();
        await settle();
        menu.element.querySelector<HTMLElement>('[data-ribbon-size="medium"]')!.click();
        expect(ran).toEqual(['cut']);
        expect(menu.isOpenOver).toBe(false);
        // A double-click on a tab shows the commands always again.
        tab(menu, 'home').dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
        await settle();
        expect(menu.display).toBe('always');
        expect(told).toEqual(['always']);
        expect(menu.customization.display).toBe('always');
    });

    it('hides behind a strip when told, the strip opening the whole menu over the page', async () => {
        const menu = await make({ items: tabs(), display: 'auto' });
        const strip = menu.element.querySelector<HTMLElement>('.mx-ribbon-menu__reveal')!;
        expect(strip.getAttribute('aria-label')).toBe('Show the commands');
        expect(strip.getAttribute('aria-expanded')).toBe('false');
        strip.click();
        await settle();
        expect(menu.isOpenOver).toBe(true);
        expect(strip.getAttribute('aria-expanded')).toBe('true');
        press(tab(menu, 'home'), 'Escape');
        expect(menu.isOpenOver).toBe(false);
    });

    it('has a button before the tabs, the app’s content at their ends, and quick commands the user can add to', async () => {
        const told: string[] = [];
        const saved: string[] = [];
        const end = new Sheet('search');
        const menu = await make({
            items: tabs(),
            appButton: '&File',
            barEnd: end,
            quickCommands: [{ key: 'save', text: 'Save', glyph: 'save', click: () => saved.push('save') }],
            onAppButton: () => told.push('app'),
            onCustomized: (e: { customization: { quick?: string[] } }) => told.push(`quick:${(e.customization.quick ?? []).join(',')}`)
        });
        const app = menu.element.querySelector<HTMLElement>('.mx-ribbon-menu__app')!;
        expect(app.textContent).toBe('File');
        expect(app.getAttribute('aria-keyshortcuts')).toContain('F');
        app.click();
        expect(menu.element.querySelector('.mx-ribbon-menu__bar-end .sheet')).not.toBeNull();
        const quick = () => Array.from(menu.element.querySelectorAll<HTMLElement>('.mx-ribbon-menu__quick:not([hidden]) > .mx-button'));
        expect(quick().map(b => b.getAttribute('title'))).toEqual(['Save']);
        quick()[0].click();
        expect(saved).toEqual(['save']);
        // The user adds Cut from its context menu.
        rightClick(menu.element.querySelector('[data-ribbon-size="medium"]')!);
        await settle();
        expect(menuNames(menu)).toEqual(['Add to the quick commands', 'Hide “Cut”', 'Move earlier', 'Move later', 'Hide the “Clipboard” group', 'Move the group earlier', 'Move the group later', 'Layout', 'Show the commands', 'Quick commands']);
        menuItems(menu)[0].click();
        await settle();
        expect(quick().map(b => b.getAttribute('title'))).toEqual(['Save', 'Cut']);
        expect(told).toEqual(['app', 'quick:home/clipboard/cut']);
    });

    it('lets the app add its own commands to the menu of the right button, or keep it closed, even when not customizable', async () => {
        const seen: (string | null)[] = [];
        const menu = await make({
            items: tabs(),
            onCustomMenuOpening: (e: { path: string | null; items: { text: string }[]; cancel: boolean }) => {
                seen.push(e.path);
                if (e.path === 'insert') e.cancel = true;
                else e.items.unshift({ text: 'Add to the toolbar' });
            }
        });
        rightClick(menu.element.querySelector('[data-ribbon-size="medium"]')!);
        await settle();
        expect(menuNames(menu)[0]).toBe('Add to the toolbar');
        expect(menuNames(menu)[1]).toBe('Add to the quick commands');
        press(menuItems(menu)[0], 'Escape');
        await settle();
        const closed = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: 40, clientY: 40 });
        tab(menu, 'insert').dispatchEvent(closed);
        expect(closed.defaultPrevented).toBe(false);
        menu.customizable = false;
        rightClick(tab(menu, 'home'));
        await settle();
        expect(menuNames(menu)).toEqual(['Add to the toolbar']);
        expect(seen).toEqual(['home/clipboard/cut', 'insert', 'home']);
    });

    it('takes back what the user changed: hidden and moved groups and commands, quick commands, layout', async () => {
        const menu = await make({ items: tabs(), customization: { hidden: ['home/clipboard/copy'], order: { home: ['font', 'clipboard'], 'home/clipboard': ['cut', 'paste'] }, quick: ['home/clipboard/cut'], layout: 'simple' } });
        const panel = shownPanel(menu)[0];
        expect(Array.from(panel.querySelectorAll('.mx-ribbon-menu__group-label')).map(l => l.textContent)).toEqual(['Font', 'Clipboard']);
        const clipboard = panel.querySelectorAll<HTMLElement>(':scope > .mx-ribbon-menu__group')[1];
        // The command the user hid is kept out of sight.
        const commands = () => Array.from(clipboard.querySelectorAll<HTMLElement>('.mx-ribbon-menu__commands > .mx-ribbon-menu__command')).map(b => b.textContent || b.getAttribute('title'));
        expect(commands()).toEqual(['Cut', 'Paste']);
        menu.customization = {};
        await settle();
        expect(commands()).toContain('Copy');
        menu.customization = { hidden: ['home/clipboard/copy'], order: { home: ['font', 'clipboard'], 'home/clipboard': ['cut', 'paste'] }, quick: ['home/clipboard/cut'], layout: 'simple' };
        await settle();
        expect(menu.layout).toBe('simple');
        expect(menu.element.querySelectorAll('.mx-ribbon-menu__quick:not([hidden]) > .mx-button').length).toBe(1);
        expect(menu.findCommand('home/clipboard/paste')!.text).toBe('Paste');
        // Moving a command from the context menu.
        rightClick(clipboard.querySelector('.mx-ribbon-menu__command')!);
        await settle();
        menuItems(menu).find(i => i.textContent!.includes('Move later'))!.click();
        await settle();
        expect(menu.customization.order!['home/clipboard']).toEqual(['paste', 'cut']);
    });

    const sales = (): RibbonTab[] => [
        { key: 'home', text: 'Home', groups: [{ key: 'home', text: 'Home', commands: [{ key: 'x', text: 'X' }] }] },
        { key: 'sales', text: 'Sales', groups: [{ key: 'sales', text: 'Sales', commands: [{ key: 'a', text: 'A' }, { key: 'b', text: 'B' }, { key: 'c', text: 'C' }] }] }
    ];
    const panelCommands = (menu: RibbonMenu) => Array.from(shownPanel(menu)[0].querySelectorAll<HTMLElement>('.mx-ribbon-menu__commands > .mx-ribbon-menu__command:not([hidden])')).map(b => b.textContent);

    it('draws a tab shown after the first with the user’s changes: its hidden commands out of sight, the others in their order', async () => {
        const menu = await make({ items: sales(), customization: { hidden: ['sales/sales/b'], order: { 'sales/sales': ['c', 'a'] } } });
        tab(menu, 'sales').click();
        await settle();
        expect(panelCommands(menu)).toEqual(['C', 'A']);
        tab(menu, 'home').click();
        await settle();
        tab(menu, 'sales').click();
        await settle();
        expect(panelCommands(menu)).toEqual(['C', 'A']);
    });

    it('undoes all changes back to the layout and the display the app gave, as without a customization', async () => {
        const told: string[] = [];
        const menu = await make({
            items: sales(),
            customization: { layout: 'simple', display: 'tabs', hidden: ['home/home/x'] },
            onCustomized: (e: { customization: object }) => told.push(JSON.stringify(e.customization)),
            onLayoutChanged: (e: { previous: string; layout: string }) => told.push(`${e.previous}>${e.layout}`),
            onDisplayChanged: (e: { previous: string; display: string }) => told.push(`${e.previous}>${e.display}`)
        });
        expect([menu.element.getAttribute('data-layout'), menu.element.getAttribute('data-display')]).toEqual(['simple', 'tabs']);
        const undo = async (m: RibbonMenu) => {
            rightClick(tab(m, 'home'));
            await settle();
            menuItems(m).find(i => i.textContent === 'Undo all changes')!.click();
            await settle();
        };
        await undo(menu);
        expect(menu.customization).toEqual({});
        expect([menu.layout, menu.display]).toEqual(['classic', 'always']);
        expect([menu.element.getAttribute('data-layout'), menu.element.getAttribute('data-display')]).toEqual(['classic', 'always']);
        expect(told).toEqual(['simple>classic', 'tabs>always', '{}']);
        // The app's own layout and display come back, read again from a function.
        const own = reactive({ layout: 'simple' });
        const given = await make({ items: sales(), layout: () => own.layout, display: 'auto', customization: { layout: 'classic', display: 'always', hidden: ['home/home/x'] } });
        expect([given.layout, given.display]).toEqual(['classic', 'always']);
        await undo(given);
        expect([given.layout, given.display]).toEqual(['simple', 'auto']);
        own.layout = 'classic';
        await settle();
        expect(given.layout).toBe('classic');
        // An app that forgets the saved changes gives the layout back too.
        given.customization = { layout: 'simple' };
        await settle();
        expect(given.layout).toBe('simple');
        given.customization = {};
        await settle();
        expect(given.layout).toBe('classic');
    });

    it('shows key hints on Alt: a letter on each tab, then on each command of the tab it presses', async () => {
        ran.length = 0;
        const menu = await make({ items: tabs() });
        const hints = () => Array.from(menu.element.querySelectorAll<HTMLElement>('.mx-ribbon-menu__hint:not([hidden])')).map(h => h.textContent);
        tab(menu, 'home').focus();
        document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Alt', bubbles: true }));
        document.body.dispatchEvent(new KeyboardEvent('keyup', { key: 'Alt', bubbles: true }));
        // jsdom has no layout: the hints are drawn for elements with a size.
        expect(menu.element.querySelector('.mx-ribbon-menu__hints')).not.toBeNull();
        expect(hints()).toEqual([]);
        // Typed before the letters are laid out, Escape waits for them, then ends the hints.
        document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        await whenMeasured(menu);
        expect(menu.element.querySelector('.mx-ribbon-menu__hints')).toBeNull();
        // An F10 a command of the page takes is the command's; without the command it shows the hints.
        let stepped = 0;
        const stop = commands.add({ key: 'test-step', scope: menu, shortcut: 'F10', run: () => void stepped++ });
        tab(menu, 'home').focus();
        document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', bubbles: true, cancelable: true }));
        expect(stepped).toBe(1);
        expect(menu.element.querySelector('.mx-ribbon-menu__hints')).toBeNull();
        stop();
        document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', bubbles: true, cancelable: true }));
        expect(menu.element.querySelector('.mx-ribbon-menu__hints')).not.toBeNull();
        document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        await whenMeasured(menu);
        menu.keyHints = false;
        await settle();
        document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', bubbles: true }));
        expect(menu.element.querySelector('.mx-ribbon-menu__hints')).toBeNull();
    });

    it('ends the key hints on the button before the tabs, goes on to commands from a tab only, and names a field by its label', async () => {
        const told: string[] = [];
        const items = tabs();
        (items[0].groups as unknown as { commands: RibbonCommand[] }[])[1].commands.push({ key: 'width', type: 'content', content: () => new TextBox({ label: '&Width' }) });
        // Every part has a size, so the hints are drawn.
        const proto = HTMLElement.prototype;
        const original = proto.getBoundingClientRect;
        proto.getBoundingClientRect = () => ({ x: 0, y: 0, left: 0, top: 0, right: 20, bottom: 20, width: 20, height: 20, toJSON: () => ({}) }) as DOMRect;
        try {
            const menu = await make({ items, appButton: '&File', onAppButton: () => told.push('app') });
            const shown = () => Array.from(menu.element.querySelectorAll<HTMLElement>('.mx-ribbon-menu__hint:not([hidden])')).map(h => h.textContent);
            const key = (k: string) => document.body.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
            const alt = () => {
                key('Alt');
                document.body.dispatchEvent(new KeyboardEvent('keyup', { key: 'Alt', bubbles: true }));
            };
            const drawn = async () => {
                await settle();
                await whenMeasured(menu);
                await settle();
            };
            tab(menu, 'home').focus();
            alt();
            await drawn();
            expect(shown()).toEqual(['F', 'H', 'I']);
            // What the button before the tabs opens (an app menu) has keys of its own: the hints end.
            key('f');
            await drawn();
            expect(told).toEqual(['app']);
            expect(shown()).toEqual([]);
            expect(menu.hints.active).toBe(false);
            alt();
            await drawn();
            key('h');
            await drawn();
            // The tab's commands are laid out, then their hints drawn.
            await drawn();
            // The field with no text of its command is named by its label, with the access key it gives.
            expect(shown()).toEqual(['P', 'C1', 'C2', 'C3', 'B', 'I', 'W']);
            key('Escape');
            await drawn();
            expect(shown()).toEqual(['F', 'H', 'I']);
            key('Escape');
            expect(menu.hints.active).toBe(false);
        } finally {
            proto.getBoundingClientRect = original;
        }
    });

    it('types the keys pressed before the letters are laid out once they are: Alt, H and P in one go press Paste', async () => {
        ran.length = 0;
        const proto = HTMLElement.prototype;
        const original = proto.getBoundingClientRect;
        proto.getBoundingClientRect = () => ({ x: 0, y: 0, left: 0, top: 0, right: 20, bottom: 20, width: 20, height: 20, toJSON: () => ({}) }) as DOMRect;
        try {
            const menu = await make({ items: tabs() });
            const key = (k: string) => document.body.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
            tab(menu, 'home').focus();
            key('Alt');
            document.body.dispatchEvent(new KeyboardEvent('keyup', { key: 'Alt', bubbles: true }));
            // Nothing is laid out yet: the keys are the hints' all the same, and wait.
            expect(key('h')).toBe(false);
            expect(key('p')).toBe(false);
            for (let i = 0; i < 4; i++) {
                await whenMeasured(menu);
                await settle();
            }
            expect(ran).toEqual(['paste']);
            expect(menu.hints.active).toBe(false);
        } finally {
            proto.getBoundingClientRect = original;
        }
    });

    it('gives a gallery its choices in a row and all of them in a grid, the chosen one marked', async () => {
        const told: string[] = [];
        const s = reactive({ style: 'b' });
        const items = tabs();
        (items[1].groups as unknown as { commands: RibbonCommand[] }[])[0].commands = [
            { key: 'styles', type: 'gallery', text: 'Styles', columns: 2, value: () => s.style, items: [{ key: 'a', text: 'A' }, { key: 'b', text: 'B' }, { key: 'c', text: 'C' }], click: e => told.push(String(e.item?.key)) }
        ];
        const menu = await make({ items, value: 'insert' });
        const gallery = menu.element.querySelector<HTMLElement>('.mx-ribbon-menu__gallery')!;
        const row = Array.from(gallery.querySelectorAll<HTMLElement>('.mx-ribbon-menu__gallery-row > .mx-ribbon-menu__tile'));
        expect(row.map(t => t.textContent)).toEqual(['A', 'B']);
        expect(row.map(t => t.getAttribute('aria-pressed'))).toEqual(['false', 'true']);
        // The grid is in the gallery's popup, in the page once it opens.
        gallery.querySelector<HTMLElement>('.mx-ribbon-menu__gallery-open')!.click();
        await settle();
        const grid = Array.from(gallery.querySelectorAll<HTMLElement>('.mx-ribbon-menu__gallery-grid > .mx-ribbon-menu__tile'));
        expect(grid.map(t => t.textContent)).toEqual(['A', 'B', 'C']);
        grid[2].click();
        s.style = 'c';
        await settle();
        expect(told).toEqual(['c']);
        gallery.querySelector<HTMLElement>('.mx-ribbon-menu__gallery-open')!.click();
        await settle();
        expect(Array.from(gallery.querySelectorAll<HTMLElement>('.mx-ribbon-menu__gallery-grid > .mx-ribbon-menu__tile')).map(t => t.getAttribute('aria-pressed'))).toEqual(['false', 'false', 'true']);
    });

    it('gives each gallery tile its own icon: a function is called again, a component given as is goes to the grid', async () => {
        const kept = new Component('i');
        const items = tabs();
        (items[1].groups as unknown as { commands: RibbonCommand[] }[])[0].commands = [
            { key: 'styles', type: 'gallery', text: 'Styles', columns: 2, items: [{ key: 'a', text: 'A', icon: () => <svg class="drawn" /> }, { key: 'b', text: 'B', icon: kept }] }
        ];
        const menu = await make({ items, value: 'insert' });
        const gallery = menu.element.querySelector<HTMLElement>('.mx-ribbon-menu__gallery')!;
        const tiles = (place: string) => Array.from(gallery.querySelectorAll<HTMLElement>(`.mx-ribbon-menu__gallery-${place} > .mx-ribbon-menu__tile`));
        const [rowA, rowB] = tiles('row');
        gallery.querySelector<HTMLElement>('.mx-ribbon-menu__gallery-open')!.click();
        await settle();
        const [gridA, gridB] = tiles('grid');
        const drawn = [rowA.querySelector('svg.drawn'), gridA.querySelector('svg.drawn')];
        expect(drawn[0]).not.toBeNull();
        expect(drawn[1]).not.toBeNull();
        expect(drawn[0]).not.toBe(drawn[1]);
        expect(rowB.contains(kept.element)).toBe(false);
        expect(gridB.contains(kept.element)).toBe(true);
    });

    it('names a gallery tile by its text alone: the icon is a picture of the choice, hidden from assistive technology', async () => {
        const items = tabs();
        (items[1].groups as unknown as { commands: RibbonCommand[] }[])[0].commands = [
            { key: 'styles', type: 'gallery', text: 'Styles', items: [{ key: 'a', text: 'Normal', icon: () => <span class="preview">Aa</span> }] }
        ];
        const menu = await make({ items, value: 'insert' });
        const tile = menu.element.querySelector<HTMLElement>('.mx-ribbon-menu__gallery-row > .mx-ribbon-menu__tile')!;
        expect(tile.getAttribute('aria-label')).toBe('Normal');
        expect(tile.querySelector('.preview')!.getAttribute('aria-hidden')).toBe('true');
    });

    it('turns compact when it is narrow: a tab picker in place of the tabs, the simplified layout', async () => {
        const menu = await make({ items: tabs() });
        Object.defineProperty(menu.element, 'clientWidth', { configurable: true, get: () => 320 });
        menu.adaptive = false;
        await settle();
        await whenMeasured(menu);
        expect(menu.isCompact).toBe(true);
        expect(menu.element.hasAttribute('data-compact')).toBe(true);
        expect(menu.element.getAttribute('data-layout')).toBe('simple');
        expect(menu.layout).toBe('classic');
        const picker = menu.element.querySelector<HTMLElement>('.mx-ribbon-menu__picker')!;
        expect(picker.textContent).toContain('Home');
    });

    it('adds, removes, moves and changes tabs, groups and commands by path, never changing what it was given', async () => {
        const given = tabs();
        const snapshot = JSON.stringify(given);
        const told: number[] = [];
        const menu = await make({ items: given, onItemsChanged: (e: { items: RibbonTab[] }) => told.push(e.items.length) });
        const cutButton = () => shownPanel(menu)[0].querySelectorAll<HTMLElement>('.mx-ribbon-menu__commands > .mx-ribbon-menu__command')[1];
        const before = cutButton();
        const labels = () => Array.from(shownPanel(menu)[0].querySelectorAll('.mx-ribbon-menu__group-label')).map(l => l.textContent);
        const names = (group: number) => Array.from(shownPanel(menu)[0].querySelectorAll<HTMLElement>(':scope > .mx-ribbon-menu__group')[group].querySelectorAll<HTMLElement>('.mx-ribbon-menu__commands > .mx-ribbon-menu__command')).map(b => b.querySelector('.mx-button__text')?.textContent || b.getAttribute('title'));

        expect(menu.addCommand('home/clipboard', { key: 'copylook', text: 'Copy look', glyph: 'eyedropper' })).toBe(true);
        await settle();
        expect(names(0)).toEqual(['Paste', 'Cut', 'Copy', 'Copy look']);
        // The commands already made stay the same buttons.
        expect(cutButton()).toBe(before);
        expect(menu.addGroup('home', { key: 'styles', text: 'Styles', commands: [{ key: 'normal', text: 'Normal' }] }, 1)).toBe(true);
        await settle();
        expect(labels()).toEqual(['Clipboard', 'Styles', 'Font']);
        expect(menu.update('home/clipboard/cut', { text: 'Cut out' })).toBe(true);
        await settle();
        expect(names(0)).toEqual(['Paste', 'Cut out', 'Copy', 'Copy look']);
        expect(menu.move('home/clipboard/copy', 0)).toBe(true);
        await settle();
        expect(names(0)).toEqual(['Copy', 'Paste', 'Cut out', 'Copy look']);
        expect(menu.move('home/styles/normal', 0, 'home/clipboard')).toBe(true);
        await settle();
        expect(names(0)[0]).toBe('Normal');
        expect(menu.remove('home/styles')).toBe(true);
        await settle();
        expect(labels()).toEqual(['Clipboard', 'Font']);
        expect(menu.addTab({ key: 'review', text: '&Review', groups: [] }, 1)).toBe(true);
        await settle();
        expect(shownTexts(menu)).toEqual(['Home', 'Review', 'Insert']);
        expect(menu.remove('home/nothing/here')).toBe(false);
        expect(menu.findCommand('home/clipboard/cut')!.text).toBe('Cut out');
        expect(menu.findGroup('home/font')!.text).toBe('Font');
        expect(JSON.stringify(given)).toBe(snapshot);
        expect(told.length).toBe(7);
    });

    it('keeps its tabs, groups and commands when they change: a command changed by path is the same button', async () => {
        const menu = await make({ items: tabs() });
        const tabNodes = () => Array.from(menu.element.querySelectorAll<HTMLElement>('.mx-ribbon-menu__tab'));
        const groupNodes = () => Array.from(shownPanel(menu)[0].querySelectorAll<HTMLElement>(':scope > .mx-ribbon-menu__group'));
        const commandNodes = () => Array.from(shownPanel(menu)[0].querySelectorAll<HTMLElement>('.mx-ribbon-menu__commands > .mx-ribbon-menu__command'));
        const allTabs = tabNodes();
        const [home, insert] = allTabs;
        const groups = groupNodes();
        const commands = commandNodes();
        const cut = commands[1];

        menu.update('home/clipboard/cut', { text: 'Cut out' });
        await settle();
        expect(commandNodes()).toEqual(commands);
        expect(cut.querySelector('.mx-button__text')?.textContent || cut.getAttribute('title')).toBe('Cut out');
        menu.move('home/clipboard/cut', 0);
        await settle();
        expect(commandNodes()[0]).toBe(cut);
        menu.update('home/clipboard', { text: 'Board' });
        await settle();
        expect(groupNodes()).toEqual(groups);
        menu.addTab({ key: 'review', text: '&Review', groups: [] }, 0);
        await settle();
        expect(tabNodes()[1]).toBe(home);
        expect(tabNodes()[2]).toBe(insert);
        menu.remove('review');
        await settle();
        expect(tabNodes()).toEqual(allTabs);
        expect(groupNodes()).toEqual(groups);
    });

    it('barStart comes first in the tab row, and may change or go away', async () => {
        const s = reactive({ part: 'one' as string | null });
        const menu = await make({ items: tabs(), appButton: 'File', barStart: () => (s.part ? new Sheet(s.part) : null), barEnd: new Sheet('end') });
        const bar = () => Array.from(menu.element.querySelector('.mx-ribbon-menu__bar')!.children).map(el => el.className.split('__')[1]);
        const start = () => menu.element.querySelector('.mx-ribbon-menu__bar-start')?.textContent;
        expect(bar().slice(0, 2)).toEqual(['bar-start', 'app']);
        expect(start()).toBe('one');
        s.part = 'two';
        await settle();
        expect(start()).toBe('two');
        s.part = null;
        await settle();
        expect(bar()[0]).toBe('app');
        menu.barStart = new Sheet('three');
        await settle();
        expect(bar()[0]).toBe('bar-start');
        expect(start()).toBe('three');
    });

    it('holds changes by path between beginUpdate and endUpdate, and applies them at once', async () => {
        const told: number[] = [];
        const menu = await make({ items: tabs(), onItemsChanged: (e: { items: RibbonTab[] }) => told.push(e.items.length) });
        menu.beginUpdate();
        menu.addTab({ key: 'a', text: 'A', groups: [] });
        menu.addTab({ key: 'b', text: 'B', groups: [] });
        menu.remove('insert');
        await settle();
        expect(shownTexts(menu)).toEqual(['Home', 'Insert']);
        expect(told).toEqual([]);
        menu.endUpdate();
        await settle();
        expect(shownTexts(menu)).toEqual(['Home', 'A', 'B']);
        expect(told).toEqual([4]);
    });
});
