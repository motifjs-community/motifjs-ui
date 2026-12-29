import { Component, errorHandler, reactive, type ComponentBase } from '@motifx/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountHost, tick } from '../../../tests/helpers';
import { measureNow } from '../../core/measure';
import type { MenuItemClickEventArgs } from '../../parts/menu/menu-item-click-event-args';
import { attachContextMenu } from './attach-context-menu';
import { ContextMenu } from './ContextMenu';
import { dataKinds } from '../../../tests/data-kinds';
import type { MenuItem } from '../../parts/menu/menu-item';

let hosts: Component[] = [];

afterEach(async () => {
  for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
  document.body.innerHTML = '';
});

function page(...children: Parameters<typeof mountHost>) {
  const host = mountHost(...children);
  hosts.push(host);
  return host;
}

async function settle() {
  for (let i = 0; i < 5; i++) await tick();
}

// An open menu hears scrolls once core reports it mounted: a task later.
const mounted = () => new Promise((resolve) => setTimeout(resolve, 0));

function press(key: string, init: KeyboardEventInit = {}) {
  const target = (document.activeElement as HTMLElement) ?? document.body;
  const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(e);
  return e.defaultPrevented;
}

function rightClick(target: Element, x = 40, y = 60) {
  const e = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: x, clientY: y });
  target.dispatchEvent(e);
  return e.defaultPrevented;
}

const popupOf = (m: ContextMenu) => m.element.querySelector<HTMLElement>('.mx-popup');
const shown = (m: ContextMenu) => !!popupOf(m) && !popupOf(m)!.hidden;
const items = (m: ContextMenu) => Array.from(popupOf(m)!.querySelectorAll<HTMLButtonElement>(':scope > .mx-menu > .mx-menu__item'));
const names = (m: ContextMenu) => items(m).map((i) => i.querySelector('.mx-menu__label')!.textContent);

function List() {
  return (
    <ul class="rows" tabindex="0">
      <li data-id="1" tabindex="-1">
        One
      </li>
      <li data-id="2" tabindex="-1">
        Two
      </li>
    </ul>
  );
}

describe('ContextMenu', () => {
  it('opens at the pointer on a right-click of its target, from JSX', async () => {
    const log: string[] = [];
    let menu!: ContextMenu;
    let list!: Component<HTMLUListElement>;
    page(
      <div>
        <List ref={(c: Component<HTMLUListElement>) => (list = c)} />
        <ContextMenu ref={(m: ContextMenu) => (menu = m)} target={() => list} label="Row" items={[{ text: '&Copy', shortcut: 'Ctrl+C', click: () => void log.push('copy') }, { text: 'Delete' }]} />
      </div>,
    );
    await settle();
    expect(menu.target).toBe(list);
    expect(menu.element.className).toContain('mx-context-menu');

    const row = list.element.querySelector('li')!;
    expect(rightClick(row, 40, 60)).toBe(true);
    expect(shown(menu)).toBe(true);
    expect(menu.opened).toBe(true);
    expect(menu.targetPart?.element).toBe(row);
    const anchor = menu.element.querySelector<HTMLElement>('.mx-context-menu__anchor')!;
    expect([anchor.style.left, anchor.style.top]).toEqual(['40px', '60px']);
    expect(popupOf(menu)!.querySelector('.mx-menu')!.getAttribute('aria-label')).toBe('Row');
    // Opened by the pointer: focus on the menu, no item highlighted.
    expect(document.activeElement).toBe(popupOf(menu)!.querySelector('.mx-menu'));
    press('c');
    expect(log).toEqual(['copy']);
    expect(shown(menu)).toBe(false);
  });

  it('opens at the focused element with the Menu key and Shift+F10, focus on the first item', async () => {
    const menu = new ContextMenu({ items: [{ text: 'Open' }, { text: 'Rename' }] });
    let ul!: Component<HTMLElement>;
    const host = page(<List ref={(c: Component<HTMLElement>) => (ul = c)} />);
    host.element.append(menu.element);
    menu.target = ul;
    await settle();
    const row = host.element.querySelector<HTMLElement>('li')!;
    row.focus();
    expect(press('ContextMenu')).toBe(true);
    expect(shown(menu)).toBe(true);
    expect(menu.targetPart?.element).toBe(row);
    expect(document.activeElement).toBe(items(menu)[0]);
    // The contextmenu event the same key sends does not open it again, nor the browser's.
    expect(rightClick(document.activeElement!, 0, 0)).toBe(true);
    press('Escape');
    expect(shown(menu)).toBe(false);
    expect(document.activeElement).toBe(row);

    expect(press('F10', { shiftKey: true })).toBe(true);
    expect(shown(menu)).toBe(true);
    menu.close();
    menu.keyboard = false;
    expect(press('ContextMenu')).toBe(false);
    expect(shown(menu)).toBe(false);
  });

  it('builds the items per component in onOpening, and can cancel', async () => {
    const chosen: MenuItemClickEventArgs[] = [];
    const opened: ComponentBase[] = [];
    let ul!: Component<HTMLElement>;
    const menu = new ContextMenu({
      onItemClick: (e) => void chosen.push(e),
      onOpening: (e) => {
        opened.push(e.part);
        const id = e.part.attr.get('data-id');
        if (!id) e.cancel = true;
        else e.items = [{ text: `Open ${id}` }, { text: `Delete ${id}` }];
      },
    });
    page(<List ref={(c: Component<HTMLElement>) => (ul = c)} />, menu);
    menu.target = () => ul;
    await settle();
    rightClick(ul.element.querySelectorAll('li')[1]);
    // The innermost component under the pointer, the one targetPart reports.
    expect(opened[0].element).toBe(ul.element.querySelectorAll('li')[1]);
    expect(menu.targetPart).toBe(opened[0]);
    expect(names(menu)).toEqual(['Open 2', 'Delete 2']);
    items(menu)[1].click();
    expect(chosen.map((e) => [e.item.text, e.source === menu])).toEqual([['Delete 2', true]]);

    // Not on a row: canceled, and the browser keeps its own menu.
    expect(rightClick(ul.element)).toBe(false);
    expect(shown(menu)).toBe(false);
  });

  it('opens for the element it is placed in when no target is given', async () => {
    let menu!: ContextMenu;
    page(
      <section class="area">
        <p>Text</p>
        <ContextMenu ref={(m: ContextMenu) => (menu = m)} items={[{ text: 'Select all' }]} />
      </section>,
    );
    await settle();
    expect(menu.target?.element).toBe(document.querySelector('section.area'));
    rightClick(document.querySelector('section.area p')!);
    expect(shown(menu)).toBe(true);
  });

  it('closes on a press outside; scrolling the menu itself never closes it', async () => {
    const menu = new ContextMenu({ items: [{ text: 'One' }] });
    let zone!: Component<HTMLElement>;
    page(<div class="zone" ref={(c: Component<HTMLElement>) => (zone = c)} />, menu);
    menu.target = zone;
    await settle();
    rightClick(menu.target!.element);
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    expect(shown(menu)).toBe(false);

    rightClick(menu.target!.element);
    popupOf(menu)!.dispatchEvent(new Event('scroll'));
    expect(shown(menu)).toBe(true);
  });

  it('follows the element it opened on while the page scrolls, and closes once that element is off the screen', async () => {
    const menu = new ContextMenu({ items: [{ text: 'One' }] });
    let zonePart!: Component<HTMLElement>;
    page(<div class="zone" ref={(c: Component<HTMLElement>) => (zonePart = c)} />, menu);
    const zone = zonePart.element;
    menu.target = zonePart;
    await settle();
    let top = 50;
    zone.getBoundingClientRect = () => new DOMRect(10, top, 200, 40);
    const anchor = menu.element.querySelector<HTMLElement>('.mx-context-menu__anchor')!;
    const scroll = (by: number) => {
      top -= by;
      document.dispatchEvent(new Event('scroll'));
      document.dispatchEvent(new Event('scrollend'));
      measureNow(menu);
    };

    // The late scroll a press makes when it moves focus: the menu goes along, placed again without a stray layout read.
    const development = vi.spyOn(errorHandler, 'isDevelopment').mockReturnValue(true);
    const heard = vi.spyOn(errorHandler, 'reportSuppressed');
    rightClick(zone, 40, 60);
    await mounted();
    scroll(30);
    expect(shown(menu)).toBe(true);
    expect([anchor.style.left, anchor.style.top]).toEqual(['40px', '30px']);
    expect(heard.mock.calls.filter(([kind]) => kind === 'measure').map(([, error]) => String(error))).toEqual([]);
    heard.mockRestore();
    development.mockRestore();
    // Another element scrolled, and the element it opened on stayed: nothing moves.
    const other = document.createElement('div');
    document.body.append(other);
    other.dispatchEvent(new Event('scroll'));
    measureNow(menu);
    expect([shown(menu), anchor.style.top]).toEqual([true, '30px']);

    scroll(200);
    expect(shown(menu)).toBe(false);

    // Told not to close on scrolling: it stays even then.
    top = 50;
    menu.closeOnScroll = false;
    rightClick(zone, 40, 60);
    await mounted();
    scroll(200);
    expect(shown(menu)).toBe(true);
  });

  it('openOnHover opens and closes submenus with the pointer; off, only a click or a key does; it may change while open', async () => {
    const s = reactive({ hover: false });
    const zone = new Component<HTMLDivElement>('div');
    const menu = new ContextMenu({ target: zone, openOnHover: () => s.hover, items: [{ text: 'Sub', items: [{ text: 'Deep' }] }, { text: 'Two' }] });
    page(zone, menu);
    await settle();
    rightClick(zone.element);
    await settle();
    const wait = () => new Promise((resolve) => setTimeout(resolve, 400));
    const over = async (el: Element) => {
      el.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }));
      el.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
      el.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse' }));
      await wait();
      return items(menu)[0].getAttribute('aria-expanded');
    };
    expect(await over(items(menu)[0])).toBe('false');
    s.hover = true;
    await settle();
    expect(await over(items(menu)[1])).toBe('false');
    expect(await over(items(menu)[0])).toBe('true');
    expect(await over(items(menu)[1])).toBe('false');
    s.hover = false;
    await settle();
    items(menu)[0].click();
    await settle();
    expect(items(menu)[0].getAttribute('aria-expanded')).toBe('true');
  });

  it('onClosed comes once when it closes, with the reason, before the item clicked; not when it was closed already', async () => {
    const told: string[] = [];
    const zone = new Component<HTMLDivElement>('div');
    const menu: ContextMenu = new ContextMenu({ target: zone, items: [{ text: 'One' }], onClosed: (reason) => void told.push(`${reason} ${menu.opened}`), onItemClick: (e) => void told.push(String(e.item.text)) });
    page(zone, menu);
    await settle();
    const open = async () => {
      rightClick(zone.element);
      await settle();
      expect(menu.opened).toBe(true);
    };
    menu.close();
    expect(told).toEqual([]);
    await open();
    press('Escape');
    await open();
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await open();
    menu.close();
    menu.close();
    await open();
    items(menu)[0].click();
    await settle();
    expect(told).toEqual(['escape false', 'outside false', 'code false', 'code false', 'One']);
  });

  it('opens at the pointer, and goes along with a scroll, inside a panel that moves what is fixed in it (a drawer, a bottom sheet)', async () => {
    const menu = new ContextMenu({ items: [{ text: 'One' }] });
    const box = new Component<HTMLDivElement>('div');
    page(<div class="panel" />, box, menu);
    menu.target = box;
    await settle();
    // A panel with `translate` holds its fixed parts: the anchor stands from the panel's corner, not the window's.
    const anchor = menu.element.querySelector<HTMLElement>('.mx-context-menu__anchor')!;
    anchor.getBoundingClientRect = () => new DOMRect(300 + (parseFloat(anchor.style.left) || 0), 200 + (parseFloat(anchor.style.top) || 0), 1, 1);
    let top = 210;
    box.element.getBoundingClientRect = () => new DOMRect(310, top, 200, 50);
    const at = () => [popupOf(menu)!.style.left, popupOf(menu)!.style.top];
    rightClick(box.element, 340, 230);
    await settle();
    expect(at()).toEqual(['340px', '230px']);
    await mounted();
    top = 190;
    document.dispatchEvent(new Event('scroll'));
    document.dispatchEvent(new Event('scrollend'));
    measureNow(menu);
    expect(at()).toEqual(['340px', '210px']);
    menu.close();
    menu.open({ x: 20, y: 40 });
    await settle();
    expect(at()).toEqual(['20px', '40px']);
  });

  it('closes once the element it opened on is scrolled out of the box that holds it', async () => {
    const menu = new ContextMenu({ items: [{ text: 'One' }] });
    let holder!: Component<HTMLElement>;
    page(
      <div class="box" ref={(c: Component<HTMLElement>) => (holder = c)}>
        <div class="row" />
      </div>,
      menu,
    );
    const box = document.querySelector<HTMLElement>('.box')!;
    const row = document.querySelector<HTMLElement>('.row')!;
    // The test document does not expand the shorthand: the menu reads each direction.
    box.style.overflowX = 'auto';
    box.style.overflowY = 'auto';
    // Given as a component, the menu knows the components inside it: the one pressed is the one it follows.
    menu.target = holder;
    await settle();
    let top = 120;
    box.getBoundingClientRect = () => new DOMRect(0, 100, 300, 200);
    row.getBoundingClientRect = () => new DOMRect(0, top, 300, 30);
    rightClick(row, 20, 130);
    await mounted();
    const scroll = (to: number) => {
      top = to;
      box.dispatchEvent(new Event('scroll'));
      box.dispatchEvent(new Event('scrollend'));
      measureNow(menu);
    };
    scroll(85);
    expect(shown(menu)).toBe(true);
    // Still on the screen, but out of the box's sight.
    scroll(60);
    expect(shown(menu)).toBe(false);
  });

  it('leaves the browser its own menu while disabled or empty, and follows a target that changes', async () => {
    const s = reactive({ second: false });
    let a!: Component<HTMLElement>;
    let b!: Component<HTMLElement>;
    const menu = new ContextMenu({ items: [{ text: 'One' }], enabled: false });
    page(<div ref={(c: Component<HTMLElement>) => (a = c)} />, <div ref={(c: Component<HTMLElement>) => (b = c)} />, menu);
    menu.target = () => (s.second ? b : a);
    await settle();
    expect(rightClick(a.element)).toBe(false);
    menu.enabled = true;
    expect(rightClick(a.element)).toBe(true);
    menu.close();
    s.second = true;
    await settle();
    expect(menu.target).toBe(b);
    expect(rightClick(a.element)).toBe(false);
    menu.items = [{ text: 'Gone', visible: false }];
    expect(rightClick(b.element)).toBe(false);
  });

  it('reads a target given as a function over plain data again on reState', async () => {
    const plain = { second: false };
    let a!: Component<HTMLElement>;
    let b!: Component<HTMLElement>;
    const menu = new ContextMenu({ items: [{ text: 'One' }], target: () => (plain.second ? b : a) });
    const host = page(<div ref={(c: Component<HTMLElement>) => (a = c)} />, <div ref={(c: Component<HTMLElement>) => (b = c)} />, menu);
    await settle();
    expect(menu.target).toBe(a);
    plain.second = true;
    await settle();
    expect(menu.target).toBe(a);
    host.reState();
    expect(menu.target).toBe(b);
    expect(rightClick(b.element)).toBe(true);
  });

  it('opens programmatically at a point or at a component', async () => {
    const menu = new ContextMenu({ items: [{ text: 'One' }] });
    const goPart = <button class="go">Go</button>;
    page(goPart, menu);
    const go = document.querySelector<HTMLElement>('.go')!;
    menu.target = goPart;
    expect(menu.open({ x: 5, y: 7 })).toBe(true);
    expect(menu.targetPart?.element).toBe(go);
    menu.close();
    expect(menu.open(goPart)).toBe(true);
    expect(document.activeElement).toBe(items(menu)[0]);
  });

  it('attachContextMenu gives a component a menu made per opening, until removed', async () => {
    let ulPart!: Component<HTMLElement>;
    page(<List ref={(c: Component<HTMLElement>) => (ulPart = c)} />);
    const ul = ulPart.element;
    const remove = attachContextMenu(ulPart, (e) => [{ text: `Row ${e.part.attr.get('data-id') ?? '-'}` }]);
    expect(rightClick(ul.querySelector('li')!)).toBe(true);
    const popup = document.querySelector<HTMLElement>('.mx-context-menu .mx-popup')!;
    expect(popup.textContent).toBe('Row 1');
    expect(popup.hidden).toBe(false);
    remove();
    expect(document.querySelector('.mx-context-menu')).toBeNull();
    expect(rightClick(ul)).toBe(false);

    const fixed = attachContextMenu(ulPart, [{ text: 'Same' }]);
    expect(rightClick(ul)).toBe(true);
    fixed();
  });

  describe.each(dataKinds)('%s data', (_, make) => {
    it('gives back the very items, and shows a change in place after refresh()', async () => {
      const target = document.createElement('div');
      target.tabIndex = 0;
      document.body.append(target);
      const list = make<MenuItem[]>([{ text: 'Copy' }, { text: 'Delete' }]);
      const clicked: unknown[] = [];
      const menu = new ContextMenu({ target: new Component<HTMLElement>(target), items: list, onItemClick: (e) => void clicked.push(e.item) });
      page(menu);
      await settle();
      rightClick(target);
      list[0].text = 'Copy link';
      list.push({ text: 'Share' });
      await settle();
      expect(names(menu)).toEqual(['Copy', 'Delete']);
      menu.refresh();
      expect(names(menu)).toEqual(['Copy link', 'Delete', 'Share']);
      items(menu)[2].click();
      expect(clicked[0]).toBe(list[2]);
    });
  });
});
