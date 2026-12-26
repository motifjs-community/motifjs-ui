import type { Component, ComponentBase } from '@motifx/core';
import { glyphPart, loose, part, removePart } from '../../../core/draw-parts';
import { focusOn, holdsFocus } from '../../../core/focus';
import { glyph } from '../../../core/glyphs';
import { isRtl, rectOf } from '../../../core/measure';
import { nextId } from '../../../core/next-id';
import { orderControls } from '../../../core/order-controls';
import { kept, mark, put, text } from '../../../core/part-writes';
import type { UiStrings } from '../../../core/ui-strings';
import { DragGhost } from '../../../parts/drag/DragGhost';
import { MenuList } from '../../../parts/menu/MenuList';
import type { MenuItem } from '../../../parts/menu/menu-item';
import type { MenuItemClickEventArgs } from '../../../parts/menu/menu-item-click-event-args';
import { Popup } from '../../../parts/popup/Popup';
import { Button } from '../../button/Button';
import { PivotFields } from '../model/PivotFields';
import type { PivotGridField } from '../pivot-grid-field';
import type { PivotGridFieldPanel } from '../pivot-grid-field-panel';
import { holdText } from '../../../core/text-hold';

type Area = 'filter' | 'data' | 'column' | 'row';

/** The areas in the order they stand in the panel. */
const AREAS: readonly Area[] = ['filter', 'data', 'column', 'row'];
const SHOW = { filter: 'showFilterFields', data: 'showDataFields', column: 'showColumnFields', row: 'showRowFields' } as const;
const LABEL = { filter: 'pivotFilterFields', data: 'pivotDataFields', column: 'pivotColumnFields', row: 'pivotRowFields' } as const;
const MOVE_TO = { filter: 'pivotMoveToFilter', data: 'pivotMoveToData', column: 'pivotMoveToColumns', row: 'pivotMoveToRows' } as const;
/** How far the pointer goes before a press on a chip becomes a drag, in pixels. */
const DRAG_THRESHOLD = 4;

/** Where a chip would land: an area and a place among its chips; `null` off the areas. */
type Drop = { area: Area; place: number } | null;

/** What the panel asks of the pivot it stands over. */
export interface PivotFieldPanelHost<T> {
  /** The fields as arranged now. */
  fields(): readonly PivotGridField<T>[];
  panel(): PivotGridFieldPanel;
  /** Puts the field at `at` into an area at a place, or out of every area (`undefined`), as the user's change. */
  move(at: number, area: Area | undefined, place: number): void;
  /** Gives the field at `at` an order of its members, as the user's change. */
  sort(at: number, order: 'asc' | 'desc'): void;
  /** Opens the header filter of the field at `at` next to its chip. */
  filter(at: number, anchor: ComponentBase): void;
  /** Whether the panel offers the field chooser, and opens it. */
  chooser?(): boolean;
  openChooser?(): void;
  /** The exports the panel offers, one per format: one runs at once, several are offered in a menu. */
  exports?(): readonly { text: string; run: () => void }[];
  text(key: keyof UiStrings, values?: Record<string, unknown>): string;
}

/** A chip, the area it stands in, and the field it stands for. */
interface Chip {
  part: Component<HTMLButtonElement>;
  area: Area;
}

/**
 * The field panel over the table: an area of chips for the filter, data, column and row fields, in their order. A chip
 * is pressed to turn the order of its members around (row and column fields), dragged from area to area and along its
 * area, or worked from the keys: the chips are one Tab stop, the arrows go from chip to chip, Shift and an arrow move
 * one, Delete takes it out, and Alt and Down, Shift and F10 or the menu key open its menu, which does all of it. It
 * follows nothing: the pivot draws it again after every change.
 */
export class PivotFieldPanel<T> {
  readonly part: Component<HTMLDivElement>;
  /** Each area: its part, its name, its text while it has no chips, and the mark of where a dragged chip would land in it. */
  private readonly areas = new Map<Area, { part: Component<HTMLDivElement>; caption: Component<HTMLSpanElement>; empty: Component<HTMLSpanElement>; drop: Component<HTMLSpanElement> }>();
  /** The chips by the place of their field in `fields`. */
  private readonly chips = new Map<number, Chip>();
  private readonly hintId = nextId('pivot-field-hint');
  private readonly hint: Component<HTMLSpanElement>;
  private readonly live: Component<HTMLSpanElement>;
  private readonly chooserButton: Button;
  private readonly exportButton: Button;
  private readonly ghost: DragGhost;
  /** The field whose chip has the Tab stop. */
  private active = -1;
  private menu: { popup: Popup; list: MenuList } | null = null;
  private suppressClick = false;
  /** The press under way began on a chip's funnel. */
  private pressedFunnel = false;

  constructor(
    private readonly owner: ComponentBase,
    private readonly host: PivotFieldPanelHost<T>,
  ) {
    this.part = part<HTMLDivElement>(owner, 'div', 'mx-pivot-grid__field-panel');
    this.part.attr.add({ role: 'group' });
    for (const area of AREAS) {
      const zone = part<HTMLDivElement>(this.part, 'div', 'mx-pivot-grid__field-area');
      const caption = part<HTMLSpanElement>(zone, 'span', 'mx-pivot-grid__field-caption');
      const captionId = nextId('pivot-field-area');
      caption.attr.add({ id: captionId });
      zone.attr.add({ role: 'group', 'data-area': area, 'aria-labelledby': captionId });
      const empty = part<HTMLSpanElement>(zone, 'span', 'mx-pivot-grid__field-empty');
      const drop = part<HTMLSpanElement>(zone, 'span', 'mx-pivot-grid__field-drop');
      drop.attr.add({ 'aria-hidden': 'true' });
      kept(drop, false);
      this.areas.set(area, { part: zone, caption, empty, drop });
    }
    // After the areas: the button that opens the field chooser, where the pivot offers one.
    this.chooserButton = new Button({ icon: glyph('columns'), onclick: () => host.openChooser?.() });
    this.chooserButton.class.add('mx-pivot-grid__chooser-button');
    this.part.controls.add(this.chooserButton);
    // Beside it: the button that exports, where the pivot offers it.
    this.exportButton = new Button({ icon: glyph('download'), onclick: () => this.export() });
    this.exportButton.class.add('mx-pivot-grid__export-button');
    this.part.controls.add(this.exportButton);
    this.hint = part<HTMLSpanElement>(this.part, 'span', 'mx-sr-only');
    this.hint.attr.add({ id: this.hintId });
    this.live = part<HTMLSpanElement>(this.part, 'span', 'mx-sr-only');
    this.live.attr.add({ 'aria-live': 'polite' });
    this.ghost = new DragGhost(() => owner, () => true, 'mx-pivot-grid__ghost');
    kept(this.part, false);
  }

  /** The chip of a field while it shows, by the field's place in `fields`. */
  chipOf(at: number): Component<HTMLButtonElement> | undefined {
    return this.chips.get(at)?.part;
  }

  /** Draws the panel as the fields and the panel's options read now. */
  draw() {
    const options = this.host.panel();
    kept(this.part, options.visible === true);
    const fields = this.host.fields();
    const model = new PivotFields(fields);
    const focused = holdsFocus(this.part) ? this.active : -1;
    put(this.part, 'aria-label', this.host.text('pivotFieldPanel'));
    text(this.hint, this.host.text('pivotFieldChipHint'));
    const chooser = this.host.chooser?.() === true;
    kept(this.chooserButton, chooser);
    if (chooser) {
      this.chooserButton.hint = this.host.text('pivotFieldChooser');
      put(this.chooserButton, 'aria-label', this.host.text('pivotFieldChooser'));
    }
    const exports = this.host.exports?.() ?? [];
    kept(this.exportButton, exports.length > 0);
    if (exports.length) {
      const name = exports.length === 1 ? exports[0].text : this.host.text('pivotExport');
      this.exportButton.hint = name;
      put(this.exportButton, 'aria-label', name);
      put(this.exportButton, 'aria-haspopup', exports.length > 1 ? 'menu' : null);
    }
    const wanted = new Map<number, Area>();
    for (const area of AREAS) if (options[SHOW[area]] !== false) for (const f of model.inArea(area)) wanted.set(fields.indexOf(f), area);
    for (const [at, chip] of this.chips) {
      if (wanted.get(at) === chip.area) continue;
      // A chip that changes area is made again in its new one (a part moved between parents would be disposed).
      removePart(chip.part);
      this.chips.delete(at);
    }
    for (const area of AREAS) {
      const zone = this.areas.get(area)!;
      const shown = options[SHOW[area]] !== false;
      kept(zone.part, shown);
      text(zone.caption, this.host.text(LABEL[area]));
      const chips = shown ? model.inArea(area).map((f) => this.writeChip(fields.indexOf(f), f, area)) : [];
      text(zone.empty, this.host.text('pivotFieldAreaEmpty'));
      kept(zone.empty, chips.length === 0);
      orderControls(zone.part, [zone.caption, ...chips, zone.empty]);
    }
    if (!this.chips.has(this.active)) this.active = this.order()[0] ?? -1;
    this.syncTabStop();
    // A chip that came again in another area takes the focus back.
    if (focused >= 0 && !holdsFocus(this.part)) {
      const chip = this.chips.get(focused);
      if (chip) focusOn(chip.part);
    }
  }

  dispose() {
    this.ghost.hide();
  }

  /** The fields of the chips in the order they stand: area by area, along each. */
  private order(): number[] {
    const fields = this.host.fields();
    const model = new PivotFields(fields);
    const options = this.host.panel();
    return AREAS.filter((a) => options[SHOW[a]] !== false).flatMap((a) => model.inArea(a).map((f) => fields.indexOf(f)));
  }

  /** The fields of an area's chips, in order. */
  private inArea(area: Area): number[] {
    const fields = this.host.fields();
    return new PivotFields(fields).inArea(area).map((f) => fields.indexOf(f));
  }

  private writeChip(at: number, field: PivotGridField<T>, area: Area): Component<HTMLButtonElement> {
    const chip = this.chips.get(at) ?? this.makeChip(at, area);
    const title = field.title ?? field.field ?? '';
    const axis = area === 'row' || area === 'column';
    const order = field.sortOrder === 'desc' ? 'desc' : 'asc';
    const filtered = !!field.filterValues?.length;
    put(chip.part, 'data-area', area);
    put(chip.part, 'data-sort', axis ? order : null);
    mark(chip.part, 'data-sortable', axis && field.allowSorting !== false);
    mark(chip.part, 'data-filterable', field.allowFiltering !== false);
    mark(chip.part, 'data-filtered', filtered);
    mark(chip.part, 'data-locked', !this.canDrag(field));
    text(chip.part.controls.items[0] as Component, title);
    const label = axis ? this.host.text(order === 'desc' ? 'pivotFieldDescending' : 'pivotFieldAscending', { title }) : title;
    put(chip.part, 'aria-label', filtered ? this.host.text('pivotFieldFiltered', { label }) : label);
    return chip.part;
  }

  /** A chip, not placed yet: `draw` puts it in its area, in order. */
  private makeChip(at: number, area: Area): Chip {
    const c = loose<HTMLButtonElement>('button', 'mx-pivot-grid__field-chip');
    c.attr.add({ type: 'button', tabindex: '-1', 'aria-describedby': this.hintId });
    part(c, 'span', 'mx-pivot-grid__field-chip-text');
    const arrows = part<HTMLSpanElement>(c, 'span', 'mx-pivot-grid__field-chip-sort');
    arrows.attr.add({ 'aria-hidden': 'true' });
    glyphPart(arrows, 'chevron-up', 'mx-pivot-grid__field-sort-up');
    glyphPart(arrows, 'chevron-down', 'mx-pivot-grid__field-sort-down');
    // The funnel opens the header filter; the keys reach it in the chip's menu.
    const funnel = glyphPart(c, 'filter', 'mx-pivot-grid__field-chip-filter');
    funnel.attr.add({ 'aria-hidden': 'true' });
    // A press on the funnel starts no drag: the chip would take the pointer, and the click with it.
    funnel.motif.on('pointerdown', () => (this.pressedFunnel = true));
    funnel.motif.on('click', (_: unknown, e: MouseEvent) => {
      e.stopPropagation();
      if (this.suppressClick) {
        this.suppressClick = false;
        return;
      }
      this.openFilter(at);
    });
    c.motif.on('click', () => {
      if (this.suppressClick) {
        this.suppressClick = false;
        return;
      }
      this.turn(at);
    });
    c.motif.on('focus', () => {
      this.active = at;
      this.syncTabStop();
    });
    c.motif.on('keydown', (_: unknown, e: KeyboardEvent) => this.key(e, at));
    c.motif.on('contextmenu', (_: unknown, e: MouseEvent) => {
      e.preventDefault();
      this.openMenu(at);
    });
    c.motif.on('pointerdown', (_: unknown, e: PointerEvent) => this.press(e, at));
    const chip = { part: c, area };
    this.chips.set(at, chip);
    return chip;
  }

  /** The one chip in the Tab order: the active one. */
  private syncTabStop() {
    for (const [at, chip] of this.chips) put(chip.part, 'tabindex', at === this.active ? '0' : '-1');
  }

  private canDrag(field: PivotGridField<T> | undefined): boolean {
    return !!field && this.host.panel().allowFieldDragging !== false && field.allowDragging !== false;
  }

  private canSort(at: number): boolean {
    const field = this.host.fields()[at];
    const area = this.chips.get(at)?.area;
    return !!field && (area === 'row' || area === 'column') && field.allowSorting !== false;
  }

  /** Opens a field's header filter next to its chip. */
  private openFilter(at: number) {
    const chip = this.chips.get(at);
    if (chip && this.host.fields()[at]?.allowFiltering !== false) this.host.filter(at, chip.part);
  }

  /** Turns the order of a row or column field's members around. */
  private turn(at: number) {
    if (!this.canSort(at)) return;
    this.host.sort(at, this.host.fields()[at].sortOrder === 'desc' ? 'asc' : 'desc');
  }

  private key(e: KeyboardEvent, at: number) {
    const area = this.chips.get(at)?.area;
    if (!area) return;
    const rtl = isRtl(this.part);
    const forward = e.key === 'ArrowDown' || e.key === (rtl ? 'ArrowLeft' : 'ArrowRight');
    const back = e.key === 'ArrowUp' || e.key === (rtl ? 'ArrowRight' : 'ArrowLeft');
    if ((e.altKey && e.key === 'ArrowDown') || (e.shiftKey && e.key === 'F10') || e.key === 'ContextMenu') {
      e.preventDefault();
      this.openMenu(at);
      return;
    }
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.shiftKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      const place = this.inArea(area).indexOf(at) + (forward ? 1 : -1);
      if (place >= 0 && place < this.inArea(area).length) this.moveTo(at, area, place);
      return;
    }
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      this.remove(at);
      return;
    }
    const order = this.order();
    let next = -1;
    if (forward || back) next = order[order.indexOf(at) + (forward ? 1 : -1)] ?? -1;
    else if (e.key === 'Home') next = order[0];
    else if (e.key === 'End') next = order[order.length - 1];
    else return;
    e.preventDefault();
    const chip = this.chips.get(next);
    if (chip) focusOn(chip.part);
  }

  /** Moves a field as the user's change, and says where it went. */
  private moveTo(at: number, area: Area, place: number) {
    const field = this.host.fields()[at];
    if (!this.canDrag(field)) return;
    this.host.move(at, area, place);
    const count = this.inArea(area).length;
    const title = field.title ?? field.field ?? '';
    text(this.live, this.host.text('pivotFieldMoved', { title, area: this.host.text(LABEL[area]), position: this.inArea(area).indexOf(at) + 1, count }));
  }

  /** Takes a field out of every area; the focus goes to the chip after it, else before it. */
  private remove(at: number) {
    const field = this.host.fields()[at];
    if (!this.canDrag(field)) return;
    const order = this.order();
    const i = order.indexOf(at);
    const next = this.chips.get(order[i + 1] ?? order[i - 1]);
    if (next) focusOn(next.part);
    this.host.move(at, undefined, 0);
    text(this.live, this.host.text('pivotFieldRemoved', { title: field.title ?? field.field ?? '' }));
  }

  /** The chip's menu: its order, and its moves to the other areas and along its own. */
  private openMenu(at: number) {
    const chip = this.chips.get(at);
    const field = this.host.fields()[at];
    if (!chip || !field) return;
    const t = (key: keyof UiStrings) => this.host.text(key);
    const items: MenuItem[] = [];
    if (this.canSort(at)) {
      items.push({ text: t('pivotSortAscending'), checked: field.sortOrder !== 'desc', click: () => this.host.sort(at, 'asc') });
      items.push({ text: t('pivotSortDescending'), checked: field.sortOrder === 'desc', click: () => this.host.sort(at, 'desc') });
    }
    if (field.allowFiltering !== false) items.push({ text: t('pivotFilterValues'), beginGroup: items.length > 0, click: () => this.openFilter(at) });
    if (this.canDrag(field)) {
      const options = this.host.panel();
      const place = this.inArea(chip.area).indexOf(at);
      const count = this.inArea(chip.area).length;
      let group = items.length > 0;
      for (const area of AREAS) {
        if (area === chip.area || options[SHOW[area]] === false) continue;
        items.push({ text: t(MOVE_TO[area]), beginGroup: group, click: () => this.moveTo(at, area, this.inArea(area).length) });
        group = false;
      }
      items.push({ text: t('pivotMoveEarlier'), beginGroup: true, enabled: place > 0, click: () => this.moveTo(at, chip.area, place - 1) });
      items.push({ text: t('pivotMoveLater'), enabled: place < count - 1, click: () => this.moveTo(at, chip.area, place + 1) });
      items.push({ text: t('pivotRemoveField'), click: () => this.remove(at) });
    }
    if (!items.length) return;
    const menu = this.menu ?? this.makeMenu();
    put(menu.list, 'aria-label', this.host.text('pivotFieldMenu', { title: field.title ?? field.field ?? '' }));
    menu.list.setItems(items);
    menu.popup.open(chip.part, { toggle: chip.part, returnFocus: chip.part });
    menu.list.focusItem('first');
  }

  /** The export button: its one export runs, several are offered in a menu under it. */
  private export() {
    const exports = this.host.exports?.() ?? [];
    if (exports.length === 1) {
      exports[0].run();
      return;
    }
    if (!exports.length) return;
    const menu = this.menu ?? this.makeMenu();
    put(menu.list, 'aria-label', this.host.text('pivotExport'));
    menu.list.setItems(exports.map((e) => ({ text: e.text, click: () => e.run() })));
    menu.popup.open(this.exportButton, { toggle: this.exportButton, returnFocus: this.exportButton });
    menu.list.focusItem('first');
  }

  private makeMenu(): { popup: Popup; list: MenuList } {
    const popup = new Popup();
    popup.placement = 'bottom-start';
    popup.matchWidth = false;
    popup.class.add('mx-pivot-grid__menu');
    const list = new MenuList();
    list.source = this.owner;
    popup.controls.add(list);
    this.owner.controls.add(popup);
    list.onChosen((e: MenuItemClickEventArgs) => {
      popup.close('code');
      e.item.click?.(e);
    });
    // Tab closes the menu and gives the focus back to the chip.
    popup.motif.on('keydown', (_: unknown, e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      e.preventDefault();
      popup.close('code');
    });
    this.menu = { popup, list };
    return this.menu;
  }

  /** Where a point drops: the area under it and the place among its chips, by their middles; reads only. */
  private dropAt(x: number, y: number): Drop {
    const rtl = isRtl(this.part);
    const options = this.host.panel();
    for (const area of AREAS) {
      if (options[SHOW[area]] === false) continue;
      const r = rectOf(this.areas.get(area)!.part);
      if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
      let place = 0;
      for (const at of this.inArea(area)) {
        const chip = this.chips.get(at);
        if (!chip) continue;
        const c = rectOf(chip.part);
        const after = y > c.bottom || (y >= c.top && (rtl ? x < c.left + c.width / 2 : x > c.left + c.width / 2));
        if (after) place++;
      }
      return { area, place };
    }
    return null;
  }

  /** Shows where a drop lands: its area marked, and that area's mark among its chips. */
  private showDrop(drop: Drop) {
    for (const [area, zone] of this.areas) {
      const here = drop?.area === area;
      mark(zone.part, 'data-drop', here);
      kept(zone.drop, here);
      if (!here || !drop) continue;
      const parts: ComponentBase[] = this.inArea(area)
        .map((at) => this.chips.get(at)?.part)
        .filter((c): c is Component<HTMLButtonElement> => !!c);
      parts.splice(drop.place, 0, zone.drop);
      orderControls(zone.part, [zone.caption, ...parts, zone.empty]);
    }
  }

  /** Dragging a chip: over an area it lands there, at the place under the pointer; elsewhere nothing moves. */
  private press(e: PointerEvent, at: number) {
    if (this.pressedFunnel) {
      this.pressedFunnel = false;
      return;
    }
    const chip = this.chips.get(at);
    if (e.button !== 0 || !chip || !this.canDrag(this.host.fields()[at])) return;
    chip.part.attr.add({ setPointerCapture: e.pointerId });
    const startX = e.clientX;
    const startY = e.clientY;
    let dragging = false;
    let drop: Drop = null;
    const move = (_: ComponentBase, ev: PointerEvent) => {
      if (!dragging && Math.max(Math.abs(ev.clientX - startX), Math.abs(ev.clientY - startY)) < DRAG_THRESHOLD) return;
      // Read first, then write.
      drop = this.dropAt(ev.clientX, ev.clientY);
      if (!dragging) {
        dragging = true;
        this.ghost.show(chip.part, ev.clientX, ev.clientY, 'chip');
        mark(chip.part, 'data-dragging', true);
        holdText(chip.part, true);
      }
      this.showDrop(drop);
      this.ghost.move(ev.clientX, ev.clientY, drop ? 'move' : 'none');
    };
    const up = (_: ComponentBase, ev: PointerEvent) => {
      void chip.part.motif.off('pointermove', move);
      void chip.part.motif.off('pointerup', up);
      void chip.part.motif.off('pointercancel', up);
      mark(chip.part, 'data-dragging', false);
      holdText(chip.part, false);
      this.ghost.hide();
      this.showDrop(null);
      if (!dragging) return;
      this.suppressClick = true;
      setTimeout(() => (this.suppressClick = false));
      if (ev.type === 'pointercancel' || !drop) return;
      const from = chip.area === drop.area ? this.inArea(drop.area).indexOf(at) : -1;
      // Along its own area, the places after the chip count it once.
      const place = from >= 0 && drop.place > from ? drop.place - 1 : drop.place;
      if (drop.area !== chip.area || place !== from) this.moveTo(at, drop.area, place);
    };
    void chip.part.motif.on('pointermove', move);
    void chip.part.motif.on('pointerup', up);
    void chip.part.motif.on('pointercancel', up);
  }
}
