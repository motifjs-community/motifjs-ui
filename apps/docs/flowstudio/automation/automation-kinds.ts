import type { ComponentBase } from '@motifx/core';
import { cardKind, type DiagramNodeKind } from '@motifx-community/ui';
import { AUTOMATION_KINDS, type AutomationNode, type AutomationStepKind } from './automation-node';
import { STEP_TYPES } from './step-types';

/** The icon each step shows, made once for the step: the card keeps the one it was given. */
const icons = new WeakMap<AutomationNode, ComponentBase>();

function iconOf(node: AutomationNode): ComponentBase | undefined {
    const type = STEP_TYPES[node.kind];
    if (!type) return undefined;
    let icon = icons.get(node);
    if (!icon) {
        icon = type.icon();
        icons.set(node, icon);
    }
    return icon;
}

/**
 * The kinds of the steps of an automation, by the name a step gives in `kind`: cards of the kit, the icon of their kind,
 * their name, what they are set to under it, and their ways in and out as rows.
 */
export const automationKinds = Object.fromEntries(
    AUTOMATION_KINDS.map((kind) => [
        kind,
        cardKind<AutomationNode>({
            cssClass: `fs-auto fs-auto--${kind}`,
            ports: STEP_TYPES[kind].ports,
            icon: iconOf,
            subtitle: (node) => STEP_TYPES[node.kind]?.summary(node) || undefined
        })
    ])
) as Record<AutomationStepKind, DiagramNodeKind<AutomationNode>>;
