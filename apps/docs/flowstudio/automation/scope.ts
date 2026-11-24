import { expression } from '@motifx-community/data';
import type { DiagramEdge } from '@motifx-community/ui';
import type { AutomationContext, AutomationNode } from './automation-node';
import { STEP_TYPES } from './step-types';

const ANY: expression.Type = { name: 'any' };
const NUMBER: expression.Type = { name: 'number' };
/** What the timer that started a run gives: the moment it started. */
export const TRIGGER_TYPE: expression.Type = { name: 'object', fields: { at: { name: 'datetime' } } };
const IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]*$/;

/** The type of the value an expression gives with `names`; `any` for one that does not read. */
export function typeOfExpression(source: string, names: expression.Schema): expression.Type {
    const tree = expression.parse(source).tree;
    return tree ? expression.check(tree, names).type : ANY;
}

/**
 * What the steps of an automation see. A step's expressions read the trigger (`trigger`), the steps that have surely run
 * before it (`steps.<id>`: those every way from the timer to it passes, its dominators), the variables those steps set
 * (`vars`), and in a loop the item and its place (`item`, `index`). A step that may or may not have run is not there, so
 * an expression cannot read what a run may not have.
 */
export class AutomationScope {
    readonly nodes: readonly AutomationNode[];
    readonly edges: readonly DiagramEdge[];
    readonly context: AutomationContext;
    /** The steps a timer reaches. */
    readonly reached: ReadonlySet<string>;
    private readonly byId: Map<string, AutomationNode>;
    private readonly dominators = new Map<string, Set<string>>();
    private readonly bodies = new Map<string, Set<string>>();
    private readonly names = new Map<string, expression.Schema>();

    constructor(nodes: readonly AutomationNode[], edges: readonly DiagramEdge[], context: AutomationContext) {
        this.nodes = nodes;
        this.edges = edges;
        this.context = context;
        this.byId = new Map(nodes.map((node) => [node.id, node]));
        const triggers = nodes.filter((node) => node.kind === 'timer').map((node) => node.id);
        this.reached = this.walk(triggers, null);
        this.findDominators(triggers);
    }

    node(id: string): AutomationNode | undefined {
        return this.byId.get(id);
    }

    /** The steps reached from `from` along the connections, not through `stop`. */
    walk(from: readonly string[], stop: string | null): Set<string> {
        const found = new Set(from.filter((id) => id !== stop));
        const queue = [...found];
        while (queue.length) {
            const id = queue.shift()!;
            for (const edge of this.edges) {
                if (edge.source !== id || edge.target === stop || found.has(edge.target)) continue;
                found.add(edge.target);
                queue.push(edge.target);
            }
        }
        return found;
    }

    /** Each step reached and the steps every way to it from a timer passes, itself among them. */
    private findDominators(triggers: readonly string[]): void {
        const reached = [...this.reached];
        for (const id of reached) this.dominators.set(id, triggers.includes(id) ? new Set([id]) : new Set(reached));
        for (let changed = true; changed; ) {
            changed = false;
            for (const id of reached) {
                if (triggers.includes(id)) continue;
                const before = this.edges.filter((edge) => edge.target === id && this.reached.has(edge.source)).map((edge) => this.dominators.get(edge.source)!);
                const now = new Set<string>(before.length ? [...before[0]].filter((d) => before.every((set) => set.has(d))) : []);
                now.add(id);
                if (now.size !== this.dominators.get(id)!.size) {
                    this.dominators.set(id, now);
                    changed = true;
                }
            }
        }
    }

    /** The steps that have surely run before `id`, in the order of the steps; none for a step no timer reaches. */
    before(id: string): AutomationNode[] {
        const dominators = this.dominators.get(id);
        return dominators ? this.nodes.filter((node) => node.id !== id && dominators.has(node.id)) : [];
    }

    /**
     * The steps of a loop's body: those its Each item way reaches before it comes back to the loop. One that is also
     * reached without an item, after the loop or round it, is not of its body.
     */
    bodyOf(loop: string): Set<string> {
        let body = this.bodies.get(loop);
        if (!body) {
            const from = (port: string) => this.walk(this.edges.filter((edge) => edge.source === loop && edge.sourcePort === port).map((edge) => edge.target), loop);
            const without = [from('done'), this.walk(this.nodes.filter((node) => node.kind === 'timer').map((node) => node.id), loop)];
            body = new Set([...from('each')].filter((id) => !without.some((set) => set.has(id))));
            this.bodies.set(loop, body);
        }
        return body;
    }

    /** The innermost loop whose body holds `id`; none outside every loop. */
    loopOf(id: string): AutomationNode | null {
        let inner: AutomationNode | null = null;
        for (const node of this.nodes) {
            if (node.kind !== 'forEach' || node.id === id || !this.bodyOf(node.id).has(id)) continue;
            if (!inner || this.bodyOf(node.id).size < this.bodyOf(inner.id).size) inner = node;
        }
        return inner;
    }

    /** What a step gives the steps after it: `steps.<id>`. */
    outputOf(node: AutomationNode): expression.Type | null {
        return STEP_TYPES[node.kind]?.output(node, this.context) ?? null;
    }

    /** The names a step's expressions read, and their types. */
    namesOf(id: string): expression.Schema {
        const known = this.names.get(id);
        if (known) return known;
        const steps: Record<string, expression.Type> = {};
        const vars: Record<string, expression.Type> = {};
        for (const node of this.before(id)) {
            const output = this.outputOf(node);
            if (output) steps[node.id] = output;
            const variable = typeof node.settings.variable === 'string' ? node.settings.variable : '';
            if (node.kind === 'set' && IDENTIFIER.test(variable)) vars[variable] = typeOfExpression(String(node.settings.value ?? ''), this.namesOf(node.id));
        }
        const names: expression.Schema = { trigger: TRIGGER_TYPE, steps: { name: 'object', fields: steps }, vars: { name: 'object', fields: vars } };
        const loop = this.loopOf(id);
        if (loop) {
            names.item = this.itemOf(loop);
            names.index = NUMBER;
        }
        this.names.set(id, names);
        return names;
    }

    /** The type of the items of a loop's list. */
    itemOf(loop: AutomationNode): expression.Type {
        const list = typeOfExpression(String(loop.settings.list ?? ''), this.namesOf(loop.id));
        return list.name === 'list' ? list.item : ANY;
    }
}
