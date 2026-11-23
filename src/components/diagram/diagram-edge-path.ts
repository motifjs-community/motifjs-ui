/**
 * The shape of a connection's line. `step` and `rounded-step` turn at right angles the shortest way; `orthogonal` and
 * `rounded-orthogonal` turn at right angles around the nodes in their way, with as few turns as they can.
 */
export type DiagramEdgePath = 'straight' | 'curve' | 'step' | 'rounded-step' | 'orthogonal' | 'rounded-orthogonal';
