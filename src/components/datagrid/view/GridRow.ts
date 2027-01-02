import { Component, ComponentBase, createSignal, untracked } from '@motifx/core';
import { orderControls } from '../../../core/order-controls';
import type { CellContext } from '../cell-context';
import type { CellTipTarget } from './cell-tip-target';
import type { GridAction } from '../grid-action';
import type { GridColumn } from '../grid-column';
import { glyphPart, loose, part, removePart, textPart } from '../../../core/draw-parts';
import { css, kept, mark, put, text as writeText } from '../../../core/part-writes';
import { ACTIONS_FIELD, ADAPTIVE_FIELD, DRAG_FIELD, EXPAND_FIELD, SELECT_FIELD, STATUS_FIELD } from '../model/ColumnModel';
import type { KeyedItems } from '../../../parts/data/KeyedItems';
import type { GridModel } from '../model/GridModel';
import type { RowState } from '../row-state';
import type { ActionWidths } from './ActionWidths';
import { createCheck, drawCheck, drawValueCheck } from './check-mark';
import { createDragHandle } from './drag-handle';
import { createExpandButton, drawExpandButton } from './expand-button';
import type { ResolvedAction } from './resolved-action';
import { RowActions } from './RowActions';
import { clipToRoom } from './room-clip';
import { givenValue } from '../../../core/given-field';
import { readField } from '../model/read-field';
import { Spinner } from '../../progress/Spinner';

const NO_RANGES: [number, number][] = [];

const STATUS_TEXT = {
  new: 'gridStatusNew',
  changed: 'gridStatusChanged',
  removed: 'gridStatusRemoved',
  saving: 'gridStatusSaving',
} as const;

/**
 * One pooled row of the body: a row component with a cell component per column, so a column's own
 * `cell` content is a child of its cell. It is built once and then shows other rows while the user
 * scrolls; `use` changes what it shows and draws it. It follows nothing: the body has it draw a part
 * again (`drawLook`, `drawCells`, `drawRanges`, `drawActions`) when the grid tells what changed. Cells
 * show the unsaved edit of their row when there is one. Inside the cells, texts, the selection check
 * box and the action buttons are parts of their cell.
 */
export class GridRow<T> {
  /** The row's component, a child of the body. */
  readonly part: Component<HTMLDivElement>;
  readonly element: HTMLDivElement;
  /** Cell components by field. */
  private readonly cellParts = new Map<string, Component<HTMLDivElement>>();
  /** Grid index (new rows included); -1 while the row is not used. */
  index = -1;
  /** The row shown; `undefined` while it is loading. */
  row: T | undefined;
  /** The tracker's id of the row; `undefined` while it is loading. */
  rowId: string | undefined;
  /** The buttons of the actions cell, while the grid has actions. */
  readonly actions: RowActions<T> | null = null;
  /** Grows when the row shows another one or is drawn again: what a column's own cell content reads follows it. */
  private readonly shown = createSignal(0);
  private readonly texts = new Map<string, ComponentBase>();
  /** The parts after a cell's text that mark what the search found, and what they were drawn for. */
  private readonly marked = new Map<string, { parts: ComponentBase[]; key: string }>();
  /** Whether the search marks cells now (read when the cells are drawn). */
  private searching = false;
  /** What each cell shows as text, and the hints of lookup cells, for the cell tip. */
  private readonly shownTexts = new Map<string, string>();
  private readonly hints = new Map<string, string>();
  /** The message of a row that failed to save, on its status cell. */
  private statusMessage = '';
  private readonly check: Component<HTMLSpanElement>;
  /** The check boxes of the yes/no cells that show one, by field; they take the place of the text. */
  private readonly checks = new Map<string, Component<HTMLSpanElement>>();
  private readonly expand: Component<HTMLSpanElement>;
  /** The "…" of the adaptive detail. */
  private readonly more: Component<HTMLSpanElement>;
  /** A tree's row: the indent and the arrow at the start of its tree column's cell, made when first drawn. */
  private treePart: Component<HTMLSpanElement> | null = null;
  private treeToggle: Component<HTMLSpanElement> | null = null;
  /** On demand: the rows below are loading, or failed to. */
  private treeSpinner: Spinner | null = null;
  private treeError: Component<HTMLSpanElement> | null = null;

  constructor(
    private readonly model: GridModel<T>,
    widths: ActionWidths,
  ) {
    this.part = new Component<HTMLDivElement>('div');
    const el = this.part.element;
    this.part.class.add('mx-data-grid__row');
    this.part.attr.add({ role: 'row' });
    kept(this.part, false);
    this.element = el;
    this.check = createCheck(model.text('gridSelectRow'));
    this.expand = createExpandButton(model.text('gridDetails'));
    this.more = createExpandButton(model.text('gridAdaptive'), 'mx-data-grid__adaptive-button', 'more');
    // The grid's own columns always have their cells; a virtual column gets them while it is drawn.
    for (const field of model.columns.state.order) if (model.columns.isInternal(field) || model.columnWindow.has(field)) this.part.controls.add(this.makeCell(field));
    if (model.columns.actionsWanted()) this.actions = new RowActions<T>(this.cellParts.get(ACTIONS_FIELD)!, widths);
  }

  /** The cell component of `field`, while the row has that cell. */
  cellPart(field: string): Component<HTMLDivElement> | undefined {
    return this.cellParts.get(field);
  }

  /**
   * What the cell tip shows for the cell of `field`: its message, the hint of a lookup cell, and its text when it is cut
   * off (none for a cell that holds buttons or content of its own); `null` while the row has no such cell.
   */
  tipOf(field: string): CellTipTarget | null {
    const part = this.cellParts.get(field);
    if (!part) return null;
    const { model } = this;
    const message = (): string => (field === STATUS_FIELD ? this.statusMessage : model.columns.isInternal(field) ? '' : model.error(this.rowId, field));
    const hint = (): string => this.hints.get(field) ?? '';
    return this.shownTexts.has(field) ? { part, message, hint, text: () => this.shownTexts.get(field) ?? '' } : { part, message, hint };
  }

  /** A tree's row: the arrow that opens and closes the rows below it, once drawn. */
  get toggle(): Component<HTMLSpanElement> | null {
    return this.treeToggle;
  }

  /** The check box of a yes/no cell, while the cell shows one. */
  valueCheck(field: string): Component<HTMLSpanElement> | undefined {
    return this.checks.get(field);
  }

  /** The text the cell of `field` shows; `undefined` for a cell that holds buttons or content of its own. */
  shownText(field: string): string | undefined {
    return this.shownTexts.get(field);
  }

  /** The tip of the action button or the cell an event came from; `null` when it came from none of them. */
  tipFrom(e: Event): CellTipTarget | null {
    const button = this.actions?.tipFrom(e);
    if (button) return button;
    for (const [field, cell] of this.cellParts) if (cell.motif.isEventFrom(e)) return this.tipOf(field);
    return null;
  }

  /** The changes told when all of the row was last drawn (`GridNotices.count`). */
  private drawnAt = -1;

  /** Whether nothing was told since all of the row was drawn. */
  get isDrawn(): boolean {
    return this.drawnAt === this.model.notices.count;
  }

  /** Draws all of the row as it is. */
  draw() {
    this.drawnAt = this.model.notices.count;
    untracked(() => {
      this.drawLook();
      this.drawCells();
      this.drawRanges();
      if (this.actions) this.drawActions();
    });
  }

  /**
   * Shows grid row `index` at `top`. Visibility and position change at once, so a cell can take focus right after. `room`
   * is the height the rows after it were placed for while rows are measured (a column wraps); `null` while they are not.
   */
  use(index: number, row: T | undefined, rowId: string | undefined, top: number, room: number | null, pin: 'top' | 'bottom' | null = null) {
    if (this.index !== index || this.row !== row || this.rowId !== rowId) {
      this.index = index;
      this.row = row;
      this.rowId = rowId;
      this.shown.value = this.shown.peek() + 1;
      this.draw();
    }
    kept(this.part, true);
    // The pinned new row is in the flow (the first or the last row) and held in view by the CSS (sticky); the others are placed.
    put(this.part, 'data-pinned', pin);
    css(this.part, 'transform', pin ? '' : `translateY(${top}px)`);
    // A text edited longer: never over the rows after it while they catch up.
    clipToRoom(this.part, room);
  }

  /**
   * Shows whether the row's details are open (`masterDetail`): the arrow, and `aria-expanded` on the
   * row too while the grid is a tree (grouped; ARIA allows it on the rows of a treegrid only).
   * `controls` is the id of the details' row while it is drawn.
   */
  drawExpand(can: boolean, open: boolean, controls: string | null) {
    drawExpandButton(this.expand, can, open, this.model.text('gridDetails'), controls);
    if (can && this.model.groups.any) put(this.part, 'aria-expanded', String(open));
    // A tree's row says whether the rows below it are open.
    else if (!this.model.tree) put(this.part, 'aria-expanded', null);
    mark(this.part, 'data-expanded', can && open);
  }

  /** Shows whether the row's adaptive detail is open on its "…"; `controls` is the id of the detail's row while it is drawn. */
  drawAdaptive(shown: boolean, open: boolean, controls: string | null) {
    drawExpandButton(this.more, shown, open, this.model.text('gridAdaptive'), controls);
  }

  /** Draws the row again as it is. */
  redraw() {
    this.shown.value = this.shown.peek() + 1;
    this.draw();
  }

  /** Back to the pool, hidden. */
  release() {
    if (this.index !== -1 || this.row !== undefined) {
      this.index = -1;
      this.row = undefined;
      this.rowId = undefined;
      this.shown.value = this.shown.peek() + 1;
      this.draw();
    }
    kept(this.part, false);
    put(this.part, 'data-pinned', null);
    clipToRoom(this.part, null);
  }

  /**
   * Puts the cells in display order and numbers the visible ones; while columns are virtual, only the columns drawn have
   * their cells in the row. Only the cells that come into the row are drawn: those that stayed are as the row drew them.
   */
  arrange(visible: string[]) {
    const drawn = this.model.columnWindow;
    const shown = new Set(visible);
    const draws = (field: string) => shown.has(field) && drawn.has(field);
    const desired: Component<HTMLDivElement>[] = [];
    // Made now or put back: a cell out of the row is not drawn.
    const entered = new Set<string>();
    const rest: Component<HTMLDivElement>[] = [];
    const free = drawn.all ? null : this.freeCells(draws);
    for (const [field, cell] of this.cellParts) {
      if (draws(field)) continue;
      // A cell taken out before stays as it was left.
      if (!drawn.all && cell.parent !== this.part) continue;
      put(cell, 'aria-colindex', null);
      if (drawn.all) {
        if (cell.parent !== this.part) entered.add(field);
        rest.push(cell);
      } else {
        this.part.controls.silentDetach(cell);
        if (free && this.isPlain(field)) free.push(field);
      }
    }
    visible.forEach((field, i) => {
      if (!drawn.has(field)) return;
      const cell = this.cellParts.get(field) ?? (free && this.takeCell(field, free)) ?? this.makeCell(field);
      if (cell.parent !== this.part) entered.add(field);
      desired.push(cell);
      put(cell, 'aria-colindex', String(i + 1));
    });
    desired.push(...rest);
    orderControls(this.part, desired);
    if (entered.size)
      untracked(() => {
        this.drawCells(entered);
        this.drawRanges(entered);
        // The tree column had no cell in the row until now: the arrow goes into it.
        if (this.model.tree && this.index >= 0 && !this.treePart?.parent) this.drawTree();
      });
  }

  /**
   * The columns whose cell is out of the row and can go to a column that comes in (`takeCell`): a row makes as many
   * cells as columns are in view, however far it is scrolled. A column that comes back now (`draws`) keeps its own.
   * `null` while the app is given the cells (`onCellPrepared`): what it writes on one is for that column.
   */
  private freeCells(draws: (field: string) => boolean): string[] | null {
    const ev = this.model.events;
    if (ev.listened(ev.cellPrepared) || ev.listened(ev.rowPrepared)) return null;
    return [...this.cellParts].filter(([field, cell]) => cell.parent !== this.part && !draws(field) && this.isPlain(field)).map(([field]) => field);
  }

  /** Whether a column's cell holds nothing but the grid's own text. */
  private isPlain(field: string): boolean {
    const text = this.texts.get(field);
    return !!text && !this.checks.has(field) && !this.model.columns.get(field).lookup && this.treePart?.parent !== text.parent;
  }

  /** A cell of a column out of the row goes to one that comes in; it is drawn once it is in the row. */
  private takeCell(field: string, free: string[]): Component<HTMLDivElement> | null {
    const { columns } = this.model;
    if (!free.length || columns.isInternal(field)) return null;
    const col = columns.get(field);
    if (col.cell || col.lookup) return null;
    const was = free.pop()!;
    const cell = this.cellParts.get(was)!;
    this.cellParts.delete(was);
    this.cellParts.set(field, cell);
    this.texts.set(field, this.texts.get(was)!);
    this.texts.delete(was);
    const marked = this.marked.get(was);
    this.marked.delete(was);
    if (marked) this.marked.set(field, marked);
    this.shownTexts.delete(was);
    put(cell, 'data-field', field);
    return cell;
  }

  /** Keys of a lookup source came: the lookup cells that show one of them are drawn again (all of them for `null`). */
  drawLookups(items: KeyedItems<any>, keys: readonly string[] | null) {
    if (this.row === undefined) return;
    const model = this.model;
    const wanted = keys ? new Set(keys) : null;
    for (const [field, text] of this.texts) {
      const col = model.columns.get(field);
      if (!col.lookup || model.lookups.items(col) !== items) continue;
      if (wanted) {
        // Under the cache's own strings (`normalizeKey`): a list of keys is drawn again when one of them came.
        const value = model.value(this.rowId, this.row, col);
        if (!(Array.isArray(value) ? value : [value]).some((key) => wanted.has(items.keyStringOf(key)))) continue;
      }
      this.drawLookup(this.cellParts.get(field)!, text, col);
    }
  }

  /** A column added at run time gets its cell (placed by the next `arrange`). */
  addColumn(field: string) {
    if (this.cellParts.has(field) || !this.model.columnWindow.has(field)) return;
    this.part.controls.add(this.cell(this.model.columns.get(field)));
    this.redraw();
  }

  /** A column removed loses its cell, and its own content goes. */
  removeColumn(field: string) {
    const cell = this.cellParts.get(field);
    this.cellParts.delete(field);
    this.texts.delete(field);
    this.marked.delete(field);
    this.shownTexts.delete(field);
    this.checks.delete(field);
    this.hints.delete(field);
    // The tree's arrow is the row's: the next first column takes it.
    if (cell && this.treePart?.parent === cell) cell.controls.silentDetach(this.treePart);
    // Its own content goes with it.
    if (cell?.parent) cell.parent.controls.remove(cell);
    else if (cell && !cell.isDisposed) void cell.dispose({ skipLeaveTransition: true });
  }

  dispose() {
    this.model.actionSets.markRow(this, false, false);
    // An arrow without a cell to stand in is not among the row's parts.
    if (this.treePart && !this.treePart.parent && !this.treePart.isDisposed) void this.treePart.dispose({ skipLeaveTransition: true });
    if (this.part.parent) this.part.parent.controls.remove(this.part);
    else if (!this.part.isDisposed) void this.part.dispose({ skipLeaveTransition: true });
  }

  private makeCell(field: string): Component<HTMLDivElement> {
    if (field === STATUS_FIELD) return this.statusCell();
    if (field === DRAG_FIELD) return this.ownCell(field, 'mx-data-grid__drag', createDragHandle());
    if (field === SELECT_FIELD) return this.ownCell(field, 'mx-data-grid__select', this.check);
    if (field === EXPAND_FIELD) return this.ownCell(field, 'mx-data-grid__expand', this.expand);
    if (field === ACTIONS_FIELD) return this.ownCell(field, 'mx-data-grid__actions');
    if (field === ADAPTIVE_FIELD) return this.ownCell(field, 'mx-data-grid__adaptive-cell', this.more);
    return this.cell(this.model.columns.get(field));
  }

  /** A cell component, known by its field. */
  private newCell(field: string, className: string): Component<HTMLDivElement> {
    const part = new Component<HTMLDivElement>('div');
    part.class.add(className);
    part.attr.add({ role: 'gridcell' });
    put(part, 'tabindex', '-1');
    part.attr.add({ 'data-field': field });
    this.cellParts.set(field, part);
    return part;
  }

  private cell(col: GridColumn<T>): Component<HTMLDivElement> {
    const cell = this.newCell(col.field, 'mx-data-grid__cell');
    if (col.cell) {
      const content = col.cell(this.context(col));
      if (content instanceof ComponentBase) cell.controls.add(content);
      else if (content !== undefined && content !== null) {
        textPart(cell, String(content));
        this.shownTexts.set(col.field, String(content));
      }
    } else {
      this.texts.set(col.field, textPart(cell, ''));
    }
    return cell;
  }

  /** A cell of one of the grid's own columns (selection, actions). */
  private ownCell(field: string, className: string, content?: ComponentBase): Component<HTMLDivElement> {
    const cell = this.newCell(field, `mx-data-grid__cell ${className}`);
    if (content) cell.controls.add(content);
    return cell;
  }

  /** The row status cell: a mark by state (drawn by CSS), its name for assistive technology, the message on hover. */
  private statusCell(): Component<HTMLDivElement> {
    const cell = this.newCell(STATUS_FIELD, 'mx-data-grid__cell mx-data-grid__status');
    part(cell, 'span', 'mx-data-grid__status-mark').attr.add({ 'aria-hidden': 'true' });
    return cell;
  }

  private context(col: GridColumn<T>): CellContext<T> {
    const view = this;
    const model = this.model;
    return {
      get row() {
        void view.shown.value;
        return view.row;
      },
      get value() {
        void view.shown.value;
        void model.state.edits;
        return model.value(view.rowId, view.row, col);
      },
      get index() {
        void view.shown.value;
        return view.index;
      },
      column: col,
    };
  }

  /** The row's own marks: its place, odd, active, status, selection, drag and the messages of its cells. */
  drawLook() {
    const model = this.model;
    const { index, rowId } = this;
    void model.state.edits;
    if (index < 0) {
      put(this.part, 'aria-rowindex', null);
      return;
    }
    put(this.part, 'aria-rowindex', String(model.ariaRowIndex(index)));
    // Grouped, the grid is a tree: data rows sit below every level (new rows outside the groups).
    const levels = model.groups.state.items.length;
    if (levels) put(this.part, 'aria-level', String(model.addedIndex(index) >= 0 ? 1 : levels + 1));
    else if (model.tree) this.drawTree();
    else put(this.part, 'aria-level', null);
    mark(this.part, 'data-odd', index % 2 === 1);
    mark(this.part, 'data-loading', this.row === undefined);
    const active = model.state.activeRow === index;
    mark(this.part, 'data-active', active);
    const status = model.status(rowId);
    if (status) put(this.part, 'data-status', status);
    else put(this.part, 'data-status', null);

    // A loaded data row can be dragged; its drag cell says how, also by the keys.
    const drag = model.rowDrag;
    const draggable = drag.enabled && this.row !== undefined && rowId !== undefined && !model.isNew(rowId);
    mark(this.part, 'data-draggable', draggable);
    const dragCell = this.cellParts.get(DRAG_FIELD)!;
    if (draggable && drag.showsIcons) {
      put(dragCell, 'aria-label', model.text('gridDragRow'));
      // `aria-keyshortcuts` names the keys as `KeyboardEvent` does: Control, Meta.
      const keys = drag.get('keyboard') ? [...drag.get('moveUpKeys'), ...drag.get('moveDownKeys')].map((k) => k.replace(/\bctrl\b/gi, 'Control').replace(/\b(cmd|mod)\b/gi, 'Meta')).join(' ') : '';
      if (keys) put(dragCell, 'aria-keyshortcuts', keys);
      else put(dragCell, 'aria-keyshortcuts', null);
    } else {
      put(dragCell, 'aria-label', null);
      put(dragCell, 'aria-keyshortcuts', null);
    }

    // Selection: new rows and rows still loading have no key to select by.
    const mode = model.settings.get('selection');
    const selectable = mode !== 'none' && this.row !== undefined && rowId !== undefined && !model.isNew(rowId);
    const selected = selectable && model.selection.isSelected(model.selectId(this.row));
    mark(this.part, 'data-selected', selected);
    if (mode !== 'none') put(this.part, 'aria-selected', String(selected));
    else put(this.part, 'aria-selected', null);
    if (mode === 'multiple') {
      const node = !selected && model.tree && this.row !== undefined ? model.treeNodeAt(index) : null;
      drawCheck(this.check, selected || (node !== null && model.treeSelectMixed(node) ? 'mixed' : false), model.text('gridSelectRow'), selectable);
    }

    // The message of the active cell describes it.
    const activeField = active ? model.state.activeField : '';
    for (const [field, cell] of this.cellParts) {
      if (!model.columns.isInternal(field) && field === activeField && model.error(rowId, field)) put(cell, 'aria-describedby', model.errorId);
      else put(cell, 'aria-describedby', null);
    }

    const statusCell = this.cellParts.get(STATUS_FIELD)!;
    const message = status === 'failed' || status === 'invalid' ? model.rowMessage(rowId) || model.text('gridSaveFailed') : '';
    this.statusMessage = message;
    if (status) put(statusCell, 'data-status', status);
    else put(statusCell, 'data-status', null);
    const label = !status ? null : message ? `${model.text('gridStatusFailed')}: ${message}` : model.text(STATUS_TEXT[status as keyof typeof STATUS_TEXT]);
    if (label) put(statusCell, 'aria-label', label);
    else put(statusCell, 'aria-label', null);
    if (message) put(statusCell, 'data-error', message);
    else put(statusCell, 'data-error', null);
  }

  /**
   * A tree's row: its level, its place among its siblings and whether the rows below it are open (on the row, as a
   * treegrid has them), and the indent and the arrow at the start of the tree column's cell. A new row, or one still
   * loading, has no place in the tree yet: it stands at the first level, without them.
   */
  private drawTree() {
    const model = this.model;
    const node = this.row !== undefined ? model.treeNodeAt(this.index) : null;
    const field = node ? model.treeField() : null;
    const cell = field ? this.cellParts.get(field) : undefined;
    if (!node) {
      put(this.part, 'aria-level', '1');
      put(this.part, 'aria-setsize', null);
      put(this.part, 'aria-posinset', null);
      put(this.part, 'aria-expanded', null);
    } else {
      put(this.part, 'aria-level', String(node.level + 1));
      put(this.part, 'aria-setsize', String(node.parent ? node.parent.children.length : (model.data.treeView()?.roots.length ?? 1)));
      put(this.part, 'aria-posinset', String(node.index + 1));
    }
    const can = !!node && model.treeCanOpen(node);
    const open = can && model.treeShownOpen(node!);
    const loading = !!node && model.tree!.isLoading(node.id);
    const failed = !!node && !loading && model.tree!.failure(node.id) !== undefined;
    if (node) put(this.part, 'aria-expanded', can ? String(open) : null);
    put(this.part, 'aria-busy', loading ? 'true' : null);
    if (!cell) {
      if (this.treePart?.parent) this.treePart.parent.controls.silentDetach(this.treePart);
      return;
    }
    let tree = this.treePart;
    if (!tree) {
      // The row says it all to assistive technology: the arrow is for the pointer.
      tree = this.treePart = loose<HTMLSpanElement>('span', 'mx-data-grid__tree');
      tree.attr.add({ 'aria-hidden': 'true' });
      const toggle = (this.treeToggle = loose<HTMLSpanElement>('span', 'mx-data-grid__expand-button'));
      toggle.class.add('mx-data-grid__tree-toggle');
      glyphPart(toggle, 'chevron-end', 'mx-data-grid__tree-arrow');
      tree.controls.add(toggle);
    }
    if (tree.parent !== cell) {
      if (tree.parent) tree.parent.controls.silentDetach(tree);
      cell.controls.insert(0, tree);
    }
    css(tree, '--_level', String(node!.level));
    put(this.treeToggle!, 'aria-expanded', String(open));
    mark(this.treeToggle!, 'data-leaf', !can);
    // Loading and failed take the arrow's room, so the texts of a level stay in line.
    const toggle = this.treeToggle!;
    put(toggle, 'data-state', loading ? 'loading' : failed ? 'failed' : null);
    if (loading && !this.treeSpinner) {
      this.treeSpinner = new Spinner({ size: 'sm' });
      this.treeSpinner.class.add('mx-data-grid__tree-spinner');
      toggle.controls.add(this.treeSpinner);
    }
    if (this.treeSpinner) this.treeSpinner.visible = loading;
    if (failed && !this.treeError) this.treeError = glyphPart(toggle, 'danger', 'mx-data-grid__tree-error');
    if (this.treeError) kept(this.treeError, failed);
    // The pointer's hint; the keys and assistive technology hear of it when it fails.
    put(toggle, 'title', failed ? `${model.text('loadFailed')} ${model.text('retry')}` : null);
  }

  /**
   * The cell ranges and the rows a drag selects, on the cells only: `data-range` with the edges of
   * the ranges, `data-run` with the edges of the run, and `aria-selected` while cells can be
   * selected. Only what changed is written; the cells' text is left alone. While columns are virtual, the cells in the
   * row only (`only`: of these columns).
   */
  drawRanges(only?: ReadonlySet<string>) {
    const { index } = this;
    const look = this.model.cellRanges.look;
    const loaded = index >= 0 && this.row !== undefined;
    const marks = loaded ? this.model.cellRanges.marksOf(index, look) : null;
    const { run, first, last } = look;
    const inRun = loaded && run !== null && index >= run.top && index <= run.bottom;
    const selectable = look.on ? look.selectable : null;
    const some = !this.model.columnWindow.all;
    for (const [field, cell] of this.cellParts) {
      if ((some && cell.parent !== this.part) || (only && !only.has(field))) continue;
      const mark = marks?.get(field);
      setData(cell, 'range', mark);
      let edges: string | undefined;
      if (inRun) {
        const parts: string[] = [];
        if (index === run.top) parts.push('top');
        if (index === run.bottom) parts.push('bottom');
        if (field === first) parts.push('start');
        if (field === last) parts.push('end');
        edges = parts.join(' ');
      }
      setData(cell, 'run', edges);
      put(cell, 'aria-selected', selectable?.has(field) ? String(mark !== undefined) : null);
    }
  }

  drawActions() {
    if (!this.actions) return;
    const model = this.model;
    const sets = model.actionSets;
    const { row, rowId, index } = this;
    const width = model.columns.width(ACTIONS_FIELD);
    void model.state.rowHeight;
    const display = model.settings.get('actionsDisplay');
    const more = { label: model.text('gridMoreActionsForRow', { row: model.formatter.count(index + 1) }), hint: model.text('gridMoreActions') };
    const shows = model.columns.showsActions();
    let list: ResolvedAction<T>[] = [];
    let inRow = false;
    let never = false;
    // With `actions` as a function the rows tell whether an action sits in the row. The empty pinned row has none.
    if ((shows || !model.actionList) && row !== undefined && rowId !== undefined && index >= 0 && !model.isPinned(rowId)) {
      const state = model.rowState(row, rowId, index);
      const placed = model.rowActions(row, state).filter((a) => sets.locationOf(a) === 'row');
      inRow = placed.length > 0;
      never = placed.some((a) => sets.menuOf(a) === 'never');
      if (shows) list = placed.map((action) => this.resolve(action, row, state));
    }
    untracked(() => {
      sets.markRow(this, inRow, never);
      this.actions!.draw(list, width, more, display);
      sets.markNeed(this.actions!.need);
    });
  }

  private resolve(action: GridAction<T>, row: T, state: RowState): ResolvedAction<T> {
    const text = readField(action, 'text') ?? '';
    const hasIcon = action.icon !== undefined && action.icon !== null;
    const showText = action.showText ?? !hasIcon;
    const given = givenValue<GridAction<T>['disabled']>(action, 'disabled');
    const disabled = typeof given === 'function' ? !!untracked(() => given(row, state)) : !!given;
    return { action, row, state, text, hint: readField(action, 'hint') ?? (showText ? '' : text), disabled, hasIcon, showText, menu: this.model.actionSets.menuOf(action) };
  }

  /** The cells' texts, their search marks, and whether they are changed, busy or in error (`only`: of these columns). */
  drawCells(only?: ReadonlySet<string>) {
    const model = this.model;
    void model.state.edits;
    void model.state.version;
    const { row, rowId } = this;
    const formatter = model.formatter;
    // Read once per row: while nothing is searched no cell asks for marks.
    this.searching = model.search.marking();
    const some = !model.columnWindow.all;
    // The empty pinned row says what it is in the first cell a new row can fill.
    const hinted = model.isPinned(rowId) && row !== undefined ? model.columns.visibleData().find((f) => model.columns.canFill(f, row, true)) : undefined;
    for (const [field, cell] of this.cellParts) {
      if (model.columns.isInternal(field) || (some && cell.parent !== this.part) || (only && !only.has(field))) continue;
      put(cell, 'data-placeholder', field === hinted ? model.text('gridNewRow') : null);
      const col = model.columns.get(field);
      const text = this.texts.get(field);
      if (text && col.lookup) this.drawLookup(cell, text, col);
      else {
        const summary = model.nodeSummary(row, field);
        mark(cell, 'data-node-summary', !!summary);
        if (text && summary) {
          this.dropValueCheck(cell, field);
          this.write(field, text, summary.text, summary.value);
        } else if (text) {
          const value = model.value(rowId, row, col);
          if (model.columns.showsCheck(field)) this.drawValueCheck(cell, text, col, value);
          else {
            this.dropValueCheck(cell, field);
            this.write(field, text, formatter.text(col, row, value), value);
          }
        }
        busy(cell, model.isBusy(rowId, field));
      }
      const error = model.error(rowId, field);
      mark(cell, 'data-changed', model.isChanged(rowId, field));
      if (error) {
        put(cell, 'data-error', error);
        put(cell, 'aria-invalid', 'true');
      } else {
        put(cell, 'data-error', null);
        put(cell, 'aria-invalid', null);
      }
    }
    const ev = model.events;
    if (row !== undefined && this.index >= 0 && (ev.listened(ev.cellPrepared) || ev.listened(ev.rowPrepared))) untracked(() => this.tellPrepared(row, only));
  }

  /** `onCellPrepared` for each cell of the row (the grid's own columns too; `only`: of these columns), then `onRowPrepared`. */
  private tellPrepared(row: T, only?: ReadonlySet<string>) {
    const { model, index, rowId } = this;
    const ev = model.events;
    const isNew = model.isNew(rowId);
    if (ev.listened(ev.cellPrepared)) {
      const some = !model.columnWindow.all;
      for (const [field, cell] of this.cellParts) {
        if ((some && cell.parent !== this.part) || (only && !only.has(field))) continue;
        const value = model.columns.isInternal(field) ? undefined : model.value(rowId, row, model.columns.get(field));
        ev.cellPrepared.fire({ field, row, rowIndex: index, value, isNew, part: cell });
      }
    }
    const isSelected = !isNew && model.selection.isSelected(model.selectId(row));
    ev.tell(ev.rowPrepared, () => ({ row, rowIndex: index, rowType: isNew ? ('new' as const) : ('data' as const), isSelected, part: this.part }));
  }

  /**
   * A yes/no cell shown as a check box: the box takes the place of the text (the cell tip has none to show), empty
   * is indeterminate with `threeState`, and a cell that cannot be toggled shows it read only.
   */
  private drawValueCheck(cell: Component<HTMLDivElement>, text: ComponentBase, col: GridColumn<T>, value: unknown) {
    const { model, row, rowId } = this;
    const field = col.field;
    const label = model.columns.title(field);
    let box = this.checks.get(field);
    if (!box) {
      const marked = this.marked.get(field);
      if (marked) for (const c of marked.parts) removePart(c);
      this.marked.delete(field);
      writeText(text, '');
      this.shownTexts.delete(field);
      box = createCheck(label);
      box.class.add('mx-data-grid__value-check');
      cell.controls.add(box);
      this.checks.set(field, box);
      put(cell, 'data-display', 'check');
    }
    const state = value === null || value === undefined ? (model.columns.isThreeState(field) ? 'mixed' : false) : !!value;
    const canToggle = row !== undefined && rowId !== undefined && !model.isPinned(rowId) && model.columns.canToggle(field, row, model.isNew(rowId));
    drawValueCheck(box, state, label, !canToggle);
  }

  /** A yes/no cell back to text (`display` changed): its check box goes. */
  private dropValueCheck(cell: Component<HTMLDivElement>, field: string) {
    const box = this.checks.get(field);
    if (!box) return;
    this.checks.delete(field);
    cell.controls.remove(box);
    put(cell, 'data-display', null);
  }

  /** Writes a cell's text, with what the search found in it marked (`<mark>`). */
  private write(field: string, text: ComponentBase, shown: string, value: unknown) {
    this.shownTexts.set(field, shown);
    const ranges = this.searching && this.row !== undefined ? this.model.search.ranges(field, shown, value) : NO_RANGES;
    const marked = this.marked.get(field);
    if (!ranges.length) {
      if (marked) {
        for (const c of marked.parts) removePart(c);
        this.marked.delete(field);
      }
      writeText(text, shown);
      return;
    }
    const key = `${ranges.join(';')}|${shown}`;
    if (marked?.key === key) return;
    if (marked) for (const c of marked.parts) removePart(c);
    // The text is the only part of its cell: the marks and the texts between them follow it.
    const cell = text.parent!;
    const parts: ComponentBase[] = [];
    let at = ranges[0][0];
    writeText(text, shown.slice(0, at));
    for (const [start, end] of ranges) {
      if (start > at) parts.push(textPart(cell, shown.slice(at, start)));
      const mark = part<HTMLElement>(cell, 'mark', 'mx-data-grid__mark');
      mark.setText(shown.slice(start, end));
      parts.push(mark);
      at = end;
    }
    if (at < shown.length) parts.push(textPart(cell, shown.slice(at)));
    this.marked.set(field, { parts, key });
  }

  /** A lookup cell: its text, empty and busy while the key loads, the key itself (muted, with a hint) when the source does not have it. */
  private drawLookup(cell: Component<HTMLDivElement>, text: ComponentBase, col: GridColumn<T>) {
    const model = this.model;
    const { row, rowId } = this;
    // Keys are requested once the body is measured, so the first request holds every key on the screen.
    const value = model.value(rowId, row, col);
    const look = model.lookups.cell(col, row, value, model.isChanged(rowId, col.field), model.state.measured);
    this.write(col.field, text, look.text, value);
    if (look.state === 'loading' || look.state === 'missing') put(cell, 'data-lookup', look.state);
    else put(cell, 'data-lookup', null);
    this.hints.set(col.field, look.hint ?? '');
    if (look.hint) put(cell, 'data-hint', look.hint);
    else put(cell, 'data-hint', null);
    busy(cell, look.state === 'loading' || model.isBusy(rowId, col.field));
  }
}

/** Writes `data-<name>` when it changed; `undefined` takes it away. */
function setData(cell: Component<HTMLDivElement>, name: string, value: string | undefined) {
  if (value === '') mark(cell, `data-${name}`, true);
  else put(cell, `data-${name}`, value);
}

function busy(cell: ComponentBase, on: boolean) {
  if (on) put(cell, 'aria-busy', 'true');
  else put(cell, 'aria-busy', null);
}
