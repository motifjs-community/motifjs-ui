import type { Component } from '@motifx/core';
import { part, removePart } from '../../core/draw-parts';
import { glyph } from '../../core/glyphs';
import { orderControls } from '../../core/order-controls';
import { kept, mark, put, text } from '../../core/part-writes';
import { uiLocale } from '../../core/ui-locale';
import { Button } from '../button/Button';
import { CheckBox } from '../checkbox/CheckBox';
import { cardKind } from './diagram-card-kind';
import type { DiagramClassMember } from './diagram-class-member';
import type { DiagramClassNode } from './diagram-class-node';
import type { DiagramNode } from './diagram-node';
import type { DiagramNodeContext } from './diagram-node-context';
import type { DiagramNodeKind } from './diagram-node-kind';
import type { DiagramPort } from './diagram-port';
import type { DiagramTableColumn } from './diagram-table-column';
import type { DiagramTableNode } from './diagram-table-node';

/** The marks of who sees a member of a class. */
const VISIBILITY: Record<NonNullable<DiagramClassMember['visibility']>, string> = { public: '+', private: '-', protected: '#', package: '~' };

/** The ports of a class: the middle of each side, each where connections start and end. */
const CLASS_PORTS: readonly DiagramPort[] = [
  { id: 'top', side: 'top' },
  { id: 'right', side: 'right' },
  { id: 'bottom', side: 'bottom' },
  { id: 'left', side: 'left' },
];

/** The parts of a row of a table. */
interface TableRow {
  row: Component<HTMLDivElement>;
  /** The box of a table that shows one. */
  check: CheckBox | null;
  key: Component<HTMLSpanElement>;
  name: Component<HTMLSpanElement>;
  type: Component<HTMLSpanElement>;
}

/**
 * The kinds every diagram knows: a group and a lane, which hold other nodes under a title (a lane's title runs down its
 * side); a note, text with no ports; a table, its columns in rows with a port beside each; and a class, its members in
 * compartments. Groups, lanes, tables and classes collapse with the button in their header: `toggle` does it. The box
 * of a column of a table the user ticks or clears: `check` does it.
 */
export function builtInKinds<N extends DiagramNode>(toggle: (node: N) => void, check: (node: N, column: string, checked: boolean) => void): Record<string, DiagramNodeKind<N>> {
  const toggleOf = (context: DiagramNodeContext<N>): Button => {
    // A read-only diagram shows whether the node is open and keeps it so.
    const button = new Button({ variant: 'ghost', size: 'sm', icon: () => glyph('chevron-down'), disabled: () => context.diagram.readOnly, onclick: () => toggle(context.node) });
    button.class.add('mx-diagram__toggle');
    return button;
  };
  const writeToggle = (button: Button, collapsed: boolean): void => {
    button.hint = collapsed ? uiLocale.strings.diagramExpand : uiLocale.strings.diagramCollapse;
    put(button, 'aria-expanded', collapsed ? 'false' : 'true');
  };

  const groups = new WeakMap<DiagramNodeContext<N>, { title: Component<HTMLDivElement>; button: Button }>();
  const container = (cssClass: string, minWidth: number, minHeight: number, collapse: 'vertical' | 'horizontal'): DiagramNodeKind<N> => ({
    group: true,
    resizable: true,
    minWidth,
    minHeight,
    cssClass,
    collapse,
    content: (context) => {
      const header = part<HTMLDivElement>(context.host, 'div', 'mx-diagram__group-header');
      const button = toggleOf(context);
      header.controls.add(button);
      const title = part<HTMLDivElement>(header, 'div', 'mx-diagram__group-title');
      context.textPart(title);
      part<HTMLDivElement>(context.host, 'div', 'mx-diagram__group-body');
      // The title bar drags the group: a press on its body selects it and leaves the nodes inside to the pointer.
      context.dragHandle(header);
      groups.set(context, { title, button });
    },
    update: (context) => {
      const parts = groups.get(context);
      if (!parts) return;
      text(parts.title, context.node.text ?? '');
      writeToggle(parts.button, !!context.node.collapsed);
    },
  });

  const tables = new WeakMap<DiagramNodeContext<N>, { title: Component<HTMLDivElement>; button: Button; rows: Component<HTMLDivElement>; byName: Map<string, TableRow> }>();
  const columnsOf = (node: N): DiagramTableColumn[] => (node as unknown as Partial<DiagramTableNode>).columns ?? [];
  const table: DiagramNodeKind<N> = {
    collapsible: true,
    minWidth: 160,
    cssClass: 'mx-diagram__table',
    // A port for each column, named by it, on the left and on the right: a connection takes the side facing its other end.
    ports: (node) => columnsOf(node).map((column) => ({ id: column.name, side: ['left', 'right'] as const })),
    content: (context) => {
      const header = part<HTMLDivElement>(context.host, 'div', 'mx-diagram__table-header');
      const button = toggleOf(context);
      header.controls.add(button);
      const title = part<HTMLDivElement>(header, 'div', 'mx-diagram__table-title');
      context.textPart(title);
      const rows = part<HTMLDivElement>(context.host, 'div', 'mx-diagram__table-rows');
      tables.set(context, { title, button, rows, byName: new Map() });
    },
    // Rows are matched by the column's name: a column that stays keeps its row, and its port stays beside it.
    update: (context) => {
      const t = tables.get(context);
      if (!t) return;
      text(t.title, context.node.text ?? '');
      writeToggle(t.button, !!context.node.collapsed);
      const checkable = !!(context.node as unknown as Partial<DiagramTableNode>).checkable;
      mark(t.rows, 'data-checkable', checkable);
      const order: Component<HTMLDivElement>[] = [];
      const seen = new Set<string>();
      for (const column of columnsOf(context.node)) {
        if (seen.has(column.name)) continue;
        seen.add(column.name);
        let row = t.byName.get(column.name);
        if (!row) {
          const line = part<HTMLDivElement>(t.rows, 'div', 'mx-diagram__table-row');
          row = { row: line, check: null, key: part<HTMLSpanElement>(line, 'span', 'mx-diagram__table-key'), name: part<HTMLSpanElement>(line, 'span', 'mx-diagram__table-name'), type: part<HTMLSpanElement>(line, 'span', 'mx-diagram__table-type') };
          t.byName.set(column.name, row);
          context.anchor(column.name, line);
        }
        const keys = [column.primaryKey && 'primary', column.foreignKey && 'foreign', column.unique && !column.primaryKey && 'unique'].filter((k): k is string => !!k);
        put(row.row, 'data-column', column.name);
        put(row.row, 'data-key', keys.length ? keys.join(' ') : null);
        text(row.key, keys.map((k) => (k === 'primary' ? 'PK' : k === 'foreign' ? 'FK' : 'UK')).join(' '));
        text(row.name, column.name);
        text(row.type, column.type ?? '');
        if (checkable && !row.check) {
          const name = column.name;
          // A read-only diagram shows the boxes as they are and keeps them so.
          row.check = new CheckBox({ labelMode: 'hidden', readOnly: () => context.diagram.readOnly, onValueChanged: (e) => e.byUser && check(context.node, name, !!e.value) });
          row.check.class.add('mx-diagram__table-check');
          row.row.controls.insert(0, row.check);
        } else if (!checkable && row.check) {
          removePart(row.check);
          row.check = null;
        }
        if (row.check) {
          if (row.check.value !== !!column.checked) row.check.value = !!column.checked;
          row.check.label = uiLocale.text('diagramColumnCheck', { name: column.name });
        }
        order.push(row.row);
      }
      for (const [name, row] of t.byName) {
        if (seen.has(name)) continue;
        t.byName.delete(name);
        removePart(row.row);
        context.anchor(name, null);
      }
      orderControls(t.rows, order);
    },
  };

  const classes = new WeakMap<DiagramNodeContext<N>, { stereotype: Component<HTMLDivElement>; name: Component<HTMLDivElement>; button: Button; attributes: Component<HTMLDivElement>; methods: Component<HTMLDivElement> }>();
  const writeMembers = (compartment: Component<HTMLDivElement>, members: readonly DiagramClassMember[]): void => {
    const rows = compartment.controls.items as Component<HTMLDivElement>[];
    for (let k = rows.length; k < members.length; k++) part<HTMLDivElement>(compartment, 'div', 'mx-diagram__class-member');
    for (const extra of rows.slice(members.length)) removePart(extra);
    members.forEach((member, k) => {
      const row = compartment.controls.items[k] as Component<HTMLDivElement>;
      const sign = member.visibility ? `${VISIBILITY[member.visibility]} ` : '';
      text(row, `${sign}${member.name}${member.type ? `: ${member.type}` : ''}`);
      mark(row, 'data-static', !!member.static);
      mark(row, 'data-abstract', !!member.abstract);
    });
  };
  const classKind: DiagramNodeKind<N> = {
    collapsible: true,
    minWidth: 140,
    cssClass: 'mx-diagram__class',
    ports: CLASS_PORTS,
    content: (context) => {
      const header = part<HTMLDivElement>(context.host, 'div', 'mx-diagram__class-header');
      const stereotype = part<HTMLDivElement>(header, 'div', 'mx-diagram__class-stereotype');
      const name = part<HTMLDivElement>(header, 'div', 'mx-diagram__class-name');
      context.textPart(name);
      const button = toggleOf(context);
      header.controls.add(button);
      const attributes = part<HTMLDivElement>(context.host, 'div', 'mx-diagram__class-compartment');
      put(attributes, 'data-compartment', 'attributes');
      const methods = part<HTMLDivElement>(context.host, 'div', 'mx-diagram__class-compartment');
      put(methods, 'data-compartment', 'methods');
      classes.set(context, { stereotype, name, button, attributes, methods });
    },
    update: (context) => {
      const parts = classes.get(context);
      if (!parts) return;
      const node = context.node as unknown as DiagramClassNode;
      text(parts.stereotype, node.stereotype ? `«${node.stereotype}»` : '');
      kept(parts.stereotype, !!node.stereotype);
      text(parts.name, node.text ?? '');
      mark(parts.name, 'data-abstract', !!node.abstract);
      writeToggle(parts.button, !!node.collapsed);
      writeMembers(parts.attributes, node.attributes ?? []);
      writeMembers(parts.methods, node.methods ?? []);
    },
  };

  return {
    group: container('mx-diagram__group', 160, 100, 'vertical'),
    lane: container('mx-diagram__group mx-diagram__lane', 240, 80, 'horizontal'),
    note: { resizable: true, ports: [], minWidth: 80, minHeight: 40, cssClass: 'mx-diagram__note' },
    table,
    class: classKind,
    card: cardKind<N>(),
  };
}
