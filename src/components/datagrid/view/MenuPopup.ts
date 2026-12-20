import { untracked, type ComponentBase } from '@motifx/core';
import { fieldOf } from '../../../core/command-fields';
import type { Point } from '../../../core/measure';
import { put } from '../../../core/part-writes';
import { MenuList } from '../../../parts/menu/MenuList';
import type { MenuItem } from '../../../parts/menu/menu-item';
import { Popup } from '../../../parts/popup/Popup';
import type { PopupOpenOptions } from '../../../parts/popup/popup-open-options';

/**
 * One kit `MenuList` in a `Popup`, shared by every row (the "more" menu of the actions) or every
 * filter cell (the conditions): opened next to the button that asks, focus inside, back on the
 * button when it closes. Tab closes it.
 */
export class MenuPopup {
  readonly popup: Popup;
  readonly list: MenuList;

  constructor(
    owner: ComponentBase,
    className: string,
    private readonly placement: Popup['placement'] = 'bottom-end',
  ) {
    const popup = new Popup();
    popup.matchWidth = false;
    popup.class.add(className);
    const list = new MenuList();
    list.source = owner;
    popup.controls.add(list);
    owner.controls.add(popup);
    list.onChosen((e) => {
      popup.close('code');
      e.item.click?.(e);
    });
    popup.motif.on('keydown', (_, e) => {
      if (e.key !== 'Tab') return;
      e.preventDefault();
      popup.close('code');
    });
    this.popup = popup;
    this.list = list;
  }

  get opened(): boolean {
    return this.popup.isOpen;
  }

  /** Opens next to `anchor` (the button that asks); focus goes back to `returnTo` when it closes. */
  open(items: readonly MenuItem[], anchor: ComponentBase, label: string, returnTo: ComponentBase = anchor) {
    this.show(items, anchor, label, { toggle: anchor, returnFocus: returnTo }, this.placement);
  }

  /** Opens at `at`, where the pointer is over `part`. Nothing there is a toggle: a press on `part` closes it too. */
  openAt(at: Point, items: readonly MenuItem[], part: ComponentBase, label: string) {
    this.show(items, part, label, { at, toggle: this.popup, returnFocus: part }, 'bottom-start');
  }

  private show(items: readonly MenuItem[], anchor: ComponentBase, label: string, options: PopupOpenOptions, placement: Popup['placement']) {
    put(this.list, 'aria-label', label);
    this.list.setItems(items);
    this.popup.placement = placement;
    this.popup.open(anchor, options);
    this.list.focusItem('first');
  }

  /** Focuses the item that is checked (a condition), else the first. */
  focusChecked() {
    this.list.focusWhere((item) => untracked(() => !!fieldOf(item, 'checked', this.list)));
  }

  close() {
    this.popup.close('code');
  }
}
