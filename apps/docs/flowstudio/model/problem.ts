/** A problem a rule found in an item: where it is and what is wrong. */
export interface Problem {
    /** Unique among the problems found at once: the item, the rule and the place. */
    id: string;
    severity: 'error' | 'warning';
    /** The rule's code, such as `W004`. */
    code: string;
    text: string;
    item: string;
    itemName: string;
    /** Where in the item, as a person names it: a step, a table, a column, a relation. */
    place: string;
    /** The node or the connection it is about, which the Errors panel selects; none when it is about the whole item. */
    node?: string;
    edge?: string;
}
