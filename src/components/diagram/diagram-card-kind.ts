import { ComponentBase, type Component } from '@motifx/core';
import { clearParts, iconPart, part, removePart } from '../../core/draw-parts';
import type { IconSource } from '../../core/icon-source';
import { orderControls } from '../../core/order-controls';
import { kept, put, text } from '../../core/part-writes';
import type { DiagramCardNode } from './diagram-card-node';
import type { DiagramNode } from './diagram-node';
import type { DiagramNodeContext } from './diagram-node-context';
import type { DiagramNodeKind } from './diagram-node-kind';
import type { DiagramPort } from './diagram-port';
import type { DiagramSide } from './diagram-side';

/** What `cardKind` makes a kind of: the body of its own under the header, where its title and icon come from, and the kind's ports and look. */
export interface DiagramCardKindOptions<N extends DiagramNode = DiagramCardNode> {
  /**
   * Makes the body under the header, once per node, as a kind's `content` does: a component, a text, or parts added to
   * `context.host`, which is the body here.
   */
  body?: (context: DiagramNodeContext<N>) => unknown;
  /** Writes what changed in the body when the node is drawn again. */
  update?: (context: DiagramNodeContext<N>) => void;
  /** The icon of a node. Default: its `icon`. */
  icon?: (node: N) => IconSource | undefined;
  /** The line under the title. Default: its `subtitle`. */
  subtitle?: (node: N) => string | undefined;
  /** The ports of a node that names none of its own, as a kind's `ports`. */
  ports?: DiagramNodeKind<N>['ports'];
  /** Classes of every node of the kind, besides the card's own. */
  cssClass?: string;
  resizable?: boolean;
  minWidth?: number;
  minHeight?: number;
}

/** The parts of a card: its header's, its body and the rows of its labeled ports. */
interface CardParts<N extends DiagramNode> {
  icon: Component<HTMLSpanElement>;
  /** The icon it shows now, so a new one takes its place and the same one stays. */
  shown: IconSource | undefined;
  title: Component<HTMLDivElement>;
  subtitle: Component<HTMLDivElement>;
  /** The context the body was made with: its `host` is the body. */
  inner: DiagramNodeContext<N> | null;
  ports: Component<HTMLDivElement>;
  ins: Component<HTMLDivElement>;
  outs: Component<HTMLDivElement>;
  rows: Map<string, CardRow>;
}

/** The row of a labeled port: the side it stands on and its place among the rows of that side. */
interface CardRow {
  row: Component<HTMLDivElement>;
  side: DiagramSide;
  at: number;
}

/** The side a labeled port's row stands on: the left or the right one it names alone; `null` for one it has no row for. */
function rowSide(port: DiagramPort): DiagramSide | null {
  const sides = typeof port.side === 'string' ? [port.side] : port.side;
  return port.label && sides.length === 1 && (sides[0] === 'left' || sides[0] === 'right') ? sides[0] : null;
}

/** The rows of a side, in the order of their places. */
function rowsOf(rows: Map<string, CardRow>, side: DiagramSide): Component<HTMLDivElement>[] {
  return [...rows.values()].filter((r) => r.side === side).sort((a, b) => a.at - b.at).map((r) => r.row);
}

/**
 * A kind of node to start one's own from: a header with an icon, the node's text as the title and a line under it, a
 * body of the kind's own, and a row for each port on the left or the right that has a `label`, the port beside its row,
 * the ways in on the left and the ways out on the right. A node's `status` shows on it as on any node. The `card` kind
 * every diagram knows is `cardKind()`.
 *
 * @example
 * const kinds = {
 *   decision: cardKind({
 *     icon: () => glyph('split'),
 *     ports: [{ id: 'in', side: 'left', direction: 'target' }, { id: 'yes', side: 'right', direction: 'source', label: 'Yes' }, { id: 'no', side: 'right', direction: 'source', label: 'No' }],
 *     body: (context) => <code>{() => context.node.condition}</code>,
 *   }),
 * };
 */
export function cardKind<N extends DiagramNode = DiagramCardNode>(options: DiagramCardKindOptions<N> = {}): DiagramNodeKind<N> {
  const cards = new WeakMap<DiagramNodeContext<N>, CardParts<N>>();
  const iconOf = (node: N) => (options.icon ? options.icon(node) : (node as unknown as DiagramCardNode).icon);
  const subtitleOf = (node: N) => (options.subtitle ? options.subtitle(node) : (node as unknown as DiagramCardNode).subtitle);
  const portsOf = (node: N): readonly DiagramPort[] => node.ports ?? (typeof options.ports === 'function' ? options.ports(node) : options.ports) ?? [];
  return {
    ports: options.ports,
    cssClass: `mx-diagram__card ${options.cssClass ?? ''}`.trim(),
    resizable: options.resizable,
    minWidth: options.minWidth,
    minHeight: options.minHeight,
    content: (context) => {
      const header = part<HTMLDivElement>(context.host, 'div', 'mx-diagram__card-header');
      const icon = part<HTMLSpanElement>(header, 'span', 'mx-diagram__card-icon');
      const titles = part<HTMLDivElement>(header, 'div', 'mx-diagram__card-titles');
      const title = part<HTMLDivElement>(titles, 'div', 'mx-diagram__card-title');
      context.textPart(title);
      const subtitle = part<HTMLDivElement>(titles, 'div', 'mx-diagram__card-subtitle');
      let inner: DiagramNodeContext<N> | null = null;
      if (options.body) {
        const body = part<HTMLDivElement>(context.host, 'div', 'mx-diagram__card-body');
        // The node's context with the body as its host: what it reads of the node and the diagram is the node's own.
        inner = Object.create(context, { host: { value: body, enumerable: true } }) as DiagramNodeContext<N>;
        const made = options.body(inner);
        if (made instanceof ComponentBase) body.controls.add(made);
        else if (made !== undefined && made !== null && made !== '') text(body, String(made));
      }
      const ports = part<HTMLDivElement>(context.host, 'div', 'mx-diagram__card-ports');
      const ins = part<HTMLDivElement>(ports, 'div', 'mx-diagram__card-ins');
      const outs = part<HTMLDivElement>(ports, 'div', 'mx-diagram__card-outs');
      cards.set(context, { icon, shown: undefined, title, subtitle, inner, ports, ins, outs, rows: new Map() });
    },
    update: (context) => {
      const parts = cards.get(context);
      if (!parts) return;
      const node = context.node;
      text(parts.title, node.text ?? '');
      const subtitle = subtitleOf(node) ?? '';
      text(parts.subtitle, subtitle);
      kept(parts.subtitle, !!subtitle);
      const icon = iconOf(node);
      if (icon !== parts.shown) {
        clearParts(parts.icon);
        if (icon !== undefined) iconPart(parts.icon, icon);
        parts.shown = icon;
      }
      kept(parts.icon, icon !== undefined);
      // A row for each labeled port on the left or the right, matched by its id: a port that stays keeps its row, and the
      // rows of a side stand in the order of the ports, a new one among them, not after them. The rows are put in order
      // only when a place changed.
      const seen = new Set<string>();
      let lefts = 0;
      let rights = 0;
      let moved = false;
      for (const port of portsOf(node)) {
        const side = rowSide(port);
        if (!side || seen.has(port.id)) continue;
        seen.add(port.id);
        let entry = parts.rows.get(port.id);
        if (entry && entry.side !== side) {
          removePart(entry.row);
          entry = undefined;
        }
        if (!entry) {
          const row = part<HTMLDivElement>(side === 'left' ? parts.ins : parts.outs, 'div', 'mx-diagram__card-port');
          put(row, 'data-side', side);
          entry = { row, side, at: -1 };
          parts.rows.set(port.id, entry);
          context.anchor(port.id, row);
        }
        const at = side === 'left' ? lefts++ : rights++;
        if (entry.at !== at) {
          entry.at = at;
          moved = true;
        }
        text(entry.row, port.label ?? '');
      }
      for (const [id, entry] of parts.rows) {
        if (seen.has(id)) continue;
        parts.rows.delete(id);
        context.anchor(id, null);
        removePart(entry.row);
      }
      if (moved) {
        orderControls(parts.ins, rowsOf(parts.rows, 'left'));
        orderControls(parts.outs, rowsOf(parts.rows, 'right'));
      }
      kept(parts.ports, parts.rows.size > 0);
      if (parts.inner) options.update?.(parts.inner);
    },
  };
}
